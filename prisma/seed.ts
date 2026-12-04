import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Directory scaffolding only.
 *
 * No mentor profiles are seeded. A directory of real people should not contain
 * invented placeholders: publish real, reviewed profiles with
 * `npm run db:import -- ./data/mentors.jsonl` (see scripts/import-mentors.ts).
 */

const categories: [string, string, string, string][] = [
  ["Entrepreneurship", "entrepreneurship", "Founders and operators building companies, teams, and the systems that hold them together.", "◆"],
  ["Startups", "startups", "People who have taken an idea from a first conversation to a working company.", "◇"],
  ["Software Development", "software-development", "Engineers who build and ship software at depth, from systems to product surfaces.", "◈"],
  ["Artificial Intelligence", "artificial-intelligence", "Researchers and builders working with machine learning in production.", "◉"],
  ["Marketing", "marketing", "Brand, growth, and communications leaders who have built audiences that last.", "◎"],
  ["Business & Strategy", "business-strategy", "Operators and advisors who shape how companies are positioned and run.", "◻"],
  ["Design & Creativity", "design-creativity", "Designers, art directors, and makers with a point of view.", "▢"],
  ["Finance", "finance", "People who work with capital, governance, and the arithmetic of a business.", "◼"],
  ["Career Development", "career-development", "People who have navigated transitions, promotions, and pivots themselves.", "○"],
  ["Sales", "sales", "Revenue leaders who understand relationships, pipelines, and honest selling.", "◉"],
  ["Content Creation", "content-creation", "Writers, editors, and creators building durable bodies of work.", "▣"],
  ["Leadership", "leadership", "Executives and managers who have grown teams through hard seasons.", "▲"],
  ["Product Management", "product-management", "Product leaders who decide what gets built, and what does not.", "◐"],
  ["Engineering", "engineering", "People who build systems that other people depend on.", "◑"],
  ["Personal Development", "personal-development", "Mentors on the longer work of becoming who you want to be.", "●"],
];

const pages: { slug: string; title: string; body: string }[] = [
  {
    slug: "about",
    title: "About the directory",
    body: "The Mentor Directory is a public record of people who have already done the thing you are trying to do.\n\nWe list two kinds of people. Open mentors have said they welcome mentorship requests. Potential mentors are accomplished people whose experience makes them worth approaching, even though they have not formally offered to mentor anyone. Both kinds of profile are meant to help you find the right person to learn from, not to sell you a course.\n\nProfiles are curated. Some are submitted by the mentors themselves, some are researched from public sources, and every profile is reviewed by a person before it appears here. We do not publish a profile on someone's behalf without their agreement, and we remove any profile on request.\n\nThis directory does not process payments, schedule meetings, or host conversations. It helps you find someone, and then gets out of the way.",
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    body: "We collect only what is needed to run the directory.\n\nAccount information: your name, email address, and the profile details you choose to provide. Your email address is never shown on a public profile.\n\nMentorship requests: the introduction, guidance, and reason you write are visible to you and to the mentor you contacted. They are not public.\n\nSaved mentors and suggestions are visible only to you and, where relevant, to directory administrators.\n\nWe do not sell personal information, and we do not use third-party advertising trackers. You can request deletion of your account at any time by contacting the address on the contact page.",
  },
  {
    slug: "terms",
    title: "Terms of service",
    body: "The directory exists to help people find people worth learning from. It is not an employment service, a marketplace, or a guarantee of mentorship.\n\nProfiles are provided by mentors or curated by the directory from public sources. We verify identity where indicated, but we cannot guarantee the accuracy of every claim. Report anything that looks wrong and we will investigate.\n\nMentorship requests are an introduction, not a contract. Any arrangement you make with a mentor is between the two of you.\n\nDo not use the directory to spam, to scrape personal information, or to impersonate anyone. Accounts that do may be suspended.",
  },
];

async function main() {
  for (let i = 0; i < categories.length; i++) {
    const [name, slug, description, icon] = categories[i];
    await prisma.category.upsert({
      where: { slug },
      update: { name, description, icon, sortOrder: i, active: true },
      create: { name, slug, description, icon, sortOrder: i },
    });
  }

  const adminHash = await bcrypt.hash("Admin1234!", 10);
  await prisma.user.upsert({
    where: { email: "admin@mentordirectory.dev" },
    update: { role: "ADMIN" },
    create: {
      name: "Directory Admin",
      email: "admin@mentordirectory.dev",
      passwordHash: adminHash,
      role: "ADMIN",
      location: "Remote",
    },
  });

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  const announcement = await prisma.announcement.findFirst();
  if (!announcement) {
    await prisma.announcement.create({
      data: {
        message:
          "The directory is being assembled from real, reviewed profiles. Add your own, or suggest someone whose experience belongs here.",
      },
    });
  }

  // Search at directory scale. A trigram index keeps `contains`/ILIKE fast over 100k+ rows.
  // Managed Postgres may not allow CREATE EXTENSION; search still works without it, just slower.
  try {
    await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS pg_trgm');
    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS "Mentor_searchText_trgm_idx" ON "Mentor" USING GIN ("searchText" gin_trgm_ops)',
    );
    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS "Mentor_name_trgm_idx" ON "Mentor" USING GIN ("name" gin_trgm_ops)',
    );
  } catch (error) {
    console.warn("Could not ensure trigram search indexes:", error);
  }

  console.log("Seed complete. No mentor profiles created; import real profiles with npm run db:import.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
