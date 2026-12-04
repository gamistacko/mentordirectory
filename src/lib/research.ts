import { prisma } from "@/lib/db";
import { VERIFICATION_MILESTONES } from "@/lib/constants";

const REVERIFICATION_WINDOW_DAYS = 180;

export type ResearchQueueFilter = {
  status?: string;
  q?: string;
};

export async function getResearchQueue(filter: ResearchQueueFilter = {}) {
  const q = filter.q?.trim();

  return prisma.mentor.findMany({
    where: {
      ...(filter.status && filter.status !== "ALL"
        ? { researchStatus: filter.status as never }
        : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { headline: { contains: q, mode: "insensitive" } },
              { company: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ researchStatus: "asc" }, { createdAt: "asc" }],
    take: 200,
    include: {
      sources: { orderBy: { checkedAt: "desc" } },
      contacts: { orderBy: { lastCheckedAt: "desc" } },
    },
  });
}

export type ResearchStats = Awaited<ReturnType<typeof getResearchStats>>;

export async function getResearchStats() {
  const staleBefore = new Date(
    Date.now() - REVERIFICATION_WINDOW_DAYS * 24 * 60 * 60 * 1000,
  );

  const [
    total,
    verified,
    partiallyVerified,
    awaitingReview,
    published,
    missingPhoto,
    noContacts,
    needsReverification,
    noSources,
  ] = await Promise.all([
    prisma.mentor.count(),
    prisma.mentor.count({ where: { verification: "VERIFIED" } }),
    prisma.mentor.count({ where: { verification: "PARTIALLY_VERIFIED" } }),
    prisma.mentor.count({
      where: { OR: [{ researchStatus: "READY_FOR_REVIEW" }, { status: "PENDING" }] },
    }),
    prisma.mentor.count({ where: { status: "PUBLISHED" } }),
    prisma.mentor.count({ where: { photoUrl: null } }),
    prisma.mentor.count({
      where: {
        AND: [
          { contacts: { none: {} } },
          { professionalEmail: null },
          { linkedinUrl: null },
          { websiteUrl: null },
          { xUrl: null },
          { githubUrl: null },
          { contactFormUrl: null },
        ],
      },
    }),
    prisma.mentor.count({
      where: {
        OR: [
          { researchStatus: "NEEDS_REVERIFICATION" },
          { verification: { not: "UNVERIFIED" }, lastVerifiedAt: null },
          { verification: { not: "UNVERIFIED" }, lastVerifiedAt: { lt: staleBefore } },
        ],
      },
    }),
    prisma.mentor.count({ where: { sources: { none: {} } } }),
  ]);

  return {
    total,
    verified,
    partiallyVerified,
    awaitingReview,
    published,
    missingPhoto,
    noContacts,
    needsReverification,
    noSources,
    milestones: VERIFICATION_MILESTONES.map((target) => ({
      target,
      reached: verified >= target,
      remaining: Math.max(0, target - verified),
    })),
  };
}
