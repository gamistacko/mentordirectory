import Link from "next/link";
import MentorRow from "@/components/mentor-row";
import { getCategoriesWithCounts, getFeaturedMentors } from "@/lib/mentors";
import { prisma } from "@/lib/db";
import { plural } from "@/lib/utils";

export const dynamic = "force-dynamic";

const POPULAR = ["Entrepreneurship", "Artificial Intelligence", "Product Management", "Finance", "Design"];

const STEPS = [
  {
    title: "Search",
    body: "Search hundreds of thousands of people by expertise, industry, company, or the problem you are working on. Filter down to the ones who are actually relevant.",
  },
  {
    title: "Read",
    body: "Every profile shows what they have built, where they worked, and what they can help with. Enough context to decide whether this is the right person to ask.",
  },
  {
    title: "Reach out",
    body: "Send a request that explains what you are working on and why them. Open mentors welcome it; potential mentors can be approached directly.",
  },
];

export default async function HomePage() {
  const [featured, categories, mentorCount, requestCount, announcement] = await Promise.all([
    getFeaturedMentors(12),
    getCategoriesWithCounts(),
    prisma.mentor.count({ where: { status: "PUBLISHED" } }),
    prisma.mentorshipRequest.count(),
    prisma.announcement.findFirst({ where: { active: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const openCount = await prisma.mentor.count({
    where: { status: "PUBLISHED", profileType: "OPEN", acceptingRequests: true },
  });

  return (
    <>
      {announcement ? (
        <div className="border-b border-line">
          <div className="mx-auto flex max-w-shell flex-wrap items-center gap-2.5 px-5 py-2.5 sm:px-6">
            <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-faint">
              Notice
            </span>
            <p className="text-[12.5px] leading-5 text-ink-soft">{announcement.message}</p>
          </div>
        </div>
      ) : null}

      {/* Hero */}
      <section className="mx-auto max-w-shell px-5 pb-12 pt-12 sm:px-6 md:pt-20">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:gap-16">
          <div>
            <p className="eyebrow">A directory of people worth learning from</p>
            <h1 className="mt-5 max-w-[14em] text-balance text-[clamp(2.4rem,5.4vw,4.2rem)] font-semibold leading-[0.99] tracking-[-0.04em] text-ink">
              Find someone who has already done what you want to do.
            </h1>
          </div>
          <div className="lg:pt-1">
            {mentorCount > 0 ? (
              <p className="text-[17px] leading-[1.65] text-ink-soft">
                <span className="text-ink">{mentorCount.toLocaleString()} profiles</span> across{" "}
                {categories.length} fields, from{" "}
                <span className="text-ink">{openCount.toLocaleString()} people</span> open to
                requests. Search by expertise, company, industry, or the thing you are trying to
                build.
              </p>
            ) : (
              <p className="text-[17px] leading-[1.65] text-ink-soft">
                A directory of real people, researched and reviewed — never invented placeholders.
                Add your profile, or suggest someone whose experience belongs here.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/mentors" className="btn-solid">
                Browse the directory
              </Link>
              <Link href="/join-as-mentor" className="btn-outline">
                Add your profile
              </Link>
            </div>
          </div>
        </div>

        <form action="/mentors" className="mt-10 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="hero-search" className="sr-only">
            Search mentors
          </label>
          <div className="relative flex-1">
            <svg
              viewBox="0 0 20 20"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden
            >
              <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Search by name, expertise, company, or industry"
              className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink/40"
            />
          </div>
          <button type="submit" className="btn-solid h-11 px-6">
            Search
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-ink-faint">
          <span className="uppercase tracking-[0.12em]">Popular</span>
          {POPULAR.map((term) => (
            <Link
              key={term}
              href={`/mentors?q=${encodeURIComponent(term)}`}
              className="inline-flex h-7 items-center rounded-full border border-line px-3 text-[12px] text-ink-soft transition-colors hover:border-ink/20 hover:text-ink"
            >
              {term}
            </Link>
          ))}
        </div>
      </section>

      {/* Ranked directory */}
      <section className="mx-auto max-w-shell px-5 pt-6 sm:px-6">
        {featured.length === 0 ? (
          <div className="rounded-2xl border border-line bg-accent-wash px-6 py-14 text-center">
            <p className="text-xl font-semibold text-ink">The directory is being assembled.</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-soft">
              Every profile is a real person, researched from public sources and reviewed before
              publication. No invented placeholders.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Link href="/join-as-mentor" className="btn-solid">
                Add your profile
              </Link>
              <Link href="/suggest-mentor" className="btn-outline">
                Suggest a mentor
              </Link>
            </div>
          </div>
        ) : (
        <>
        <div className="flex flex-col gap-3 border-b border-line pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 gap-1" role="tablist" aria-label="Browse mentors">
            <span className="inline-flex h-9 items-center rounded-full bg-accent-wash px-4 text-sm font-medium text-ink">
              Trending
            </span>
            <Link
              href="/mentors?sort=recent"
              className="inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              New
            </Link>
            <Link
              href="/mentors?sort=experienced"
              className="inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              Most experienced
            </Link>
          </div>
          <p className="text-xs text-ink-faint">Ranked by experience and activity</p>
        </div>

        <div className="mt-2 grid gap-x-12 lg:grid-cols-2">
          {featured.map((mentor, index) => (
            <MentorRow key={mentor.id} mentor={mentor} rank={index + 1} />
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <Link href="/mentors" className="btn-outline">
            View all {mentorCount.toLocaleString()} mentors
          </Link>
        </div>
        </>
        )}
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-shell px-5 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Browse by field</p>
            <h2 className="mt-3 text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-ink">
              {categories.length} fields. One directory.
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-medium text-ink-soft transition-colors hover:bg-accent-wash hover:text-ink"
          >
            All categories →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors hover:border-ink/20 hover:bg-accent-wash"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{category.name}</p>
                <p className="mt-0.5 truncate text-xs text-ink-soft">{category.description}</p>
              </div>
              {category._count.mentors > 0 ? (
                <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                  {category._count.mentors.toLocaleString()}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-shell px-5 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 max-w-xl text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-ink">
              Discovery first. Then one thoughtful message.
            </h2>
          </div>
          <Link
            href="/how-it-works"
            className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-medium text-ink-soft transition-colors hover:bg-accent-wash hover:text-ink"
          >
            Read more →
          </Link>
        </div>

        <div className="mt-8 grid gap-8 border-t border-line pt-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <div key={step.title}>
              <span className="text-[11px] font-medium tabular-nums text-ink-faint">0{index + 1}</span>
              <h3 className="mt-3 text-[19px] font-semibold text-ink">{step.title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-6 text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Become a mentor */}
      <section className="mx-auto max-w-shell px-5 pt-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-accent-wash p-7 sm:flex-row sm:items-center md:p-10">
          <div>
            <p className="eyebrow">For experienced professionals</p>
            <h2 className="mt-3 max-w-lg text-[clamp(1.5rem,2.6vw,2rem)] leading-tight text-ink">
              Your experience could change someone&rsquo;s direction.
            </h2>
            <p className="mt-2 max-w-lg text-[13.5px] leading-6 text-ink-soft">
              Listing yourself takes ten minutes. You decide what you are willing to help with, how
              you prefer to be contacted, and whether you are taking requests at all.
            </p>
          </div>
          <Link href="/join-as-mentor" className="btn-solid shrink-0">
            Add your profile
          </Link>
        </div>
      </section>

      {/* Suggest */}
      <section className="mx-auto max-w-shell px-5 pt-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-line pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-ink">Know someone who should be here?</p>
            <p className="mt-1 text-[13px] leading-5 text-ink-soft">
              Suggest a mentor and we will review the profile before it appears.
            </p>
          </div>
          <Link href="/suggest-mentor" className="btn-outline shrink-0">
            Suggest a mentor
          </Link>
        </div>
        <p className="mt-8 text-center text-[11px] uppercase tracking-[0.12em] text-ink-faint">
          {requestCount > 0
            ? `${plural(requestCount, "mentorship request")} sent through the directory so far`
            : "No requests sent yet — be the first"}
        </p>
      </section>
    </>
  );
}
