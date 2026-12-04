import Link from "next/link";
import PageHeading from "@/components/page-heading";
import SuggestionActions from "@/components/suggestion-actions";
import { StatusPill } from "@/components/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSuggestionsPage() {
  const suggestions = await prisma.mentorSuggestion.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { submittedBy: { select: { name: true } } },
    take: 200,
  });

  const newCount = suggestions.filter((item) => item.status === "NEW").length;

  return (
    <>
      <PageHeading
        eyebrow="Suggestions"
        title="Mentor suggestions"
        description="Every suggestion is reviewed by a person. Approving one can create a draft listing, but nothing is published and no one is contacted automatically."
        actions={
          <span className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft">
            {newCount} new
          </span>
        }
      />

      {suggestions.length === 0 ? (
        <div className="mt-8 rounded-[3px] border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
          <p className="text-[13.5px] text-ink-soft">No suggestions have been submitted yet.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id} className="rounded-[3px] border border-line bg-surface">
              <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] text-ink">{suggestion.personName}</p>
                    <StatusPill status={suggestion.status} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-soft">
                    {[suggestion.title, suggestion.company].filter(Boolean).join(" · ") || "No title provided"}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-6 text-ink-soft">{suggestion.reason}</p>
                  {suggestion.expertise ? (
                    <p className="mt-1 text-[11px] uppercase tracking-[0.06em] text-ink-faint">
                      Expertise: {suggestion.expertise}
                    </p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-ink-faint">
                    {suggestion.profileUrl ? (
                      <a href={suggestion.profileUrl} target="_blank" rel="noreferrer nofollow" className="hover:text-ink">
                        Profile ↗
                      </a>
                    ) : null}
                    {suggestion.website ? (
                      <a href={suggestion.website} target="_blank" rel="noreferrer nofollow" className="hover:text-ink">
                        Website ↗
                      </a>
                    ) : null}
                    <span>Submitted by {suggestion.submittedBy?.name || "a visitor"}</span>
                    <span>{formatDate(suggestion.createdAt)}</span>
                  </div>
                  {suggestion.adminNotes ? (
                    <p className="mt-2 rounded-[2px] border border-line bg-paper px-2 py-1 text-[11.5px] text-ink-soft">
                      Note: {suggestion.adminNotes}
                    </p>
                  ) : null}
                </div>
                {suggestion.status === "APPROVED" ? (
                  <Link href="/admin/mentors?status=DRAFT" className="text-[11px] text-ink-soft hover:text-ink">
                    Draft listings →
                  </Link>
                ) : null}
              </div>
              <SuggestionActions id={suggestion.id} status={suggestion.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
