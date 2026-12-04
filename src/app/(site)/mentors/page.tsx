import type { Metadata } from "next";
import Link from "next/link";
import MentorRow from "@/components/mentor-row";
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

  const { items, total, page, pageSize, pageCount, facets } = await searchMentors(params);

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
    <div className="mx-auto max-w-shell px-5 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">The directory</p>
          <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">
            Discover mentors
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-ink-soft">
            Browse professionals who have already done the work you are setting out to do. Filter by
            field, experience, and whether they are currently taking requests.
          </p>
        </div>
        <p className="text-xs text-ink-faint">{plural(total, "profile")} in the directory</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[232px_1fr] lg:gap-12">
        <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
          <MentorFilters facets={facets} />
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 border-b border-line pb-3 sm:flex-row sm:items-center sm:justify-between">
            <SortSelect />
            <div className="flex items-center gap-2">
              <form action="/mentors" className="relative w-full sm:w-[280px]">
                {hiddenParams.map(([key, value]) => (
                  <input key={key} type="hidden" name={key} value={String(value)} />
                ))}
                <svg
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
                  aria-hidden
                >
                  <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <input
                  name="q"
                  defaultValue={params.q || ""}
                  placeholder="Search mentors"
                  aria-label="Search mentors"
                  className="h-9 w-full rounded-full border border-line bg-surface pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink/40"
                />
              </form>
              <MobileFilters facets={facets} />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-line px-6 py-16 text-center">
              <p className="text-xl font-semibold text-ink">
                {total === 0 && !hasFilters ? "The directory is being assembled" : "No mentors match those filters"}
              </p>
              <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-6 text-ink-soft">
                {total === 0 && !hasFilters
                  ? "Profiles are added from real, reviewed sources — never invented placeholders. Add your own profile, or suggest someone whose experience belongs here."
                  : "Try removing a filter or two, or search for a broader term. The directory is still growing — you can also suggest someone who should be here."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {hasFilters ? (
                  <Link href="/mentors" className="btn-outline">
                    Clear all filters
                  </Link>
                ) : (
                  <Link href="/join-as-mentor" className="btn-solid">
                    Add your profile
                  </Link>
                )}
                <Link href="/suggest-mentor" className={hasFilters ? "btn-solid" : "btn-outline"}>
                  Suggest a mentor
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-2 grid gap-x-12 lg:grid-cols-2">
                {items.map((mentor, index) => (
                  <MentorRow
                    key={mentor.id}
                    mentor={mentor}
                    rank={(page - 1) * pageSize + index + 1}
                  />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-ink-faint">
                <span>
                  Page {page.toLocaleString()} of {pageCount.toLocaleString()}
                </span>
                <span>Showing {items.length.toLocaleString()} of {total.toLocaleString()}</span>
              </div>
              <Pagination page={page} pageCount={pageCount} makeHref={makeHref} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
