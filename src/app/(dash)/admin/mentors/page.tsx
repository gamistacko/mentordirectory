import Link from "next/link";
import PageHeading from "@/components/page-heading";
import AdminActionButton from "@/components/admin-action-button";
import { StatusPill } from "@/components/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TABS = ["ALL", "PENDING", "PUBLISHED", "HIDDEN", "DRAFT", "SUSPENDED"];

export default async function AdminMentorsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const active = (searchParams.status || "ALL").toUpperCase();
  const where = active === "ALL" ? {} : { status: active as never };

  const [mentors, counts] = await Promise.all([
    prisma.mentor.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      take: 200,
      include: { _count: { select: { requests: true, savedBy: true } } },
    }),
    prisma.mentor.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const countFor = (status: string) =>
    status === "ALL"
      ? counts.reduce((total, row) => total + row._count._all, 0)
      : counts.find((row) => row.status === status)?._count._all || 0;

  return (
    <>
      <PageHeading
        eyebrow="Mentors"
        title="Mentor management"
        description="Approve, verify, hide, suspend, and remove profiles. Mentors cannot change their own verification status."
        actions={
          <Link href="/join-as-mentor" className="btn-outline">
            Create a profile
          </Link>
        }
      />

      <div className="mt-5 flex flex-wrap gap-1.5">
        {TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "ALL" ? "/admin/mentors" : `/admin/mentors?status=${tab}`}
            className={
              active === tab
                ? "rounded-[2px] bg-ink px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-paper"
                : "rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/30"
            }
          >
            {tab.toLowerCase()} ({countFor(tab)})
          </Link>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto rounded-[3px] border border-line bg-surface">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-2xs uppercase tracking-[0.08em] text-ink-faint">
              <th className="px-4 py-2.5 font-medium">Profile</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5 font-medium">Verified</th>
              <th className="px-3 py-2.5 font-medium">Requests</th>
              <th className="px-3 py-2.5 font-medium">Added</th>
              <th className="px-3 py-2.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {mentors.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-ink-soft">
                  No profiles in this state.
                </td>
              </tr>
            ) : null}
            {mentors.map((mentor) => (
              <tr key={mentor.id} className="border-b border-line last:border-0 align-top">
                <td className="px-4 py-3">
                  <Link href={`/mentor/${mentor.slug}`} className="text-[13.5px] text-ink hover:text-accent">
                    {mentor.name}
                  </Link>
                  <p className="text-[12px] text-ink-soft">{mentor.headline}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                    {mentor.location} {mentor.featured ? "· featured" : ""}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <StatusPill status={mentor.status} />
                </td>
                <td className="px-3 py-3 text-[12px] text-ink-soft">
                  {mentor.verification === "VERIFIED" ? "Yes" : "—"}
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-ink-soft">
                  {mentor._count.requests} / {mentor._count.savedBy}
                </td>
                <td className="px-3 py-3 font-mono text-[10px] text-ink-faint">{formatDate(mentor.createdAt)}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {mentor.status === "PENDING" ? (
                      <>
                        <AdminActionButton
                          label="Approve"
                          tone="solid"
                          payload={{ type: "mentor", id: mentor.id, action: "approve" }}
                        />
                        <AdminActionButton
                          label="Reject"
                          payload={{ type: "mentor", id: mentor.id, action: "reject" }}
                        />
                      </>
                    ) : (
                      <>
                        {mentor.status !== "PUBLISHED" ? (
                          <AdminActionButton
                            label="Publish"
                            tone="solid"
                            payload={{ type: "mentor", id: mentor.id, action: "publish" }}
                          />
                        ) : (
                          <AdminActionButton
                            label="Hide"
                            payload={{ type: "mentor", id: mentor.id, action: "hide" }}
                          />
                        )}
                        {mentor.status !== "SUSPENDED" ? (
                          <AdminActionButton
                            label="Suspend"
                            payload={{ type: "mentor", id: mentor.id, action: "suspend" }}
                          />
                        ) : null}
                      </>
                    )}
                    <AdminActionButton
                      label={mentor.verification === "VERIFIED" ? "Unverify" : "Verify"}
                      payload={{
                        type: "mentor",
                        id: mentor.id,
                        action: mentor.verification === "VERIFIED" ? "unverify" : "verify",
                      }}
                    />
                    <AdminActionButton
                      label={mentor.featured ? "Unfeature" : "Feature"}
                      payload={{
                        type: "mentor",
                        id: mentor.id,
                        action: mentor.featured ? "unfeature" : "feature",
                      }}
                    />
                    <AdminActionButton
                      label="Delete"
                      tone="danger"
                      confirmText={`Delete ${mentor.name}? This cannot be undone.`}
                      payload={{ type: "mentor", id: mentor.id, action: "delete" }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] leading-5 text-ink-faint">
        Requests / saved shows how many mentorship requests and saved entries each profile has. Deleting a
        profile also removes its requests.
      </p>
    </>
  );
}
