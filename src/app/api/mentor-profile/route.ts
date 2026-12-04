import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";
import { buildSearchText, uniqueMentorSlug } from "@/lib/mentors";
import { slugify } from "@/lib/utils";

const experience = z.object({
  position: z.string().trim().min(1).max(120),
  company: z.string().trim().min(1).max(120),
  startYear: z.number().int().min(1900).max(2100).nullable().optional(),
  endYear: z.number().int().min(1900).max(2100).nullable().optional(),
  current: z.boolean().optional(),
  description: z.string().max(1200).optional().nullable(),
});

const education = z.object({
  institution: z.string().trim().min(1).max(160),
  qualification: z.string().trim().min(1).max(160),
  field: z.string().max(160).optional().nullable(),
  startYear: z.number().int().min(1900).max(2100).nullable().optional(),
  endYear: z.number().int().min(1900).max(2100).nullable().optional(),
});

const achievement = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().max(1200).optional().nullable(),
  year: z.number().int().min(1900).max(2100).nullable().optional(),
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  headline: z.string().trim().min(6, "Add a professional headline.").max(160),
  company: z.string().trim().max(160).optional().nullable(),
  location: z.string().trim().max(160).optional().nullable(),
  photoUrl: z.string().trim().max(500).optional().nullable(),
  bio: z.string().trim().min(80, "Your biography needs at least 80 characters.").max(4000),
  roles: z.array(z.string().max(60)).max(12).default([]),
  industries: z.array(z.string().max(60)).max(12).default([]),
  yearsExperience: z.number().int().min(0).max(70).default(0),
  expertise: z.array(z.string().max(60)).min(1, "Add at least one area of expertise.").max(16),
  helpTopics: z.array(z.string().max(140)).max(16).default([]),
  menteePreferences: z.string().max(1000).optional().nullable(),
  format: z.array(z.enum(["REMOTE", "IN_PERSON"])).max(2).default(["REMOTE"]),
  mentorshipType: z.enum(["FREE", "PAID", "BOTH"]).default("FREE"),
  availability: z.enum(["OPEN", "SELECTIVE", "UNAVAILABLE"]).default("OPEN"),
  acceptingRequests: z.boolean().default(true),
  profileType: z.enum(["OPEN", "POTENTIAL"]).default("OPEN"),
  links: z.record(z.string().max(500)).optional(),
  intent: z.enum(["draft", "review", "publish"]).default("review"),
  experiences: z.array(experience).max(20).default([]),
  educations: z.array(education).max(10).default([]),
  achievements: z.array(achievement).max(20).default([]),
});

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("You need to be signed in to save a mentor profile.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const data = parsed.data;

  const existing = await prisma.mentor.findUnique({ where: { userId: user.id } });
  const isAdmin = user.role === "ADMIN";

  const status = isAdmin && data.intent === "publish" ? "PUBLISHED" : data.intent === "draft" ? "DRAFT" : "PENDING";

  const searchText = buildSearchText({
    name: data.name,
    headline: data.headline,
    company: data.company,
    location: data.location,
    bio: data.bio,
    expertise: data.expertise,
    industries: data.industries,
    roles: data.roles,
    helpTopics: data.helpTopics,
  });

  const shared = {
    name: data.name,
    headline: data.headline,
    company: data.company || null,
    location: data.location || null,
    photoUrl: data.photoUrl || null,
    bio: data.bio,
    roles: data.roles,
    industries: data.industries,
    yearsExperience: data.yearsExperience,
    expertise: data.expertise,
    helpTopics: data.helpTopics,
    menteePreferences: data.menteePreferences || null,
    format: data.format,
    mentorshipType: data.mentorshipType,
    availability: data.availability,
    acceptingRequests: data.acceptingRequests && data.availability !== "UNAVAILABLE",
    profileType: data.profileType,
    mentorshipStatus:
      data.availability === "UNAVAILABLE"
        ? ("UNAVAILABLE" as const)
        : data.profileType === "OPEN" && data.acceptingRequests && data.availability !== "UNAVAILABLE"
          ? ("OPEN_TO_MENTORSHIP" as const)
          : ("POTENTIAL" as const),
    links: data.links || {},
    searchText,
    lastActiveAt: new Date(),
  };

  const childData = {
    experiences: data.experiences.map((row, index) => ({
      position: row.position,
      company: row.company,
      startYear: row.startYear ?? null,
      endYear: row.current ? null : row.endYear ?? null,
      current: Boolean(row.current),
      description: row.description || null,
      sortOrder: index,
    })),
    educations: data.educations.map((row, index) => ({
      institution: row.institution,
      qualification: row.qualification,
      field: row.field || null,
      startYear: row.startYear ?? null,
      endYear: row.endYear ?? null,
      sortOrder: index,
    })),
    achievements: data.achievements.map((row, index) => ({
      title: row.title,
      description: row.description || null,
      year: row.year ?? null,
      sortOrder: index,
    })),
  };

  let mentor;
  if (existing) {
    // Mentors cannot change their own verification, and published profiles stay published.
    const nextStatus =
      existing.status === "SUSPENDED"
        ? "SUSPENDED"
        : existing.status === "PUBLISHED"
          ? "PUBLISHED"
          : status;

    mentor = await prisma.$transaction(async (tx) => {
      await tx.experience.deleteMany({ where: { mentorId: existing.id } });
      await tx.education.deleteMany({ where: { mentorId: existing.id } });
      await tx.achievement.deleteMany({ where: { mentorId: existing.id } });
      return tx.mentor.update({
        where: { id: existing.id },
        data: {
          ...shared,
          status: nextStatus,
          experiences: { create: childData.experiences },
          educations: { create: childData.educations },
          achievements: { create: childData.achievements },
        },
        select: { slug: true, status: true },
      });
    });
  } else {
    const slug = await uniqueMentorSlug(slugify(data.name));
    mentor = await prisma.mentor.create({
      data: {
        ...shared,
        userId: user.id,
        slug,
        status,
        verification: "UNVERIFIED",
        experiences: { create: childData.experiences },
        educations: { create: childData.educations },
        achievements: { create: childData.achievements },
      },
      select: { slug: true, status: true },
    });

    if (user.role === "USER") {
      await prisma.user.update({ where: { id: user.id }, data: { role: "MENTOR" } });
    }
  }

  return NextResponse.json({ ok: true, slug: mentor.slug, status: mentor.status });
}
