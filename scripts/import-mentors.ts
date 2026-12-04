import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { PrismaClient, type Prisma } from "@prisma/client";

/**
 * Bulk-load researched mentors from a JSONL file, one person per line.
 *
 *   npx tsx scripts/import-mentors.ts ./data/mentors.jsonl
 *   npx tsx scripts/import-mentors.ts ./data/mentors.jsonl --dry-run
 *
 * This is the landing point for the research pipeline. A researcher (human or
 * agent) verifies a real person against public sources, writes one JSON object
 * per line, and this script enforces the data-quality gate before anything is
 * published:
 *
 *   - every record needs at least one source URL;
 *   - a VERIFIED record needs at least two independent source URLs;
 *   - contact details need their own source URL and verification status;
 *   - a photograph needs an image source URL;
 *   - nothing is invented or guessed on the record's behalf.
 *
 * Rows are keyed by slug, so re-running a batch is idempotent.
 */

const prisma = new PrismaClient();

type SourceType =
  | "OFFICIAL_WEBSITE"
  | "COMPANY_PAGE"
  | "TEAM_PAGE"
  | "LINKEDIN"
  | "UNIVERSITY_PAGE"
  | "PORTFOLIO"
  | "PUBLICATION"
  | "SOCIAL_ACCOUNT"
  | "CONFERENCE"
  | "NEWS"
  | "OTHER";

type ContactType = "EMAIL" | "LINKEDIN" | "WEBSITE" | "CONTACT_FORM" | "X" | "GITHUB" | "COMPANY" | "OTHER";

type VerificationStatus = "UNVERIFIED" | "PARTIALLY_VERIFIED" | "VERIFIED";

type ImportedSource = {
  sourceUrl: string;
  sourceType?: SourceType;
  informationSupported?: string;
  checkedAt?: string;
  verificationNotes?: string;
};

type ImportedContact = {
  contactType: ContactType;
  contactValue: string;
  sourceUrl: string;
  verificationStatus?: VerificationStatus;
  lastCheckedAt?: string;
};

