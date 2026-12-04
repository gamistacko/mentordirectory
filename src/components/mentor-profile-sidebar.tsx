import ReportDialog from "@/components/report-dialog";
import {
  AVAILABILITY_LABELS,
  CONTACT_TYPE_LABELS,
  FORMAT_LABELS,
  MENTORSHIP_TYPE_LABELS,
  PROFILE_TYPE_LABELS,
  VERIFICATION_LABELS,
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
    <div className="rounded-xl border border-line bg-surface p-5">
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

function contactHref(type: string, value: string) {
  return type === "EMAIL" ? `mailto:${value}` : value;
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
      {mentor.contacts.length > 0 ? (
        <Block title="Contact methods">
          <ul className="space-y-3">
            {mentor.contacts.map((contact) => (
              <li key={contact.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <a
                    href={contactHref(contact.contactType, contact.contactValue)}
                    target={contact.contactType === "EMAIL" ? undefined : "_blank"}
                    rel={contact.contactType === "EMAIL" ? undefined : "noopener noreferrer nofollow"}
                    className="break-all text-[13px] text-ink-soft transition-colors hover:text-ink"
                  >
                    {CONTACT_TYPE_LABELS[contact.contactType] || contact.contactType}
                  </a>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                    {VERIFICATION_LABELS[contact.verificationStatus]}
                  </span>
                </div>
                {contact.sourceUrl ? (
                  <a
                    href={contact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-0.5 block text-[10px] text-ink-faint underline decoration-line underline-offset-2"
                  >
                    source
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </Block>
      ) : linkEntries.length > 0 ? (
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
                  <span>{key}</span>
                  <span aria-hidden className="text-ink-faint transition-transform group-hover:translate-x-0.5">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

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

      {linkEntries.length > 0 && mentor.contacts.length === 0 ? (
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
                  <span>{CONTACT_TYPE_LABELS[key.toUpperCase()] || key}</span>
                  <span aria-hidden className="text-ink-faint transition-transform group-hover:translate-x-0.5">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <div className="rounded-xl border border-line bg-surface p-5">
        <p className="eyebrow">Verification</p>
        <p className="mt-2 text-[12px] text-ink-soft">
          {VERIFICATION_LABELS[mentor.verification] || "Unverified"}
          {mentor.lastVerifiedAt ? ` · checked ${mentor.lastVerifiedAt.toISOString().slice(0, 10)}` : ""}
        </p>
        <p className="mt-2 text-[11px] leading-5 text-ink-faint">
          This directory independently collects publicly available professional information.
          Inclusion does not imply endorsement, a relationship with the directory, or availability
          for mentorship.
        </p>
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-[11px] leading-5 text-ink-faint">
            Something wrong, or want this profile removed?{" "}
            <ReportDialog mentorId={mentor.id} signedIn={signedIn} />
          </p>
        </div>
      </div>
    </div>
  );
}
