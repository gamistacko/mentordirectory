import Link from "next/link";
import AdminActionButton from "@/components/admin-action-button";
import ResearchMerge from "@/components/research-merge";
import { getResearchQueue, getResearchStats } from "@/lib/research";
import { mentorshipStatusOf } from "@/lib/mentors";
import { prisma } from "@/lib/db";
import { MENTORSHIP_STATUS_LABELS, VERIFICATION_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

const TABS = ["ALL", "READY_FOR_REVIEW", "NEEDS_REVERIFICATION", "APPROVED", "REJECTED", "ARCHIVED"];

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  const status = (searchParams.status || "ALL").toUpperCase();
  const q = searchParams.q || "";

  const [stats, queue, mergeOptions] = await Promise.all([
    getResearchStats(),
    getResearchQueue({ status, q }),
    prisma.mentor.findMany({
      where: { status: { not: "HIDDEN" } },
      orderBy: { name: "asc" },
      take: 500,
      select: { id: true, name: true },
    }),
  ]);

  const statCards = [
    { label: "Total records", value: stats.total, href: "/admin/research" },
    { label: "Verified profiles", value: stats.verified, href: "/admin/research?status=APPROVED" },
    { label: "Partially verified", value: stats.partiallyVerified, href: "/admin/research" },
    { label: "Awaiting review", value: stats.awaitingReview, href: "/admin/research?status=READY_FOR_REVIEW" },
    { label: "Published", value: stats.published, href: "/admin/mentors?status=PUBLISHED" },
    { label: "Missing photograph", value: stats.missingPhoto, href: "/admin/research" },
    { label: "No contact method", value: stats.noContacts, href: "/admin/research" },
    { label: "Needs re-verification", value: stats.needsReverification, href: "/admin/research?status=NEEDS_REVERIFICATION" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Research pipeline</p>
          <h1 className="mt-3 text-[clamp(1.7rem,3vw,2.3rem)] leading-tight text-ink">
            Verified people, one source at a time
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-soft">
            Every number is a live database count. No record is created to make a milestone appear
            reached, and incomplete records stay in this queue instead of going public.
          </p>
        </div>
        <Link href="/mentors" className="btn-outline">
          View public directory
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-xl border border-line bg-surface p-4 transition-colors hover:border-ink/25"
          >
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">{stat.label}</p>
            <p className="mt-2 font-serif text-[28px] leading-none text-ink">{stat.value}</p>
          </Link>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[17px] text-ink">Verified-profile milestones</h2>
          <p className="text-[11px] text-ink-faint">
            {stats.verified.toLocaleString()} verified of the 1,000-profile first target
          </p>
        </div>
        <div className="mt-4 space-y-3">
          {stats.milestones.map((milestone) => (
            <div key={milestone.target} className="flex items-center gap-3">
              <span className="w-14 shrink-0 font-mono text-[11px] text-ink-soft">
                {milestone.target.toLocaleString()}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-ink"
                  style={{
                    width: `${Math.min(100, Math.round((stats.verified / milestone.target) * 100))}%`,
                  }}
                />
              </div>
              <span className="w-24 shrink-0 text-right text-[11px] text-ink-faint">
                {milestone.reached ? "Reached" : `${milestone.remaining.toLocaleString()} to go`}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-1.5">
        {TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "ALL" ? "/admin/research" : `/admin/research?status=${tab}`}
            className={
              status === tab
                ? "rounded-full bg-ink px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-paper"
                : "rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/30"
            }
          >
            {tab.replace(/_/g, " ").toLowerCase()}
          </Link>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[1200px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-2xs uppercase tracking-[0.08em] text-ink-faint">
              <th className="px-4 py-2.5 font-medium">Person</th>
              <th className="px-3 py-2.5 font-medium">Research</th>
              <th className="px-3 py-2.5 font-medium">Verification</th>
              <th className="px-3 py-2.5 font-medium">Sources</th>
              <th className="px-3 py-2.5 font-medium">Contact</th>
              <th className="px-3 py-2.5 font-medium">Image</th>
              <th className="px-3 py-2.5 font-medium">Checklist</th>
              <th className="px-3 py-2.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-ink-soft">
                  No records in this state. Real people enter through the research pipeline; nothing
                  is seeded or invented.
                </td>
              </tr>
            ) : null}
            {queue.map((mentor) => {
              const checklist = (mentor.verificationChecklist || {}) as Record<string, boolean | string>;
              const classification = mentorshipStatusOf(mentor);
              return (
                <tr key={mentor.id} className="border-b border-line align-top last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/admin/research/${mentor.id}`} className="text-[13.5px] text-ink hover:text-accent">
                      {mentor.name}
                    </Link>
                    <p className="text-[12px] text-ink-soft">{mentor.headline}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {[mentor.company, mentor.country].filter(Boolean).join(" · ")}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-ink-soft">
                      {mentor.researchStatus.replace(/_/g, " ").toLowerCase()}
                    </span>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                      {MENTORSHIP_STATUS_LABELS[classification]}
                    </p>
                    {mentor.researchNotes ? (
                      <p className="mt-1 max-w-[190px] text-[11px] leading-4 text-ink-faint">
                        {mentor.researchNotes}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-[12px] text-ink-soft">
                    {VERIFICATION_LABELS[mentor.verification]}
                  </td>
                  <td className="px-3 py-3">
                    {mentor.sources.length === 0 ? (
                      <span className="text-[11px] text-destructive">No sources</span>
                    ) : (
                      <ul className="space-y-1">
                        {mentor.sources.slice(0, 2).map((source) => (
                          <li key={source.id}>
                            <a
                              href={source.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="text-[11px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink"
                            >
                              {source.sourceType.replace(/_/g, " ").toLowerCase()}
                            </a>
                          </li>
                        ))}
                        {mentor.sources.length > 2 ? (
                          <li className="text-[10px] text-ink-faint">+{mentor.sources.length - 2} more</li>
                        ) : null}
                      </ul>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {mentor.contacts.length === 0 ? (
                      <span className="text-[11px] text-ink-faint">None</span>
                    ) : (
                      <ul className="space-y-1">
                        {mentor.contacts.slice(0, 2).map((contact) => (
                          <li key={contact.id} className="max-w-[180px] break-words text-[11px] text-ink-soft">
                            {contact.contactType.toLowerCase()}: {contact.contactValue}
                          </li>
                        ))}
                        {mentor.contacts.length > 2 ? (
                          <li className="text-[10px] text-ink-faint">+{mentor.contacts.length - 2} more</li>
                        ) : null}
                      </ul>
                    )}
                  </td>
                  <td className="px-3 py-3 text-[11px]">
                    {mentor.photoUrl ? (
                      <span className="text-ink">Sourced</span>
                    ) : (
                      <span className="text-ink-faint">Missing</span>
                    )}
                    {mentor.imageSourceUrl ? (
                      <a
                        href={mentor.imageSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="mt-1 block text-[10px] underline decoration-line underline-offset-2"
                      >
                        image source
                      </a>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">
                    {Object.keys(checklist).length === 0 ? (
                      <span className="text-[11px] text-ink-faint">—</span>
                    ) : (
                      <ul className="space-y-0.5">
                        {Object.entries(checklist).map(([key, value]) => (
                          <li key={key} className="text-[10px] text-ink-soft">
                            <span className={value === true || value === "true" ? "text-ink" : "text-ink-faint"}>
                              {value === true || value === "true" ? "✓" : "·"}
                            </span>{" "}
                            {key.replace(/_/g, " ")}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex max-w-[280px] flex-wrap items-center gap-1.5">
                      <Link
                        href={`/admin/research/${mentor.id}`}
                        className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft hover:border-ink/30 hover:text-ink"
                      >
                        Edit
                      </Link>
                      <AdminActionButton
                        label="Approve"
                        tone="solid"
                        payload={{ type: "research", id: mentor.id, action: "approve" }}
                      />
                      <AdminActionButton
                        label="Reject"
                        payload={{ type: "research", id: mentor.id, action: "reject" }}
                      />
                      <AdminActionButton
                        label="Verify"
                        payload={{ type: "research", id: mentor.id, action: "set_verification", verification: "VERIFIED" }}
                      />
                      <AdminActionButton
                        label="Partial"
                        payload={{ type: "research", id: mentor.id, action: "set_verification", verification: "PARTIALLY_VERIFIED" }}
                      />
                      <AdminActionButton
                        label="Request check"
                        payload={{ type: "research", id: mentor.id, action: "request_verification" }}
                      />
                      <AdminActionButton
                        label="Recheck"
                        payload={{ type: "research", id: mentor.id, action: "recheck" }}
                      />
                      <AdminActionButton
                        label="Archive"
                        payload={{ type: "research", id: mentor.id, action: "archive" }}
                      />
                      <ResearchMerge
                        mentorId={mentor.id}
                        options={mergeOptions.filter((option) => option.id !== mentor.id)}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] leading-5 text-ink-faint">
        A record needs at least one source URL, and a verified record needs two. Contact details
        carry their own source URL. Profiles without a lawfully sourced photograph display a neutral
        monogram rather than an unverified image.
      </p>
    </>
  );
}