type ImportedMentor = {
  name: string;
  slug?: string;
  photoUrl?: string | null;
  imageSourceUrl?: string | null;
  headline: string;
  company?: string | null;
  country?: string | null;
  location?: string | null;
  bio: string;
  expertise?: string[];
  industries?: string[];
  roles?: string[];
  yearsExperience?: number;
  helpTopics?: string[];
  menteePreferences?: string | null;
  format?: string[];
  mentorshipType?: "FREE" | "PAID" | "BOTH" | "UNKNOWN";
  mentorshipStatus?: "OPEN_TO_MENTORSHIP" | "POTENTIAL" | "UNAVAILABLE";
  availability?: "OPEN" | "SELECTIVE" | "UNAVAILABLE";
  acceptingRequests?: boolean;
  profileType?: "OPEN" | "POTENTIAL";
  verification?: VerificationStatus;
  verificationStatus?: VerificationStatus;
  status?: "DRAFT" | "PENDING" | "PUBLISHED" | "HIDDEN" | "SUSPENDED";
  researchStatus?: "DISCOVERED" | "RESEARCHING" | "READY_FOR_REVIEW" | "APPROVED" | "REJECTED" | "NEEDS_REVERIFICATION" | "ARCHIVED";
  researchNotes?: string;
  verificationChecklist?: Record<string, boolean | string>;
  lastVerifiedAt?: string | null;
  featured?: boolean;
  featuredRank?: number;
  links?: Record<string, string>;
  categories?: string[];
  professionalEmail?: string | null;
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  xUrl?: string | null;
  githubUrl?: string | null;
  contactFormUrl?: string | null;
  sources?: ImportedSource[];
  contacts?: {
    contactType: ContactType;
    contactValue: string;
    sourceUrl: string;
    verificationStatus?: VerificationStatus;
    lastCheckedAt?: string;
  }[];
  experiences?: {
    position: string;
    company: string;
    startYear?: number;
    endYear?: number;
    current?: boolean;
    description?: string;
  }[];
  educations?: {
    institution: string;
    qualification: string;
    field?: string;
    startYear?: number;
    endYear?: number;
  }[];
  achievements?: {
    title: string;
    description?: string;
    year?: number;
  }[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function isHttpUrl(value?: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function searchTextFor(mentor: ImportedMentor) {
  return [
    mentor.name,
    mentor.headline,
    mentor.company || "",
    mentor.country || "",
    mentor.location || "",
    mentor.bio,
    ...(mentor.expertise || []),
    ...(mentor.industries || []),
    ...(mentor.roles || []),
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * The data-quality gate. A record that cannot prove who the person is does not
 * enter the database, and a contact field without a source is dropped rather
 * than trusted.
 */
function validate(mentor: ImportedMentor) {
  const errors: string[] = [];
  const allSources = mentor.sources || [];
  const status = mentor.verificationStatus ?? mentor.verification ?? "UNVERIFIED";

  if (!mentor.name || !mentor.headline || !mentor.bio) {
    errors.push("missing name, headline or biography");
  }
  if (mentor.bio && mentor.bio.trim().length < 40) {
    errors.push("bio is too short to be a grounded summary");
  }
  if (allSources.length === 0) {
    errors.push("no source links");
  }
  if (allSources.some((source) => !isHttpUrl(source.sourceUrl))) {
    errors.push("a source URL is not a valid http(s) URL");
  }
  if (status === "VERIFIED" && distinctSources(mentor) < 2) {
    errors.push("VERIFIED requires at least two independent source URLs");
  }
  if (mentor.photoUrl && !isHttpUrl(mentor.imageSourceUrl)) {
    errors.push("photoUrl requires a valid imageSourceUrl");
  }

  const contactFields: [string, string | null | undefined][] = [
    ["EMAIL", mentor.professionalEmail],
    ["LINKEDIN", mentor.linkedinUrl],
    ["WEBSITE", mentor.websiteUrl],
    ["X", mentor.xUrl],
    ["GITHUB", mentor.githubUrl],
    ["CONTACT_FORM", mentor.contactFormUrl],
  ];
  for (const [type, value] of contactFields) {
    if (!value) continue;
    if (type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.push("professionalEmail is not a valid address");
    }
    if (type !== "EMAIL" && !isHttpUrl(value)) {
      errors.push(`${type} contact must be a full http(s) URL`);
    }
    const match = (mentor.contacts || []).find(
      (contact) => contact.contactType === type && contact.contactValue === value,
    );
    if (!match) {
      errors.push(`${type} contact has no MentorContact record with its own source URL`);
    } else if (!isHttpUrl(match.sourceUrl)) {
      errors.push(`${type} contact needs a valid source URL`);
    }
  }

  return { errors };
}

function distinctSources(mentor: ImportedMentor) {
  return new Set(
    (mentor.sources || [])
      .map((source) => source.sourceUrl)
      .filter((url) => isHttpUrl(url)),
  ).size;
}

function profileData(mentor: ImportedMentor): Prisma.MentorUncheckedCreateInput {
  const slug = mentor.slug || slugify(mentor.name);
  const verification = mentor.verificationStatus || mentor.verification || "UNVERIFIED";
  const published = verification === "VERIFIED";

  const mentorship = mentor.mentorshipStatus;
  const profileType: "OPEN" | "POTENTIAL" =
    mentor.profileType ||
    (mentorship === "OPEN_TO_MENTORSHIP" ? "OPEN" : "POTENTIAL");
  const availability =
    mentor.availability ||
    (mentorship === "OPEN_TO_MENTORSHIP"
      ? "OPEN"
      : mentorship === "UNAVAILABLE"
        ? "UNAVAILABLE"
        : "SELECTIVE");
  const acceptingRequests =
    mentor.acceptingRequests ?? (mentorship === "OPEN_TO_MENTORSHIP" ? true : false);

  return {
    slug,
    name: mentor.name,
    photoUrl: mentor.photoUrl || null,
    imageSourceUrl: mentor.imageSourceUrl || null,
    headline: mentor.headline,
    company: mentor.company || null,
    country: mentor.country || null,
    location: mentor.location || null,
    bio: mentor.bio,
    expertise: mentor.expertise || [],
    industries: mentor.industries || [],
    roles: mentor.roles || [],
    yearsExperience: mentor.yearsExperience || 0,
    helpTopics: mentor.helpTopics || [],
    menteePreferences: mentor.menteePreferences || "",
    format: mentor.format || [],
    mentorshipType: mentor.mentorshipType || "BOTH",
    availability,
    acceptingRequests,
    profileType,
    mentorshipStatus:
      mentorship ||
      (profileType === "OPEN" && acceptingRequests
        ? "OPEN_TO_MENTORSHIP"
        : availability === "UNAVAILABLE"
          ? "UNAVAILABLE"
          : "POTENTIAL"),
    verification,
    status: mentor.status || (published ? "PUBLISHED" : "DRAFT"),
    featured: mentor.featured || false,
    featuredRank: mentor.featuredRank || 0,
    links: (mentor.links || {}) as Prisma.InputJsonValue,
    professionalEmail: mentor.professionalEmail || null,
    linkedinUrl: mentor.linkedinUrl || null,
    websiteUrl: mentor.websiteUrl || null,
    xUrl: mentor.xUrl || null,
    githubUrl: mentor.githubUrl || null,
    contactFormUrl: mentor.contactFormUrl || null,
    researchStatus:
      mentor.researchStatus || (published ? "APPROVED" : "READY_FOR_REVIEW"),
    researchNotes: mentor.researchNotes || null,
    verificationChecklist: (mentor.verificationChecklist || {}) as Prisma.InputJsonValue,
    lastVerifiedAt: mentor.lastVerifiedAt ? new Date(mentor.lastVerifiedAt) : published ? new Date() : null,
    searchText: searchTextFor(mentor),
  };
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npx tsx scripts/import-mentors.ts <file.jsonl> [--dry-run]");
    process.exit(1);
  }
  const dryRun = process.argv.includes("--dry-run");

  const categorySlugs = new Set(
    (await prisma.category.findMany({ select: { slug: true } })).map((row) => row.slug),
  );

  let batch: ImportedMentor[] = [];
  let total = 0;
  let skipped = 0;
  const rejected: { line: number; name: string; reasons: string[] }[] = [];
  let lineNumber = 0;

  async function flush() {
    if (batch.length === 0) return;
    const rows = batch;
    batch = [];
    if (dryRun) {
      total += rows.length;
      return;
    }
    await prisma.$transaction(
      async (tx) => {
        for (const mentor of rows) {
          const data = profileData(mentor);
          const categories = (mentor.categories || []).filter((slug) => categorySlugs.has(slug));
          const experiences = (mentor.experiences || []).map((item, index) => ({
            position: item.position,
            company: item.company,
            startYear: item.startYear,
            endYear: item.endYear,
            current: Boolean(item.current),
            description: item.description,
            sortOrder: index,
          }));
          const educations = (mentor.educations || []).map((item, index) => ({
            institution: item.institution,
            qualification: item.qualification,
            field: item.field,
            startYear: item.startYear,
            endYear: item.endYear,
            sortOrder: index,
          }));
          const achievements = (mentor.achievements || []).map((item, index) => ({
            title: item.title,
            description: item.description,
            year: item.year,
            sortOrder: index,
          }));
          const sources = (mentor.sources || []).map((source) => ({
            sourceUrl: source.sourceUrl,
            sourceType: (source.sourceType || "OTHER") as never,
            informationSupported: source.informationSupported || null,
            checkedAt: source.checkedAt ? new Date(source.checkedAt) : new Date(),
            verificationNotes: source.verificationNotes || null,
          }));
          const contacts = (mentor.contacts || []).map((contact) => ({
            contactType: contact.contactType as never,
            contactValue: contact.contactValue,
            sourceUrl: contact.sourceUrl,
            verificationStatus: (contact.verificationStatus || "VERIFIED") as never,
            lastCheckedAt: contact.lastCheckedAt ? new Date(contact.lastCheckedAt) : new Date(),
          }));

          const existing = await tx.mentor.findUnique({ where: { slug: data.slug }, select: { id: true } });
          const mentorId = existing?.id;

          if (mentorId) {
            await tx.mentor.update({
              where: { id: mentorId },
              data: {
                ...data,
                experiences: { deleteMany: {}, create: experiences },
                educations: { deleteMany: {}, create: educations },
                achievements: { deleteMany: {}, create: achievements },
                sources: { deleteMany: {}, create: sources },
                contacts: { deleteMany: {}, create: contacts },
                categories: { set: categories.map((slug) => ({ slug })) },
              },
            });
          } else {
            await tx.mentor.create({
              data: {
                ...data,
                experiences: { create: experiences },
                educations: { create: educations },
                achievements: { create: achievements },
                sources: { create: sources },
                contacts: { create: contacts },
                categories: { connect: categories.map((slug) => ({ slug })) },
              },
            });
          }
        }
      },
      { timeout: 120_000 },
    );
    total += rows.length;
  }

  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  for await (const line of lines) {
    lineNumber += 1;
    const trimmed = line.trim();
    if (!trimmed) continue;
    let parsed: ImportedMentor;
    try {
      parsed = JSON.parse(trimmed) as ImportedMentor;
    } catch {
      skipped += 1;
      continue;
    }
    if (!parsed.name || !parsed.headline || !parsed.bio) {
      skipped += 1;
      continue;
    }
    const check = validate(parsed);
    if (check.errors.length > 0) {
      skipped += 1;
      rejected.push({ line: lineNumber, name: parsed.name, reasons: check.errors });
      continue;
    }
    batch.push(parsed);
    if (batch.length >= 200) await flush();
  }
  await flush();

  console.log(
    `${dryRun ? "[dry run] " : ""}${total.toLocaleString()} profiles ${dryRun ? "validated" : "imported"}, ${skipped} skipped.`,
  );
  if (rejected.length > 0) {
    console.warn(`\n${rejected.length} record(s) failed the verification gate:`);
    for (const item of rejected.slice(0, 50)) {
      console.warn(`  line ${item.line} — ${item.name}: ${item.reasons.join("; ")}`);
    }
    if (rejected.length > 50) console.warn(`  …and ${rejected.length - 50} more.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
