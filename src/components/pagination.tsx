import Link from "next/link";

export default function Pagination({
  page,
  pageCount,
  makeHref,
}: {
  page: number;
  pageCount: number;
  makeHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (value) => value === 1 || value === pageCount || Math.abs(value - page) <= 1,
  );

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-between border-t border-line pt-5">
      {page > 1 ? (
        <Link href={makeHref(page - 1)} className="text-[13px] text-ink-soft hover:text-ink">
          ← Previous
        </Link>
      ) : (
        <span className="text-[13px] text-ink-faint/60">← Previous</span>
      )}

      <div className="flex items-center gap-1">
        {pages.map((value, index) => {
          const previous = pages[index - 1];
          return (
            <span key={value} className="flex items-center gap-1">
              {previous && value - previous > 1 ? (
                <span className="px-1 text-[12px] text-ink-faint">…</span>
              ) : null}
              <Link
                href={makeHref(value)}
                aria-current={value === page ? "page" : undefined}
                className={
                  value === page
                    ? "grid h-8 min-w-8 place-items-center rounded-[2px] bg-ink px-2 font-mono text-[12px] text-paper"
                    : "grid h-8 min-w-8 place-items-center rounded-[2px] px-2 font-mono text-[12px] text-ink-soft hover:bg-surface"
                }
              >
                {value}
              </Link>
            </span>
          );
        })}
      </div>

      {page < pageCount ? (
        <Link href={makeHref(page + 1)} className="text-[13px] text-ink-soft hover:text-ink">
          Next →
        </Link>
      ) : (
        <span className="text-[13px] text-ink-faint/60">Next →</span>
      )}
    </nav>
  );
}
