import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, parseBody } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { uniqueMentorSlug } from "@/lib/mentors";

const schema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("mentor"),
    id: z.string().min(1),
    action: z.enum([
      "approve",
      "reject",
      "verify",
      "unverify",
      "hide",
      "publish",
      "suspend",
      "feature",
      "unfeature",
      "delete",
    ]),
  }),
  z.object({
    type: z.literal("user"),
    id: z.string().min(1),
    action: z.enum(["suspend", "activate", "make_admin", "make_mentor", "make_user"]),
  }),
  z.object({
    type: z.literal("suggestion"),
    id: z.string().min(1),
    action: z.enum(["review", "approve", "reject"]),
    notes: z.string().max(1000).optional(),
    createDraft: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("report"),
    id: z.string().min(1),
    action: z.enum(["resolve", "dismiss"]),
  }),
  z.object({
    type: z.literal("category"),
    action: z.enum(["create", "update", "delete"]),
    id: z.string().optional(),
    name: z.string().max(80).optional(),
    description: z.string().max(600).optional(),
    icon: z.string().max(4).optional(),
    active: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("announcement"),
    action: z.enum(["create", "deactivate"]),
    id: z.string().optional(),
    message: z.string().max(400).optional(),
  }),
  z.object({
    type: z.literal("page"),
    slug: z.string().min(1).max(60),
    title: z.string().max(160).optional(),
    body: z.string().max(20000).optional(),
  }),
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return fail("Administrator access is required.", 403);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return fail(parsed.error);
  const payload = parsed.data;

  switch (payload.type) {
    case "mentor": {
      if (payload.action === "delete") {
        await prisma.mentor.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }
      const data: Record<string, unknown> = {};
      if (payload.action === "approve" || payload.action === "publish") data.status = "PUBLISHED";
      if (payload.action === "reject") data.status = "DRAFT";
      if (payload.action === "hide") data.status = "HIDDEN";
      if (payload.action === "suspend") data.status = "SUSPENDED";
      if (payload.action === "verify") data.verification = "VERIFIED";
      if (payload.action === "unverify") data.verification = "UNVERIFIED";
      if (payload.action === "feature") data.featured = true;
      if (payload.action === "unfeature") data.featured = false;
      await prisma.mentor.update({ where: { id: payload.id }, data });
      return NextResponse.json({ ok: true });
    }

    case "user": {
      if (payload.id === user.id) return fail("You cannot change your own account status or role.", 400);
      if (payload.action === "suspend") {
        await prisma.user.update({ where: { id: payload.id }, data: { status: "SUSPENDED" } });
      } else if (payload.action === "activate") {
        await prisma.user.update({ where: { id: payload.id }, data: { status: "ACTIVE" } });
      } else {
        const role = payload.action === "make_admin" ? "ADMIN" : payload.action === "make_mentor" ? "MENTOR" : "USER";
        await prisma.user.update({ where: { id: payload.id }, data: { role } });
      }
      return NextResponse.json({ ok: true });
    }

    case "suggestion": {
      const suggestion = await prisma.mentorSuggestion.findUnique({ where: { id: payload.id } });
      if (!suggestion) return fail("Suggestion not found.", 404);

      const status =
        payload.action === "approve" ? "APPROVED" : payload.action === "reject" ? "REJECTED" : "REVIEWED";

      let draftId: string | null = null;
      if (payload.action === "approve" && payload.createDraft) {
        const slug = await uniqueMentorSlug(slugify(suggestion.personName));
        const draft = await prisma.mentor.create({
          data: {
            name: suggestion.personName,
            slug,
            headline: suggestion.title || "Experience to be confirmed",
            company: suggestion.company || null,
            bio: suggestion.reason,
            expertise: suggestion.expertise
              ? suggestion.expertise.split(",").map((item) => item.trim()).filter(Boolean)
              : [],
            industries: [],
            roles: [],
            helpTopics: [],
            format: ["REMOTE"],
            mentorshipType: "FREE",
            availability: "SELECTIVE",
            acceptingRequests: false,
            profileType: "POTENTIAL",
            verification: "UNVERIFIED",
            status: "DRAFT",
            links: {
              ...(suggestion.profileUrl ? { linkedin: suggestion.profileUrl } : {}),
              ...(suggestion.website ? { website: suggestion.website } : {}),
            },
            searchText: [suggestion.personName, suggestion.title, suggestion.company, suggestion.reason]
              .filter(Boolean)
              .join(" ")
              .toLowerCase(),
          },
          select: { id: true },
        });
        draftId = draft.id;
      }

      await prisma.mentorSuggestion.update({
        where: { id: suggestion.id },
        data: { status, adminNotes: payload.notes || null },
      });

      return NextResponse.json({ ok: true, draftId });
    }

    case "report": {
      await prisma.report.update({
        where: { id: payload.id },
        data: { status: payload.action === "resolve" ? "RESOLVED" : "DISMISSED" },
      });
      return NextResponse.json({ ok: true });
    }

    case "category": {
      if (payload.action === "create") {
        if (!payload.name || payload.name.trim().length < 2) return fail("Enter a category name.");
        const slug = slugify(payload.name);
        const exists = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
        if (exists) return fail("A category with that name already exists.", 409);
        const count = await prisma.category.count();
        await prisma.category.create({
          data: {
            name: payload.name.trim(),
            slug,
            description: payload.description || "",
            icon: payload.icon || "◇",
            sortOrder: count,
          },
        });
        return NextResponse.json({ ok: true });
      }
      if (!payload.id) return fail("Missing category.");
      if (payload.action === "delete") {
        const category = await prisma.category.findUnique({
          where: { id: payload.id },
          include: { _count: { select: { mentors: true } } },
        });
        if (!category) return fail("Category not found.", 404);
        if (category._count.mentors > 0) {
          return fail("This category still has mentors attached. Move them first, or deactivate the category.", 409);
        }
        await prisma.category.delete({ where: { id: payload.id } });
        return NextResponse.json({ ok: true });
      }
      await prisma.category.update({
        where: { id: payload.id },
        data: {
          ...(payload.name ? { name: payload.name.trim() } : {}),
          ...(payload.description !== undefined ? { description: payload.description } : {}),
          ...(payload.icon !== undefined ? { icon: payload.icon } : {}),
          ...(payload.active !== undefined ? { active: payload.active } : {}),
        },
      });
      return NextResponse.json({ ok: true });
    }

    case "announcement": {
      if (payload.action === "create") {
        if (!payload.message || payload.message.trim().length < 5) return fail("Write a short announcement.");
        await prisma.announcement.updateMany({ where: { active: true }, data: { active: false } });
        await prisma.announcement.create({ data: { message: payload.message.trim() } });
        return NextResponse.json({ ok: true });
      }
      if (!payload.id) return fail("Missing announcement.");
      await prisma.announcement.update({ where: { id: payload.id }, data: { active: false } });
      return NextResponse.json({ ok: true });
    }

    case "page": {
      if (!payload.title || !payload.body) return fail("A page needs a title and body.");
      await prisma.page.upsert({
        where: { slug: payload.slug },
        update: { title: payload.title, body: payload.body },
        create: { slug: payload.slug, title: payload.title, body: payload.body },
      });
      return NextResponse.json({ ok: true });
    }
  }

  return fail("Unknown action.", 400);
}
