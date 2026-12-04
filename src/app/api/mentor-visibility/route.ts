import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";

const schema = z.object({ action: z.enum(["publish", "hide", "unavailable", "available"]) });

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const mentor = await prisma.mentor.findUnique({
    where: { userId: user.id },
    select: { id: true, status: true },
  });
  if (!mentor) return fail("No mentor profile found for this account.", 404);
  if (mentor.status === "SUSPENDED") return fail("This profile is suspended. Contact the directory team.", 403);

  const action = parsed.data.action;
  const data =
    action === "publish"
      ? {
          status: mentor.status === "PUBLISHED" ? ("PUBLISHED" as const) : ("PENDING" as const),
          availability: "OPEN" as const,
          acceptingRequests: true,
          lastActiveAt: new Date(),
        }
      : action === "hide"
        ? { status: "HIDDEN" as const }
        : action === "unavailable"
          ? { availability: "UNAVAILABLE" as const, acceptingRequests: false }
          : { availability: "OPEN" as const, acceptingRequests: true, lastActiveAt: new Date() };

  const updated = await prisma.mentor.update({
    where: { id: mentor.id },
    data,
    select: { status: true, availability: true, acceptingRequests: true },
  });

  return NextResponse.json({ ok: true, ...updated });
}
