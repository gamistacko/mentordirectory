import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, normalizeUrl, parseBody } from "@/lib/api";

const schema = z.object({
  personName: z.string().trim().min(2, "Please enter the person's name.").max(120),
  title: z.string().trim().max(160).optional(),
  company: z.string().trim().max(160).optional(),
  profileUrl: z.string().trim().max(500).optional(),
  website: z.string().trim().max(500).optional(),
  expertise: z.string().trim().max(300).optional(),
  reason: z.string().trim().min(20, "Tell us why this person belongs in the directory.").max(1500),
  extra: z.string().trim().max(1500).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to suggest a mentor.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const data = parsed.data;

  const recent = await prisma.mentorSuggestion.findFirst({
    where: {
      submittedById: user.id,
      personName: data.personName,
      createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24) },
    },
    select: { id: true },
  });
  if (recent) return fail("You have already suggested this person recently.", 409);

  await prisma.mentorSuggestion.create({
    data: {
      submittedById: user.id,
      personName: data.personName,
      title: data.title || null,
      company: data.company || null,
      profileUrl: normalizeUrl(data.profileUrl),
      website: normalizeUrl(data.website),
      expertise: data.expertise || null,
      reason: data.reason,
      extra: data.extra || null,
    },
  });

  return NextResponse.json({ ok: true });
}
