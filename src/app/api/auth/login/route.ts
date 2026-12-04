import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { parseBody, fail } from "@/lib/api";
import { signSession, SESSION_COOKIE } from "@/lib/jwt";
import { sessionCookieOptions } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function POST(request: Request) {
  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, role: true, passwordHash: true, status: true },
  });

  const valid = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid) return fail("Email or password is incorrect.", 401);
  if (user.status === "SUSPENDED") return fail("This account has been suspended.", 403);

  const token = await signSession({ sub: user.id, role: user.role });
  const response = NextResponse.json({ ok: true, role: user.role });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
