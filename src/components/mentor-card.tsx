import Link from "next/link";
import Avatar from "@/components/avatar";
import { AvailabilityLine, VerifiedMark } from "@/components/badge";
import { cn, truncate, yearsLabel } from "@/lib/utils";
import type { MentorCard as MentorCardType } from "@/lib/mentors";

export default function MentorCard({
  mentor,
  className,
  showViewLink = true,
}: {
  mentor: MentorCardType;
  className?: string;
  showViewLink?: boolean;
}) {
  return (
    <Link
      href={`/mentor/${mentor.slug}`}
      className={cn(
        "group flex h-full min-w-0 flex-col rounded-xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-ink/20 hover:bg-accent-wash",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar name={mentor.name} src={mentor.photoUrl} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="truncate text-[15px] font-medium leading-tight text-ink">{mentor.name}</h3>
            {mentor.verification === "VERIFIED" ? <VerifiedMark compact /> : null}
          </div>
          <p className="mt-1 truncate text-[13px] leading-5 text-ink-soft">{mentor.headline}</p>
          <p className="mt-0.5 truncate text-[11px] text-ink-faint">
            {[mentor.company, mentor.location].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-[13px] leading-6 text-ink-soft">
        {truncate(mentor.bio, 190)}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {mentor.expertise.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-soft"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          {mentor.yearsExperience > 0 ? (
            <span className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">
              {yearsLabel(mentor.yearsExperience)} experience
            </span>
          ) : (
            <span />
          )}
          <AvailabilityLine
            availability={mentor.availability}
            acceptingRequests={mentor.acceptingRequests}
            profileType={mentor.profileType}
          />
        </div>
        {showViewLink ? (
          <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-ink">
            View profile
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </span>
        ) : null}
      </div>
    </Link>
  );
}
