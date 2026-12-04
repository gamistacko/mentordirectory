import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";
import { COMMUNICATION_METHODS } from "@/lib/constants";

const schema = z.object({
  mentorId: z.string().min(1),
  introduction: z.string().trim().min(20, "Please write at least a couple of sentences.").max(1200),
  guidance: z.string().trim().min(20, "Describe what you would like guidance with.").max(1200),
  reason: z.string().trim().min(20, "Explain why this mentor specifically.").max(1200),
  method: z.enum(COMMUNICATION_METHODS as [string, ...string[]]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to send a mentorship request.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const data = parsed.data;

  const mentor = await prisma.mentor.findFirst({
    where: { id: data.mentorId, status: "PUBLISHED" },
    select: { id: true, userId: true, name: true },
  });
  if (!mentor) return fail("Mentor not found.", 404);
  if (mentor.userId === user.id) return fail("You cannot send a request to your own profile.", 400);

  const duplicate = await prisma.mentorshipRequest.findFirst({
    where: { requesterId: user.id, mentorId: mentor.id, status: "PENDING" },
    select: { id: true },
  });
  if (duplicate) {
    return fail("You already have a pending request with this mentor. Wait for a reply before sending another.", 409);
  }

  const created = await prisma.mentorshipRequest.create({
    data: {
      requesterId: user.id,
      mentorId: mentor.id,
      introduction: data.introduction,
      guidance: data.guidance,
      reason: data.reason,
      method: data.method,
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: created.id });
}
