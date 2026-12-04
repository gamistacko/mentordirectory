import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";
import { REPORT_REASONS } from "@/lib/constants";

const schema = z.object({
  mentorId: z.string().min(1),
  requestType: z.enum(["Correction", "Removal request", "Other concern"]).default("Other concern"),
  reporterEmail: z.string().email().optional(),
  reason: z.enum(REPORT_REASONS as [string, ...string[]]),
  description: z.string().trim().min(10, "Please describe the concern.").max(1500),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const data = parsed.data;

  const isCorrection = data.requestType === "Correction" || data.requestType === "Removal request";
  if (!user && !isCorrection) {
    return fail("Sign in to report a profile.", 401);
  }
  if (!user && !data.reporterEmail) {
    return fail("Add an email address so we can follow up on your request.");
  }

  const mentor = await prisma.mentor.findUnique({
    where: { id: data.mentorId },
    select: { id: true },
  });
  if (!mentor) return fail("Profile not found.", 404);

  const existing = await prisma.report.findFirst({
    where: {
      mentorId: data.mentorId,
      status: "OPEN",
      ...(user ? { reporterId: user.id } : { reporterEmail: data.reporterEmail }),
    },
    select: { id: true },
  });
  if (existing) return fail("You already have an open request for this profile.", 409);

  await prisma.report.create({
    data: {
      reporterId: user?.id ?? null,
      reporterEmail: user ? null : data.reporterEmail || null,
      mentorId: data.mentorId,
      requestType: data.requestType,
      reason: data.reason,
      description: data.description,
    },
  });

  return NextResponse.json({ ok: true });
}
