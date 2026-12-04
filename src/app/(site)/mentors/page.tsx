import type { Metadata } from "next";
import Link from "next/link";
import MentorCard from "@/components/mentor-card";
import { MentorFilters, MobileFilters } from "@/components/mentor-filters";
import SortSelect from "@/components/sort-select";
import Pagination from "@/components/pagination";
import { searchMentors, type MentorSearchParams } from "@/lib/mentors";
import { plural } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Discover Mentors",
  description:
    "Search and filter a directory of experienced professionals, founders, and industry experts by expertise, industry, location, and mentorship availability.",
  alternates: { canonical: "/mentors" },
  openGraph: {
    title: "Discover Mentors · Mentor Directory",
    description: "Search a directory of people whose experience could change your direction.",
    url: "/mentors",
  },
};

export default async function MentorsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const params = Object.fromEntries(
    Object.entries(searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  ) as MentorSearchParams;

  const { items, total, page, pageCount, facets } = await searchMentors(params);

  const makeHref = (target: number) => {
    const usp = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value && key !== "page") usp.set(key, String(value));
    });
    if (target > 1) usp.set("page", String(target));
    const qs = usp.toString();
    return qs ? `/mentors?${qs}` : "/mentors";
  };

  const hiddenParams = Object.entries(params).filter(
    ([key, value]) => value && key !== "q" && key !== "page",
  );
  const hasFilters = Object.entries(params).some(
    ([key, value]) => value && !["sort", "page"].includes(key),
  );

  return (
    <div className="mx-auto max-w-shell px-5 py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-7">
        <div>
          <p className="eyebrow">The directory</p>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
            Discover mentors
          </h1>
          <p className="mt-3 max-w-xl text-[14px] leading-6 text-ink-soft">
            Browse professionals who have already done the work you are setting out to do. Filter by
            field, experience, and whether they are currently taking requests.
          </p>
        </div>
        <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">
          {plural(total, "profile")} in the directory
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[248px_1fr] lg:gap-10">
        <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
          <MentorFilters facets={facets} />
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <form action="/mentors" className="relative flex-1 sm:max-w-sm">
              {hiddenParams.map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={String(value)} />
              ))}
              <svg
                viewBox="0 0 20 20"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
                aria-hidden
              >
                <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                name="q"
                defaultValue={params.q || ""}
                placeholder="Search name, expertise, industry..."
                aria-label="Search mentors"
                className="h-10 w-full rounded-[3px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-faint/80 focus:border-ink/40"
              />
            </form>
            <div className="flex items-center gap-3">
              <MobileFilters facets={facets} />
              <SortSelect />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mt-10 rounded-[3px] border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
              <p className="font-serif text-2xl text-ink">No mentors match those filters</p>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-6 text-ink-soft">
                Try removing a filter or two, or search for a broader term. The directory is still
                growing — you can also suggest someone who should be here.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {hasFilters ? (
                  <Link href="/mentors" className="btn-outline">
                    Clear all filters
                  </Link>
                ) : null}
                <Link href="/suggest-mentor" className="btn-quiet underline decoration-line underline-offset-4">
                  Suggest a mentor
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {items.map((mentor) => (
                  <MentorCard key={mentor.id} mentor={mentor} />
                ))}
              </div>
              <Pagination page={page} pageCount={pageCount} makeHref={makeHref} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
