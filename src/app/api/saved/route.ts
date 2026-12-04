import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";

const schema = z.object({ mentorId: z.string().min(1) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to save mentors.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const mentor = await prisma.mentor.findFirst({
    where: { id: parsed.data.mentorId, status: "PUBLISHED" },
    select: { id: true },
  });
  if (!mentor) return fail("Mentor not found.", 404);

  const existing = await prisma.savedMentor.findUnique({
    where: { userId_mentorId: { userId: user.id, mentorId: mentor.id } },
    select: { id: true },
  });

  if (existing) {
    await prisma.savedMentor.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, saved: false });
  }

  await prisma.savedMentor.create({ data: { userId: user.id, mentorId: mentor.id } });
  return NextResponse.json({ ok: true, saved: true });
}
