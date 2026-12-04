import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { PrismaClient, type Prisma } from "@prisma/client";

/**
 * Bulk-load mentors from a JSONL file, one profile object per line.
 *
 *   npx tsx scripts/import-mentors.ts ./data/mentors.jsonl
 *   npx tsx scripts/import-mentors.ts ./data/mentors.jsonl --limit 5000
 *
 * This is the landing point for an automated discovery pipeline: an agent
 * researches and normalises a profile, writes one JSON object per line, and
 * this script upserts it in batches. Rows are keyed by slug, so re-running a
 * batch is safe.
 */

const prisma = new PrismaClient();

type ImportedMentor = {
  name: string;
  slug?: string;
  photoUrl?: string | null;
  headline: string;
  company?: string | null;
  location?: string | null;
  bio: string;
  expertise?: string[];
  industries?: string[];
  roles?: string[];
  yearsExperience?: number;
  helpTopics?: string[];
  menteePreferences?: string | null;
  format?: string[];
  mentorshipType?: "FREE" | "PAID" | "BOTH";
  availability?: "OPEN" | "SELECTIVE" | "UNAVAILABLE";
  acceptingRequests?: boolean;
  profileType?: "OPEN" | "POTENTIAL";
  verification?: "UNVERIFIED" | "VERIFIED";
  status?: "DRAFT" | "PENDING" | "PUBLISHED" | "HIDDEN" | "SUSPENDED";
  featured?: boolean;
  featuredRank?: number;
  links?: Record<string, string>;
  categories?: string[];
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

function searchTextFor(mentor: ImportedMentor) {
  return [
    mentor.name,
    mentor.headline,
    mentor.company || "",
    mentor.location || "",
    mentor.bio,
    ...(mentor.expertise || []),
    ...(mentor.industries || []),
    ...(mentor.roles || []),
    ...(mentor.helpTopics || []),
  ]
    .join(" ")
    .toLowerCase();
}

function profileData(mentor: ImportedMentor): Prisma.MentorUncheckedCreateInput {
  const slug = mentor.slug || slugify(mentor.name);
  return {
    slug,
    name: mentor.name,
    photoUrl: mentor.photoUrl || null,
    headline: mentor.headline,
    company: mentor.company || null,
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
    availability: mentor.availability || "OPEN",
    acceptingRequests: mentor.acceptingRequests ?? true,
    profileType: mentor.profileType || "OPEN",
    verification: mentor.verification || "UNVERIFIED",
    status: mentor.status || "PUBLISHED",
    featured: mentor.featured || false,
    featuredRank: mentor.featuredRank || 0,
    links: (mentor.links || {}) as Prisma.InputJsonValue,
    searchText: searchTextFor(mentor),
  };
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npx tsx scripts/import-mentors.ts <file.jsonl> [--limit N]");
    process.exit(1);
  }
  const limitArg = process.argv.indexOf("--limit");
  const limit = limitArg > -1 ? Number(process.argv[limitArg + 1]) : Number.POSITIVE_INFINITY;

  const categorySlugs = new Set(
    (await prisma.category.findMany({ select: { slug: true } })).map((row) => row.slug),
  );

  let batch: ImportedMentor[] = [];
  let total = 0;
  let skipped = 0;

  async function flush() {
    if (batch.length === 0) return;
    const rows = batch;
    batch = [];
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

          await tx.mentor.upsert({
            where: { slug: data.slug },
            update: {
              ...data,
              experiences: { deleteMany: {}, create: experiences },
              educations: { deleteMany: {}, create: educations },
              categories: { set: categories.map((slug) => ({ slug })) },
            },
            create: {
              ...data,
              experiences: { create: experiences },
              educations: { create: educations },
              categories: { connect: categories.map((slug) => ({ slug })) },
            },
          });
        }
      },
      { timeout: 120_000 },
    );
    total += rows.length;
    if (total % 2000 < rows.length) console.log(`Imported ${total.toLocaleString()} profiles…`);
  }

  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  for await (const line of lines) {
    if (total >= limit) break;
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
    batch.push(parsed);
    if (batch.length >= 200) await flush();
  }
  await flush();

  console.log(`Done. ${total.toLocaleString()} profiles imported, ${skipped} malformed lines skipped.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
