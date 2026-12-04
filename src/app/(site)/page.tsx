import Link from "next/link";
import MentorCard from "@/components/mentor-card";
import { getCategoriesWithCounts, getFeaturedMentors } from "@/lib/mentors";
import { prisma } from "@/lib/db";
import { plural } from "@/lib/utils";

export const dynamic = "force-dynamic";

const POPULAR = ["Entrepreneurship", "Artificial Intelligence", "Product Management", "Finance", "Design"];

const STEPS = [
  {
    title: "Discover",
    body: "Search thousands of potential mentors by expertise, industry, or experience. Browse by field, or follow a thread from one profile to the next.",
  },
  {
    title: "Explore",
    body: "Learn about their background, achievements, and areas of knowledge. Every profile lists what they can help with, and how they prefer to be approached.",
  },
  {
    title: "Connect",
    body: "Reach out with a thoughtful mentorship request. Explain what you are working on and why this person, specifically, is the right one to ask.",
  },
];

export default async function HomePage() {
  const [featured, categories, mentorCount, requestCount, announcement] = await Promise.all([
    getFeaturedMentors(6),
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
        <div className="border-b border-line bg-[#F3EFE3]">
          <div className="mx-auto flex max-w-shell items-baseline gap-3 px-5 py-2.5">
            <span className="eyebrow shrink-0">Notice</span>
            <p className="text-[12px] leading-5 text-ink-soft">{announcement.message}</p>
          </div>
        </div>
      ) : null}

      {/* Hero */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-shell px-5 pb-14 pt-14 md:pb-16 md:pt-24">
          <p className="eyebrow">A directory of people worth learning from</p>

          <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <h1 className="font-serif text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.03] tracking-[-0.032em] text-ink lg:col-span-7">
              Find someone who&rsquo;s already been where you want to go.
            </h1>
            <div className="lg:col-span-5 lg:pt-3">
              <div className="mb-6 h-px w-12 bg-ink/30" />
              <p className="text-[15px] leading-7 text-ink-soft">
                Discover experienced professionals, entrepreneurs, founders, creators, and industry
                experts who could help you navigate your next chapter.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/mentors" className="btn-solid">
                  Explore Mentors
                </Link>
                <Link href="/join-as-mentor" className="btn-outline">
                  Become a Mentor
                </Link>
              </div>
            </div>
          </div>

          <form action="/mentors" className="mt-12 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="hero-search" className="sr-only">
              Search mentors
            </label>
            <div className="relative flex-1">
              <svg
                viewBox="0 0 20 20"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                aria-hidden
              >
                <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search by name, expertise, industry, or experience..."
                className="h-[52px] w-full rounded-[3px] border border-line bg-surface pl-11 pr-4 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-faint/80 focus:border-ink/40"
              />
            </div>
            <button type="submit" className="btn-accent h-[52px] px-8">
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-2xs uppercase tracking-[0.1em] text-ink-faint">
            <span>
              {plural(mentorCount, "profile")} · {openCount} open to requests · {categories.length} fields
            </span>
            <span className="hidden h-3 w-px bg-line sm:block" />
            <span className="flex flex-wrap items-center gap-2 normal-case tracking-normal">
              <span className="uppercase tracking-[0.1em]">Popular</span>
              {POPULAR.map((term) => (
                <Link
                  key={term}
                  href={`/mentors?q=${encodeURIComponent(term)}`}
                  className="text-[12px] text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40"
                >
                  {term}
                </Link>
              ))}
            </span>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-shell px-5 pt-16 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">01 — Selected profiles</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,3vw,2.4rem)] leading-tight text-ink">
              A few people worth knowing
            </h2>
          </div>
          <Link
            href="/mentors"
            className="group inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[13px] text-ink transition-colors hover:border-ink"
          >
            View all mentors
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-shell px-5 pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">02 — Browse by field</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,3vw,2.4rem)] leading-tight text-ink">
              Fifteen fields, one directory
            </h2>
          </div>
          <Link
            href="/categories"
            className="group inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[13px] text-ink transition-colors hover:border-ink"
          >
            All categories
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 overflow-hidden border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="group flex items-start justify-between gap-4 border-b border-r border-line bg-surface/60 p-5 transition-colors hover:bg-surface"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-[17px] leading-snug text-ink transition-colors group-hover:text-accent">
                    {category.name}
                  </h3>
                </div>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-5 text-ink-soft">
                  {category.description}
                </p>
              </div>
              <span className="shrink-0 rounded-[2px] border border-line px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                {category._count.mentors}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-20 bg-ink text-paper">
        <div className="mx-auto max-w-shell px-5 py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-paper/10 pb-8">
            <div>
              <p className="eyebrow text-paper/40">03 — How it works</p>
              <h2 className="mt-3 max-w-xl font-serif text-[clamp(1.7rem,3vw,2.4rem)] leading-tight text-paper">
                Three steps, and then it is a conversation.
              </h2>
            </div>
            <Link
              href="/how-it-works"
              className="group inline-flex items-center gap-2 border-b border-paper/25 pb-1 text-[13px] text-paper/80 transition-colors hover:border-paper hover:text-paper"
            >
              Read more
              <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <div key={step.title} className="border-t border-paper/15 pt-5">
                <span className="font-mono text-[11px] text-paper/35">0{index + 1}</span>
                <h3 className="mt-3 font-serif text-[22px] text-paper">{step.title}</h3>
                <p className="mt-3 text-[13.5px] leading-6 text-paper/55">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a mentor */}
      <section className="mx-auto max-w-shell px-5 pt-20">
        <div className="grid gap-10 border-t border-line pt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">04 — For experienced professionals</p>
            <h2 className="mt-3 font-serif text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.1] text-ink">
              Your experience could change someone&rsquo;s direction.
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-ink-soft">
              Listing yourself takes about ten minutes. You decide what you are willing to help with,
              how you prefer to be contacted, and whether you are taking requests at all.
            </p>
            <Link href="/join-as-mentor" className="btn-solid mt-7">
              Create Your Mentor Profile
            </Link>
          </div>
          <div className="lg:col-span-5">
            <ul className="divide-y divide-line border-y border-line">
              {[
                "Help people learn from your experience",
                "Build meaningful professional connections",
                "Share your knowledge, on your terms",
                "Receive requests that explain themselves",
                "Control your availability, and pause anytime",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 py-3.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span className="text-[13.5px] leading-6 text-ink-soft">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto max-w-shell px-5 pt-20">
        <div className="flex flex-col items-start justify-between gap-6 border border-line bg-surface p-8 sm:flex-row sm:items-center md:p-10">
          <div>
            <p className="eyebrow">Know someone who should be here?</p>
            <h2 className="mt-2 font-serif text-[clamp(1.4rem,2.4vw,1.9rem)] leading-snug text-ink">
              Suggest a mentor for the directory.
            </h2>
            <p className="mt-2 text-[13.5px] leading-6 text-ink-soft">
              Every suggestion is read by a person before anything is published.
            </p>
          </div>
          <Link href="/suggest-mentor" className="btn-outline shrink-0">
            Suggest a Mentor
          </Link>
        </div>
        <p className="mt-6 text-center text-2xs uppercase tracking-[0.1em] text-ink-faint">
          {requestCount > 0
            ? `${plural(requestCount, "mentorship request")} sent through the directory so far`
            : "No requests sent yet — be the first"}
        </p>
      </section>
    </>
  );
}
