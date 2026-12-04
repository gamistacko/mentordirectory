import Link from "next/link";
import PageHeading from "@/components/page-heading";
import AdminActionButton from "@/components/admin-action-button";
import { StatusPill } from "@/components/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [
    users,
    mentors,
    published,
    pending,
    suggestions,
    newSuggestions,
    requests,
    openReports,
    recentPending,
    recentReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.mentor.count(),
    prisma.mentor.count({ where: { status: "PUBLISHED" } }),
    prisma.mentor.count({ where: { status: "PENDING" } }),
    prisma.mentorSuggestion.count(),
    prisma.mentorSuggestion.count({ where: { status: "NEW" } }),
    prisma.mentorshipRequest.count(),
    prisma.report.count({ where: { status: "OPEN" } }),
    prisma.mentor.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 5,
      select: { id: true, name: true, headline: true, createdAt: true, location: true },
    }),
    prisma.report.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { mentor: { select: { name: true, slug: true } } },
    }),
  ]);

  const stats = [
    { label: "Registered users", value: users, href: "/admin/users" },
    { label: "Mentor profiles", value: mentors, href: "/admin/mentors" },
    { label: "Published mentors", value: published, href: "/admin/mentors?status=PUBLISHED" },
    { label: "Pending review", value: pending, href: "/admin/mentors?status=PENDING" },
    { label: "Suggestions", value: suggestions, href: "/admin/suggestions" },
    { label: "Mentorship requests", value: requests, href: "/admin/reports" },
  ];

  return (
    <>
      <PageHeading
        eyebrow="Overview"
        title="The directory at a glance"
        description="Real numbers from the database. Nothing here is simulated."
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-[3px] border border-line bg-surface p-4 transition-colors hover:border-ink/25"
          >
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">{stat.label}</p>
            <p className="mt-2 font-serif text-[30px] leading-none text-ink">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-[12px] text-ink-soft">
        <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1">
          {newSuggestions} new suggestions
        </span>
        <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1">
          {openReports} open reports
        </span>
        <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1">
          {mentors - published - pending} hidden, draft, or suspended
        </span>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[3px] border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-serif text-[17px] text-ink">Awaiting review</h2>
            <Link href="/admin/mentors?status=PENDING" className="text-[11px] text-ink-soft hover:text-ink">
              All pending →
            </Link>
          </div>
          {recentPending.length === 0 ? (
            <p className="px-4 py-6 text-[12.5px] text-ink-soft">Nothing waiting. The queue is clear.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recentPending.map((mentor) => (
                <li key={mentor.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-[13.5px] text-ink">{mentor.name}</p>
                    <p className="text-[12px] text-ink-soft">{mentor.headline}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {mentor.location} · submitted {formatDate(mentor.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AdminActionButton
                      label="Approve"
                      tone="solid"
                      payload={{ type: "mentor", id: mentor.id, action: "approve" }}
                    />
                    <AdminActionButton
                      label="Reject"
                      payload={{ type: "mentor", id: mentor.id, action: "reject" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[3px] border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-serif text-[17px] text-ink">Open reports</h2>
            <Link href="/admin/reports" className="text-[11px] text-ink-soft hover:text-ink">
              All reports →
            </Link>
          </div>
          {recentReports.length === 0 ? (
            <p className="px-4 py-6 text-[12.5px] text-ink-soft">No open reports.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recentReports.map((report) => (
                <li key={report.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/mentor/${report.mentor.slug}`} className="text-[13px] text-ink hover:text-accent">
                      {report.mentor.name}
                    </Link>
                    <StatusPill status={report.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-ink-soft">
                    {report.reason} — {report.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-8 border-t border-line pt-4 text-[11px] leading-5 text-ink-faint">
        Seed data in this environment is fictional and exists only to demonstrate the workflow. Replace
        it with real profiles before launch.
      </p>
    </>
  );
}
