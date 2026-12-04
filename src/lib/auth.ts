import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "MENTOR" | "ADMIN";
  image: string | null;
  status: "ACTIVE" | "SUSPENDED";
  location: string | null;
  interests: string[];
  industries: string[];
  careerGoals: string | null;
};

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await verifySession(token);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      status: true,
      location: true,
      interests: true,
      industries: true,
      careerGoals: true,
    },
  });
  if (!user || user.status === "SUSPENDED") return null;
  return user as SessionUser;
});

export function sessionCookieOptions(maxAge = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
