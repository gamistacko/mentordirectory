import Link from "next/link";
import PageHeading from "@/components/page-heading";
import AdminActionButton from "@/components/admin-action-button";
import { StatusPill } from "@/components/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const reports = await prisma.report.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      mentor: { select: { name: true, slug: true, status: true } },
      reporter: { select: { name: true } },
    },
    take: 200,
  });

  const open = reports.filter((report) => report.status === "OPEN").length;

  return (
    <>
      <PageHeading
        eyebrow="Reports"
        title="Reported profiles"
        description="Reports submitted by signed-in users. Reporter identity is never shown to the mentor."
        actions={
          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft">
            {open} open
          </span>
        }
      />

      {reports.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
          <p className="text-[13.5px] text-ink-soft">No reports have been submitted.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {reports.map((report) => (
            <li key={report.id} className="rounded-xl border border-line bg-surface px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/mentor/${report.mentor.slug}`} className="text-[14px] text-ink hover:text-accent">
                      {report.mentor.name}
                    </Link>
                    <StatusPill status={report.status} />
                    <span className="rounded-full border border-line px-1.5 py-0.5 text-2xs uppercase tracking-[0.08em] text-ink-soft">
                      {report.requestType}
                    </span>
                    <span className="rounded-full border border-line px-1.5 py-0.5 text-2xs uppercase tracking-[0.08em] text-ink-soft">
                      {report.reason}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-6 text-ink-soft">{report.description}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-faint">
                    {report.reporter ? `Reported by ${report.reporter.name}` : `Requester: ${report.reporterEmail || "anonymous"}`} ·{" "}
                    {formatDate(report.createdAt)} · profile is {report.mentor.status.toLowerCase()}
                  </p>
                </div>
                {report.status === "OPEN" ? (
                  <div className="flex items-center gap-1.5">
                    <AdminActionButton
                      label="Resolve"
                      tone="solid"
                      payload={{ type: "report", id: report.id, action: "resolve" }}
                    />
                    <AdminActionButton
                      label="Dismiss"
                      payload={{ type: "report", id: report.id, action: "dismiss" }}
                    />
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
