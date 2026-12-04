import Link from "next/link";
import Avatar from "@/components/avatar";
import { StatusPill } from "@/components/badge";
import { RequestDecision, WithdrawButton } from "@/components/dashboard-actions";
import { REQUEST_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export type RequestRowData = {
  id: string;
  status: string;
  method: string;
  introduction: string;
  guidance: string;
  reason: string;
  createdAt: Date;
  mentor?: { name: string; slug: string; headline: string; photoUrl: string | null } | null;
  requester?: { name: string; location: string | null } | null;
};

export default function RequestList({
  requests,
  perspective,
  emptyMessage,
}: {
  requests: RequestRowData[];
  perspective: "requester" | "mentor";
  emptyMessage: string;
}) {
  if (requests.length === 0) {
    return (
      <div className="rounded-[3px] border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
        <p className="text-[13.5px] leading-6 text-ink-soft">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {requests.map((request) => {
        const person = perspective === "mentor" ? request.requester : request.mentor;
        const name = person?.name || "Unknown";
        return (
          <li key={request.id} className="rounded-[3px] border border-line bg-surface">
            <div className="flex flex-wrap items-start justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <Avatar name={name} size={40} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {perspective === "requester" && request.mentor ? (
                      <Link href={`/mentor/${request.mentor.slug}`} className="text-[14px] text-ink hover:text-accent">
                        {name}
                      </Link>
                    ) : (
                      <span className="text-[14px] text-ink">{name}</span>
                    )}
                    <StatusPill status={request.status} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-soft">
                    {perspective === "mentor"
                      ? [request.requester?.location].filter(Boolean).join(" · ") || "Mentorship request"
                      : request.mentor?.headline || "Mentorship request"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] text-ink-faint">{formatDate(request.createdAt)}</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-ink-faint">{request.method}</p>
              </div>
            </div>

            <details className="group border-t border-line px-4 py-2.5">
              <summary className="cursor-pointer list-none text-[11px] uppercase tracking-[0.08em] text-ink-soft hover:text-ink">
                <span className="group-open:hidden">Read the request</span>
                <span className="hidden group-open:inline">Hide the request</span>
              </summary>
              <div className="space-y-3 pb-2 pt-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">Introduction</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink-soft">{request.introduction}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">Guidance requested</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink-soft">{request.guidance}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">Why this mentor</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink-soft">{request.reason}</p>
                </div>
              </div>
            </details>

            {request.status === "PENDING" ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
                <p className="text-[11px] text-ink-faint">
                  {perspective === "mentor"
                    ? "Accepting shares your reply through the directory. Declining closes the request."
                    : "You can withdraw this request while it is pending."}
                </p>
                {perspective === "mentor" ? (
                  <div className="flex items-center gap-2">
                    <RequestDecision requestId={request.id} action="decline" label="Decline" tone="outline" />
                    <RequestDecision requestId={request.id} action="accept" label="Accept" />
                  </div>
                ) : (
                  <WithdrawButton requestId={request.id} />
                )}
              </div>
            ) : request.status === "ACCEPTED" ? (
              <div className="border-t border-line px-4 py-2.5">
                <p className="text-[11.5px] leading-5 text-ink-soft">
                  {perspective === "mentor"
                    ? "You accepted this request. Continue the conversation by the method the requester chose — the directory does not host messages."
                    : "This request was accepted. The mentor will continue the conversation by the method you chose — the directory does not host messages."}
                </p>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
