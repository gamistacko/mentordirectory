import Link from "next/link";
import Avatar from "@/components/avatar";
import { VerifiedMark } from "@/components/badge";
import { cn } from "@/lib/utils";
import type { MentorCard as MentorCardType } from "@/lib/mentors";

export default function MentorRow({
  mentor,
  rank,
  className,
}: {
  mentor: MentorCardType;
  rank?: number;
  className?: string;
}) {
  const open = mentor.acceptingRequests && mentor.availability !== "UNAVAILABLE";

  return (
    <Link
      href={`/mentor/${mentor.slug}`}
      className={cn(
        "-mx-2.5 flex min-w-0 items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-accent-wash",
        className,
      )}
    >
      {typeof rank === "number" ? (
        <span className="w-6 shrink-0 text-right text-xs tabular-nums text-ink-faint">{rank}</span>
      ) : null}
      <Avatar name={mentor.name} src={mentor.photoUrl} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium text-ink">{mentor.name}</span>
          {mentor.verification === "VERIFIED" ? (
            <VerifiedMark compact className="shrink-0" />
          ) : null}
          {mentor.profileType === "POTENTIAL" ? (
            <span className="hidden shrink-0 rounded-full border border-line px-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-ink-faint sm:inline">
              Potential
            </span>
          ) : null}
        </div>
        <p className="truncate text-[13px] leading-5 text-ink-soft">{mentor.headline}</p>
        <p className="truncate text-[11px] leading-4 text-ink-faint">
          {[mentor.company, mentor.location].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1 pl-2 sm:flex">
        {mentor.yearsExperience > 0 ? (
          <span className="text-xs tabular-nums text-ink-soft">{mentor.yearsExperience} yrs</span>
        ) : null}
        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.08em] text-ink-faint">
          <span className={cn("h-1.5 w-1.5 rounded-full", open ? "bg-ink" : "bg-ink-faint/60")} />
          {open ? "Open" : "Closed"}
        </span>
      </div>
    </Link>
  );
}
