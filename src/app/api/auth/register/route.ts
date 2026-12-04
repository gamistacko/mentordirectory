import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { parseBody, fail } from "@/lib/api";
import { signSession, SESSION_COOKIE } from "@/lib/jwt";
import { sessionCookieOptions } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(200),
  intent: z.enum(["SEEKER", "MENTOR"]).optional(),
});

export async function POST(request: Request) {
  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const { name, email, password, intent } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return fail("An account with that email already exists.", 409);

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: intent === "MENTOR" ? "MENTOR" : "USER",
      interests: [],
      industries: [],
    },
    select: { id: true, role: true, name: true },
  });

  const token = await signSession({ sub: user.id, role: user.role });
  const response = NextResponse.json({ ok: true, role: user.role });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
