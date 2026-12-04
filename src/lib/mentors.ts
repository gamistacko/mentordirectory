import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { PAGE_SIZE } from "@/lib/constants";

export const MENTOR_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  photoUrl: true,
  headline: true,
  company: true,
  country: true,
  location: true,
  bio: true,
  expertise: true,
  industries: true,
  yearsExperience: true,
  availability: true,
  acceptingRequests: true,
  verification: true,
  profileType: true,
  featured: true,
  createdAt: true,
} satisfies Prisma.MentorSelect;

export type MentorCard = Prisma.MentorGetPayload<{ select: typeof MENTOR_CARD_SELECT }>;

export type MentorSearchParams = {
  q?: string;
  industry?: string;
  expertise?: string;
  role?: string;
  minYears?: string;
  location?: string;
  country?: string;
  availability?: string;
  format?: string;
  open?: string;
  verified?: string;
  type?: string;
  category?: string;
  sort?: string;
  page?: string;
};

function orderByFor(sort?: string): Prisma.MentorOrderByWithRelationInput[] {
  switch (sort) {
    case "experienced":
      return [{ yearsExperience: "desc" }, { name: "asc" }];
    case "active":
      return [{ lastActiveAt: "desc" }, { name: "asc" }];
    case "name":
      return [{ name: "asc" }];
    default:
      return [{ createdAt: "desc" }, { name: "asc" }];
  }
}

export function mentorWhere(params: MentorSearchParams): Prisma.MentorWhereInput {
  const where: Prisma.MentorWhereInput = { status: "PUBLISHED" };
  const q = params.q?.trim();
  if (q) where.searchText = { contains: q.toLowerCase() };
  if (params.industry) where.industries = { has: params.industry };
  if (params.expertise) where.expertise = { has: params.expertise };
  if (params.role) where.roles = { has: params.role };
  if (params.location) where.location = { contains: params.location, mode: "insensitive" };
  if (params.country) where.country = { equals: params.country, mode: "insensitive" };
  const minYears = Number(params.minYears);
  if (params.minYears && Number.isFinite(minYears)) where.yearsExperience = { gte: minYears };
  if (params.availability) where.availability = { in: params.availability.split(",").filter(Boolean) as never };
  if (params.format) where.format = { has: params.format };
  if (params.open === "1") where.acceptingRequests = true;
  if (params.verified === "1") where.verification = "VERIFIED";
  if (params.type === "OPEN" || params.type === "POTENTIAL") where.profileType = params.type;
  if (params.category) where.categories = { some: { slug: params.category } };
  return where;
}

/**
 * Facets are derived in the database with DISTINCT unnest, so they stay cheap at
 * directory scale instead of loading every published row into the app.
 */
const getFacets = unstable_cache(
  async () => {
    const [industries, expertise, roles, countries] = await Promise.all([
      prisma.$queryRaw<{ value: string }[]>`
        SELECT DISTINCT unnest("industries") AS value
        FROM "Mentor" WHERE "status"::text = 'PUBLISHED' ORDER BY value`,
      prisma.$queryRaw<{ value: string }[]>`
        SELECT DISTINCT unnest("expertise") AS value
        FROM "Mentor" WHERE "status"::text = 'PUBLISHED' ORDER BY value`,
      prisma.$queryRaw<{ value: string }[]>`
        SELECT DISTINCT unnest("roles") AS value
        FROM "Mentor" WHERE "status"::text = 'PUBLISHED' ORDER BY value`,
      prisma.$queryRaw<{ value: string }[]>`
        SELECT DISTINCT "country" AS value
        FROM "Mentor"
        WHERE "status"::text = 'PUBLISHED' AND "country" IS NOT NULL AND "country" <> ''
        ORDER BY value`,
    ]);
    return {
      industries: industries.map((row) => row.value),
      expertise: expertise.map((row) => row.value),
      roles: roles.map((row) => row.value),
      countries: countries.map((row) => row.value),
    };
  },
  ["mentor-facets"],
  { revalidate: 300, tags: ["mentors"] },
);

