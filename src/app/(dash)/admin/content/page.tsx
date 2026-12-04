import Link from "next/link";
import PageHeading from "@/components/page-heading";
import AdminActionButton from "@/components/admin-action-button";
import { AnnouncementForm, PageEditor } from "@/components/admin-content-forms";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [featured, recent, announcements, pages] = await Promise.all([
    prisma.mentor.findMany({
      where: { featured: true },
      orderBy: [{ featuredRank: "asc" }, { createdAt: "desc" }],
      select: { id: true, name: true, headline: true, status: true, slug: true },
    }),
    prisma.mentor.findMany({
      where: { status: "PUBLISHED", featured: false },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { id: true, name: true, headline: true },
    }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.page.findMany(),
  ]);

  const pageFor = (slug: string) => pages.find((page) => page.slug === slug);

  return (
    <>
      <PageHeading
        eyebrow="Content"
        title="Homepage and pages"
        description="Featured profiles, the platform announcement, and the informational pages shown in the footer."
      />

      <section className="mt-6 rounded-[3px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Featured mentors</p>
          <Link href="/admin/mentors" className="text-[11px] text-ink-soft hover:text-ink">
            All mentors →
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-ink-soft">
            Nothing is featured — the homepage falls back to the newest verified profiles.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {featured.map((mentor) => (
              <li key={mentor.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <Link href={`/mentor/${mentor.slug}`} className="text-[13px] text-ink hover:text-accent">
                    {mentor.name}
                  </Link>
                  <p className="text-[11.5px] text-ink-soft">{mentor.headline}</p>
                </div>
                <AdminActionButton
                  label="Unfeature"
                  payload={{ type: "mentor", id: mentor.id, action: "unfeature" }}
                />
              </li>
            ))}
          </ul>
        )}

        {recent.length > 0 ? (
          <div className="mt-4 border-t border-line pt-3">
            <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Recently published</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recent.map((mentor) => (
                <span key={mentor.id} className="inline-flex items-center gap-1 rounded-[2px] border border-line px-2 py-1">
                  <span className="text-[11.5px] text-ink-soft">{mentor.name}</span>
                  <AdminActionButton
                    label="Feature"
                    tone="quiet"
                    payload={{ type: "mentor", id: mentor.id, action: "feature" }}
                  />
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[3px] border border-line bg-surface p-4">
          <p className="eyebrow">Platform announcement</p>
          <div className="mt-3">
            <AnnouncementForm />
          </div>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {announcements.map((announcement) => (
              <li key={announcement.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
                <div className="max-w-[75%]">
                  <p className="text-[12.5px] leading-5 text-ink-soft">{announcement.message}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                    {formatDate(announcement.createdAt)} · {announcement.active ? "live" : "retired"}
                  </p>
                </div>
                {announcement.active ? (
                  <AdminActionButton
                    label="Retire"
                    payload={{ type: "announcement", id: announcement.id, action: "deactivate" }}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[3px] border border-line bg-surface p-4">
          <p className="eyebrow">How it reads</p>
          <p className="mt-3 text-[12.5px] leading-6 text-ink-soft">
            The directory is deliberately not a course platform, a social network, or a booking tool.
            Informational pages should keep that promise: what the directory does, how privacy works, and
            the terms of use.
          </p>
          <p className="mt-3 text-[12.5px] leading-6 text-ink-soft">
            Announcements appear as a single line above the homepage hero. Keep them short, factual, and
            rare.
          </p>
        </section>
      </div>

      <section className="mt-4">
        <p className="eyebrow mb-3">Informational pages</p>
        <div className="grid gap-4">
          {["about", "privacy", "terms"].map((slug) => {
            const page = pageFor(slug);
            return (
              <PageEditor
                key={slug}
                slug={slug}
                initialTitle={page?.title || slug}
                initialBody={page?.body || ""}
              />
            );
          })}
        </div>
      </section>
    </>
  );
}
