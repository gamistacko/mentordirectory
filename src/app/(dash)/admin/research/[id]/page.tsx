import Link from "next/link";
import ResearchEditor from "@/components/research-editor";
import { prisma } from "@/lib/db";
import { VERIFICATION_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ResearchRecordPage({ params }: { params: { id: string } }) {
  const mentor = await prisma.mentor.findUnique({
    where: { id: params.id },
    include: {
      sources: { orderBy: { checkedAt: "desc" } },
      contacts: { orderBy: { lastCheckedAt: "desc" } },
    },
  });

  if (!mentor) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6">
        <p className="text-[13px] text-ink-soft">That research record no longer exists.</p>
        <Link href="/admin/research" className="btn-outline mt-4 inline-flex">
          Back to the research queue
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/research" className="text-[11px] uppercase tracking-[0.08em] text-ink-faint hover:text-ink">
            ← Research queue
          </Link>
          <h1 className="mt-2 text-[clamp(1.7rem,3vw,2.1rem)] leading-tight text-ink">{mentor.name}</h1>
          <p className="mt-1 text-[13px] text-ink-soft">
            {[mentor.headline, mentor.company, mentor.country].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] text-ink-faint">
          <span className="rounded-full border border-line bg-surface px-2.5 py-1">
            {mentor.researchStatus.replace(/_/g, " ").toLowerCase()}
          </span>
          <span className="rounded-full border border-line bg-surface px-2.5 py-1">
            {VERIFICATION_LABELS[mentor.verification]}
          </span>
          <span className="rounded-full border border-line bg-surface px-2.5 py-1">
            {mentor.status.toLowerCase()}
          </span>
        </div>
      </div>

      <section className="mt-6 rounded-xl border border-line bg-surface p-5">
        <ResearchEditor
          record={{
            id: mentor.id,
            name: mentor.name,
            headline: mentor.headline,
            company: mentor.company,
            country: mentor.country,
            location: mentor.location,
            bio: mentor.bio,
            professionalEmail: mentor.professionalEmail,
            linkedinUrl: mentor.linkedinUrl,
            websiteUrl: mentor.websiteUrl,
            xUrl: mentor.xUrl,
            githubUrl: mentor.githubUrl,
            contactFormUrl: mentor.contactFormUrl,
            contactSourceUrl: mentor.contacts[0]?.sourceUrl || null,
            researchNotes: mentor.researchNotes,
            verification: mentor.verification,
            mentorshipStatus:
              mentor.availability === "UNAVAILABLE"
                ? "UNAVAILABLE"
                : mentor.profileType === "OPEN" && mentor.acceptingRequests
                  ? "OPEN_TO_MENTORSHIP"
                  : "POTENTIAL",
          }}
        />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="font-serif text-[17px] text-ink">Sources</h2>
          <p className="mt-1 text-[11px] text-ink-faint">
            Each source carries a checked date. A verified record needs two independent sources.
          </p>
          {mentor.sources.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink-soft">
              No sources recorded. This record cannot be verified.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {mentor.sources.map((source) => (
                <li key={source.id} className="border-b border-line pb-3 last:border-0 last:pb-0">
                  <a
                    href={source.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="break-all text-[12px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink"
                  >
                    {source.sourceUrl}
                  </a>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                    {source.sourceType.replace(/_/g, " ").toLowerCase()} · checked {formatDate(source.checkedAt)}
                  </p>
                  {source.informationSupported ? (
                    <p className="mt-1 text-[11px] leading-5 text-ink-soft">{source.informationSupported}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="font-serif text-[17px] text-ink">Contact methods</h2>
          <p className="mt-1 text-[11px] text-ink-faint">
            Each contact must point at the source it was copied from. Guessed addresses are never
            accepted.
          </p>
          {mentor.contacts.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink-soft">No contact methods recorded.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {mentor.contacts.map((contact) => (
                <li key={contact.id} className="border-b border-line pb-3 last:border-0 last:pb-0">
                  <p className="text-[12px] text-ink">{contact.contactType}</p>
                  <p className="break-all text-[12px] text-ink-soft">{contact.contactValue}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                    {VERIFICATION_LABELS[contact.verificationStatus]} · checked{" "}
                    {formatDate(contact.lastCheckedAt)}
                  </p>
                  {contact.sourceUrl ? (
                    <a
                      href={contact.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-1 block text-[10px] text-ink-faint underline decoration-line underline-offset-2"
                    >
                      source
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
