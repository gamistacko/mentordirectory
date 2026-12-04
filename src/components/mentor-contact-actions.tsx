import { CONTACT_TYPE_LABELS } from "@/lib/constants";
import type { MentorProfile } from "@/lib/mentors";

const ACTION_LABELS: Record<string, string> = {
  WEBSITE: "Visit Website",
  LINKEDIN: "Connect on LinkedIn",
  EMAIL: "Send Professional Email",
  CONTACT_FORM: "Visit Contact Page",
  X: "View on X",
  GITHUB: "View GitHub",
  COMPANY: "Visit Company",
  OTHER: "Open link",
};

function hrefFor(type: string, value: string) {
  return type === "EMAIL" ? `mailto:${value}` : value;
}

export default function MentorContactActions({ mentor }: { mentor: MentorProfile }) {
  const verified = mentor.contacts.filter((contact) => contact.verificationStatus === "VERIFIED");

  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <p className="eyebrow">Professional contact</p>
      {verified.length === 0 ? (
        <p className="mt-2 text-[13px] leading-6 text-ink-soft">
          No verified public contact method has been recorded yet. You can still send a mentorship
          request through the directory.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {verified.map((contact) => (
            <a
              key={contact.id}
              href={hrefFor(contact.contactType, contact.contactValue)}
              target={contact.contactType === "EMAIL" ? undefined : "_blank"}
              rel={contact.contactType === "EMAIL" ? undefined : "noopener noreferrer nofollow"}
              className="btn-outline w-full justify-between"
            >
              <span>{ACTION_LABELS[contact.contactType] || CONTACT_TYPE_LABELS[contact.contactType]}</span>
              <span aria-hidden className="text-ink-faint">
                ↗
              </span>
            </a>
          ))}
        </div>
      )}
      <p className="mt-3 text-[11px] leading-5 text-ink-faint">
        Contact details are copied from a public professional source and independently checked. The
        directory does not imply endorsement or that this person offers mentorship.
      </p>
    </div>
  );
}