export async function searchMentors(params: MentorSearchParams) {
  const where = mentorWhere(params);
  const page = Math.max(1, Number(params.page) || 1);
  const [items, total, facets] = await Promise.all([
    prisma.mentor.findMany({
      where,
      select: MENTOR_CARD_SELECT,
      orderBy: orderByFor(params.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.mentor.count({ where }),
    getFacets(),
  ]);

  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    facets,
  };
}

export async function getFeaturedMentors(limit = 6) {
  const featured = await prisma.mentor.findMany({
    where: { status: "PUBLISHED", featured: true },
    select: MENTOR_CARD_SELECT,
    orderBy: [{ featuredRank: "asc" }, { createdAt: "desc" }],
    take: limit,
  });
  if (featured.length >= limit) return featured;
  const fill = await prisma.mentor.findMany({
    where: { status: "PUBLISHED", id: { notIn: featured.map((m) => m.id) } },
    select: MENTOR_CARD_SELECT,
    orderBy: [{ verification: "desc" }, { createdAt: "desc" }],
    take: limit - featured.length,
  });
  return [...featured, ...fill];
}

export const MENTOR_PROFILE_INCLUDE = {
  experiences: { orderBy: { sortOrder: "asc" } },
  educations: { orderBy: { sortOrder: "asc" } },
  achievements: { orderBy: { sortOrder: "asc" } },
  categories: { orderBy: { sortOrder: "asc" } },
  sources: { orderBy: { checkedAt: "desc" } },
  contacts: { orderBy: { lastCheckedAt: "desc" } },
} satisfies Prisma.MentorInclude;

export type MentorProfile = Prisma.MentorGetPayload<{ include: typeof MENTOR_PROFILE_INCLUDE }>;

export async function getPublishedMentor(slug: string) {
  return prisma.mentor.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: MENTOR_PROFILE_INCLUDE,
  });
}

export async function getCategoriesWithCounts() {
  const categories = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { mentors: { where: { status: "PUBLISHED" } } } } },
  });
  return categories;
}

export type MentorshipClassification = "OPEN_TO_MENTORSHIP" | "POTENTIAL" | "UNAVAILABLE";

/**
 * Mentorship classification is derived, never assumed. A person only becomes
 * "open to mentorship" when the record explicitly says so.
 */
export function mentorshipStatusOf(mentor: {
  mentorshipStatus?: string;
  profileType: string;
  availability: string;
  acceptingRequests: boolean;
}): MentorshipClassification {
  if (mentor.mentorshipStatus === "OPEN_TO_MENTORSHIP") return "OPEN_TO_MENTORSHIP";
  if (mentor.mentorshipStatus === "UNAVAILABLE") return "UNAVAILABLE";
  if (mentor.mentorshipStatus === "POTENTIAL") return "POTENTIAL";
  if (mentor.availability === "UNAVAILABLE") return "UNAVAILABLE";
  if (mentor.profileType === "OPEN" && mentor.acceptingRequests) return "OPEN_TO_MENTORSHIP";
  return "POTENTIAL";
}

/** Only contacts with a verified status are shown as primary actions. */
export function isContactVerified(contact: { verificationStatus: string }) {
  return contact.verificationStatus === "VERIFIED";
}

export function buildSearchText(input: {
  name: string;
  headline: string;
  company?: string | null;
  country?: string | null;
  location?: string | null;
  bio: string;
  expertise: string[];
  industries: string[];
  roles: string[];
  helpTopics: string[];
}) {
  return [
    input.name,
    input.headline,
    input.company || "",
    input.country || "",
    input.location || "",
    input.bio,
    ...input.expertise,
    ...input.industries,
    ...input.roles,
    ...input.helpTopics,
  ]
    .join(" ")
    .toLowerCase();
}

export async function uniqueMentorSlug(base: string, ignoreId?: string) {
  const root = base || "mentor";
  let candidate = root;
  let counter = 2;
  for (;;) {
    const existing = await prisma.mentor.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${root}-${counter++}`;
  }
}
