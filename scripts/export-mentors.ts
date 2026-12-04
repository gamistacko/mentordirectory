import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

/**
 * Export every mentor record as JSONL in the same shape the importer accepts.
 *
 *   npx tsx scripts/export-mentors.ts ./data/export.jsonl
 *
 * Sources, contacts, achievements and research metadata travel with the record,
 * so an export can be reviewed, corrected and re-imported without losing the
 * evidence behind a profile.
 */

const prisma = new PrismaClient();

async function main() {
  const target = process.argv[2];
  const lines: string[] = [];

  const mentors = await prisma.mentor.findMany({
    orderBy: { name: "asc" },
    include: {
      sources: { orderBy: { checkedAt: "asc" } },
      contacts: { orderBy: { lastCheckedAt: "asc" } },
      categories: { select: { slug: true } },
      experiences: { orderBy: { sortOrder: "asc" } },
      educations: { orderBy: { sortOrder: "asc" } },
      achievements: { orderBy: { sortOrder: "asc" } },
    },
  });

  let count = 0;
  for (const mentor of mentors) {
    const record = {
      name: mentor.name,
      slug: mentor.slug,
      photoUrl: mentor.photoUrl,
      imageSourceUrl: mentor.imageSourceUrl,
      headline: mentor.headline,
      company: mentor.company,
      country: mentor.country,
      location: mentor.location,
      bio: mentor.bio,
      expertise: mentor.expertise,
      industries: mentor.industries,
      roles: mentor.roles,
      yearsExperience: mentor.yearsExperience,
      helpTopics: mentor.helpTopics,
      format: mentor.format,
      mentorshipType: mentor.mentorshipType,
      mentorshipStatus:
        mentor.availability === "UNAVAILABLE"
          ? "UNAVAILABLE"
          : mentor.profileType === "OPEN" && mentor.acceptingRequests
            ? "OPEN_TO_MENTORSHIP"
            : "POTENTIAL",
      verificationStatus: mentor.verification,
      status: mentor.status,
      researchStatus: mentor.researchStatus,
      researchNotes: mentor.researchNotes,
      verificationChecklist: mentor.verificationChecklist,
      lastVerifiedAt: mentor.lastVerifiedAt?.toISOString() ?? null,
      professionalEmail: mentor.professionalEmail,
      linkedinUrl: mentor.linkedinUrl,
      websiteUrl: mentor.websiteUrl,
      xUrl: mentor.xUrl,
      githubUrl: mentor.githubUrl,
      contactFormUrl: mentor.contactFormUrl,
      sources: mentor.sources.map((source) => ({
        sourceUrl: source.sourceUrl,
        sourceType: source.sourceType,
        informationSupported: source.informationSupported,
        checkedAt: source.checkedAt.toISOString(),
        verificationNotes: source.verificationNotes,
      })),
      contacts: mentor.contacts.map((contact) => ({
        contactType: contact.contactType,
        contactValue: contact.contactValue,
        sourceUrl: contact.sourceUrl,
        verificationStatus: contact.verificationStatus,
        lastCheckedAt: contact.lastCheckedAt.toISOString(),
      })),
      categories: mentor.categories.map((category) => category.slug),
      experiences: mentor.experiences.map((experience) => ({
        position: experience.position,
        company: experience.company,
        startYear: experience.startYear,
        endYear: experience.endYear,
        current: experience.current,
        description: experience.description,
      })),
      educations: mentor.educations.map((education) => ({
        institution: education.institution,
        qualification: education.qualification,
        field: education.field,
        startYear: education.startYear,
        endYear: education.endYear,
      })),
      achievements: mentor.achievements.map((achievement) => ({
        title: achievement.title,
        description: achievement.description,
        year: achievement.year,
      })),
    };
    lines.push(`${JSON.stringify(record)}\n`);
    count += 1;
  }

  if (target) {
    writeFileSync(target, lines.join(""));
    console.log(`Exported ${count.toLocaleString()} records to ${target}.`);
  } else {
    process.stdout.write(lines.join(""));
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
