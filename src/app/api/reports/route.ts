import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";
import { REPORT_REASONS } from "@/lib/constants";

const schema = z.object({
  mentorId: z.string().min(1),
  reason: z.enum(REPORT_REASONS as [string, ...string[]]),
  description: z.string().trim().min(10, "Please describe the concern.").max(1500),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to report a profile.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const mentor = await prisma.mentor.findUnique({
    where: { id: parsed.data.mentorId },
    select: { id: true },
  });
  if (!mentor) return fail("Profile not found.", 404);

  const existing = await prisma.report.findFirst({
    where: { reporterId: user.id, mentorId: mentor.id, status: "OPEN" },
    select: { id: true },
  });
  if (existing) return fail("You already have an open report for this profile.", 409);

  await prisma.report.create({
    data: {
      reporterId: user.id,
      mentorId: mentor.id,
      reason: parsed.data.reason,
      description: parsed.data.description,
    },
  });

  return NextResponse.json({ ok: true });
}
