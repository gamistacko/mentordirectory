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
        "group flex h-full min-w-0 flex-col rounded-[3px] border border-line bg-surface p-5 transition-colors duration-200 hover:border-ink/25",
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <Avatar name={mentor.name} src={mentor.photoUrl} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="truncate font-serif text-[17px] leading-tight text-ink transition-colors group-hover:text-accent">
              {mentor.name}
            </h3>
            {mentor.verification === "VERIFIED" ? <VerifiedMark /> : null}
          </div>
          <p className="mt-1 truncate text-[13px] leading-5 text-ink-soft">{mentor.headline}</p>
          <p className="mt-0.5 truncate text-2xs uppercase tracking-[0.08em] text-ink-faint">
            {[mentor.company, mentor.location].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-[13px] leading-6 text-ink-soft">
        {truncate(mentor.bio, 190)}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {mentor.expertise.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-[2px] border border-line px-1.5 py-0.5 text-2xs uppercase tracking-[0.06em] text-ink-soft"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-2xs uppercase tracking-[0.08em] text-ink-faint">
            {yearsLabel(mentor.yearsExperience)} experience
          </span>
          <AvailabilityLine
            availability={mentor.availability}
            acceptingRequests={mentor.acceptingRequests}
            profileType={mentor.profileType}
          />
        </div>
        {showViewLink ? (
          <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-ink transition-colors group-hover:text-accent">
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
