import ReportDialog from "@/components/report-dialog";
import {
  AVAILABILITY_LABELS,
  FORMAT_LABELS,
  MENTORSHIP_TYPE_LABELS,
  PROFILE_TYPE_LABELS,
} from "@/lib/constants";
import type { MentorProfile } from "@/lib/mentors";

const LINK_LABELS: Record<string, string> = {
  linkedin: "LinkedIn",
  website: "Personal website",
  company: "Company website",
  github: "GitHub",
  x: "X",
  other: "Other profile",
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[3px] border border-line bg-surface p-5">
      <p className="eyebrow">{title}</p>
      <div className="mt-3 space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">{label}</p>
      <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">{value}</p>
    </div>
  );
}

export default function MentorProfileSidebar({
  mentor,
  signedIn,
}: {
  mentor: MentorProfile;
  signedIn: boolean;
}) {
  const links = (mentor.links || {}) as Record<string, string>;
  const linkEntries = Object.entries(links).filter(([, value]) => Boolean(value));

  return (
    <div className="space-y-4">
      <Block title="Mentorship preferences">
        <Row label="Directory status" value={PROFILE_TYPE_LABELS[mentor.profileType] || "Open mentor"} />
        <Row label="Availability" value={AVAILABILITY_LABELS[mentor.availability] || "Open to requests"} />
        <Row
          label="Format"
          value={
            mentor.format.length > 0
              ? mentor.format.map((item) => FORMAT_LABELS[item] || item).join(" · ")
              : "Not specified"
          }
        />
        <Row label="Guidance" value={MENTORSHIP_TYPE_LABELS[mentor.mentorshipType] || "Free guidance"} />
        {mentor.menteePreferences ? <Row label="Who they mentor" value={mentor.menteePreferences} /> : null}
      </Block>

      {linkEntries.length > 0 ? (
        <Block title="Elsewhere">
          <ul className="space-y-2">
            {linkEntries.map(([key, value]) => (
              <li key={key}>
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="group flex items-center justify-between gap-2 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  <span>{LINK_LABELS[key] || key}</span>
                  <span aria-hidden className="text-ink-faint transition-transform group-hover:translate-x-0.5">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <div className="px-1">
        <p className="text-[11px] leading-5 text-ink-faint">
          Something wrong with this profile?{" "}
          <ReportDialog mentorId={mentor.id} signedIn={signedIn} />
        </p>
      </div>
    </div>
  );
}
