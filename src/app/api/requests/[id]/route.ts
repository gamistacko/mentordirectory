import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";

const schema = z.object({ action: z.enum(["accept", "decline", "withdraw"]) });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to update a request.", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);

  const record = await prisma.mentorshipRequest.findUnique({
    where: { id: params.id },
    include: { mentor: { select: { userId: true } } },
  });
  if (!record) return fail("Request not found.", 404);

  const isRequester = record.requesterId === user.id;
  const isMentor = record.mentor.userId === user.id;
  const isAdmin = user.role === "ADMIN";

  if (parsed.data.action === "withdraw") {
    if (!isRequester) return fail("You can only withdraw your own requests.", 403);
    if (record.status !== "PENDING") return fail("Only pending requests can be withdrawn.", 400);
    await prisma.mentorshipRequest.update({ where: { id: record.id }, data: { status: "WITHDRAWN" } });
    return NextResponse.json({ ok: true, status: "WITHDRAWN" });
  }

  if (!isMentor && !isAdmin) return fail("Only the mentor can respond to this request.", 403);
  if (record.status !== "PENDING") return fail("This request has already been answered.", 400);

  const status = parsed.data.action === "accept" ? "ACCEPTED" : "DECLINED";
  await prisma.mentorshipRequest.update({ where: { id: record.id }, data: { status } });
  return NextResponse.json({ ok: true, status });
}
