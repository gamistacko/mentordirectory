import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Avatar from "@/components/avatar";
import { AvailabilityLine, Badge, VerifiedMark } from "@/components/badge";
import MentorActions from "@/components/mentor-actions";
import MentorContactActions from "@/components/mentor-contact-actions";
import MentorProfileBody from "@/components/mentor-profile-body";
import MentorProfileSidebar from "@/components/mentor-profile-sidebar";
import { getPublishedMentor } from "@/lib/mentors";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PROFILE_TYPE_LABELS } from "@/lib/constants";
import { truncate, yearsLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

const loadMentor = cache((slug: string) => getPublishedMentor(slug));

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const mentor = await loadMentor(params.slug);
  if (!mentor) return { title: "Mentor not found", robots: { index: false, follow: false } };

  const description = truncate(mentor.bio.replace(/\s+/g, " ").trim(), 155);
  return {
    title: `${mentor.name} — ${mentor.headline}`,
    description,
    alternates: { canonical: `/mentor/${mentor.slug}` },
    openGraph: {
      type: "profile",
      title: `${mentor.name} — ${mentor.headline}`,
      description,
      url: `/mentor/${mentor.slug}`,
      siteName: "Mentor Directory",
    },
    twitter: { card: "summary", title: `${mentor.name} — ${mentor.headline}`, description },
  };
}

export default async function MentorPage({ params }: { params: { slug: string } }) {
  const mentor = await loadMentor(params.slug);
  if (!mentor) notFound();

  const user = await getCurrentUser();
  const saved = user
    ? Boolean(
        await prisma.savedMentor.findUnique({
          where: { userId_mentorId: { userId: user.id, mentorId: mentor.id } },
          select: { id: true },
        }),
      )
    : false;

  await prisma.mentor.update({ where: { id: mentor.id }, data: { views: { increment: 1 } } }).catch(() => {});

  const category = mentor.categories[0];
  const siteUrl = process.env.SITE_URL || "https://bravoinsights.bravoserv.com.br";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: mentor.name,
    jobTitle: mentor.headline,
    description: truncate(mentor.bio.replace(/\s+/g, " ").trim(), 300),
    url: `${siteUrl}/mentor/${mentor.slug}`,
    worksFor: mentor.company ? { "@type": "Organization", name: mentor.company } : undefined,
    address: mentor.location ? { "@type": "PostalAddress", addressLocality: mentor.location } : undefined,
    knowsAbout: mentor.expertise,
    sameAs: Object.values((mentor.links || {}) as Record<string, string>).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-line bg-surface/50">
        <div className="mx-auto max-w-shell px-5 py-8 md:py-10">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-ink-faint">
            <Link href="/mentors" className="hover:text-ink">
              Directory
            </Link>
            {category ? (
              <>
                <span aria-hidden>/</span>
                <Link href={`/category/${category.slug}`} className="hover:text-ink">
                  {category.name}
                </Link>
              </>
            ) : null}
            <span aria-hidden>/</span>
            <span className="text-ink-soft">{mentor.name}</span>
          </nav>

          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_318px] lg:gap-12">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <Avatar name={mentor.name} src={mentor.photoUrl} size={116} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h1 className="font-serif text-[clamp(2rem,4.2vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-ink">
                    {mentor.name}
                  </h1>
                  {mentor.verification === "VERIFIED" ? <VerifiedMark /> : null}
                </div>
                <p className="mt-2 text-[15px] leading-6 text-ink-soft">{mentor.headline}</p>
                <p className="mt-1.5 text-2xs uppercase tracking-[0.1em] text-ink-faint">
                  {[mentor.company, mentor.location].filter(Boolean).join(" · ")}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {mentor.expertise.map((tag) => (
                    <Link
                      key={tag}
                      href={`/mentors?expertise=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-line bg-surface px-2 py-0.5 text-2xs uppercase tracking-[0.06em] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Badge tone={mentor.profileType === "POTENTIAL" ? "gold" : "accent"}>
                    {PROFILE_TYPE_LABELS[mentor.profileType]}
                  </Badge>
                  <AvailabilityLine
                    availability={mentor.availability}
                    acceptingRequests={mentor.acceptingRequests}
                    profileType={mentor.profileType}
                    variant="availability"
                  />
                  <span className="text-2xs uppercase tracking-[0.08em] text-ink-faint">
                    {yearsLabel(mentor.yearsExperience)} experience
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <MentorContactActions mentor={mentor} />
              <MentorActions mentor={mentor} signedIn={Boolean(user)} initialSaved={saved} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-shell px-5 py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_318px] lg:gap-12">
          <div className="min-w-0">
            <MentorProfileBody mentor={mentor} />
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <MentorProfileSidebar mentor={mentor} signedIn={Boolean(user)} />
          </aside>
        </div>
      </div>
    </>
  );
}
