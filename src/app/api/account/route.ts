import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80).optional(),
  image: z.string().trim().max(500).optional().nullable(),
  location: z.string().trim().max(160).optional().nullable(),
  careerGoals: z.string().trim().max(1000).optional().nullable(),
  interests: z.array(z.string().max(60)).max(20).optional(),
  industries: z.array(z.string().max(60)).max(20).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters.").optional(),
});

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to update your account.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const data = parsed.data;

  const update: Record<string, unknown> = {};
  if (data.name !== undefined) update.name = data.name;
  if (data.image !== undefined) update.image = data.image || null;
  if (data.location !== undefined) update.location = data.location || null;
  if (data.careerGoals !== undefined) update.careerGoals = data.careerGoals || null;
  if (data.interests !== undefined) update.interests = data.interests;
  if (data.industries !== undefined) update.industries = data.industries;

  if (data.newPassword) {
    if (!data.currentPassword) return fail("Enter your current password to set a new one.");
    const record = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    const valid = record ? await bcrypt.compare(data.currentPassword, record.passwordHash) : false;
    if (!valid) return fail("Your current password is incorrect.", 400);
    update.passwordHash = await bcrypt.hash(data.newPassword, 10);
  }

  if (Object.keys(update).length === 0) return fail("Nothing to update.");

  await prisma.user.update({ where: { id: user.id }, data: update });
  return NextResponse.json({ ok: true });
}
