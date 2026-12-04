import type { Metadata } from "next";
import Link from "next/link";
import { getCategoriesWithCounts } from "@/lib/mentors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse the mentor directory by field — entrepreneurship, software, artificial intelligence, marketing, finance, design, leadership, and more.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <p className="eyebrow">Browse</p>
      <h1 className="mt-3 max-w-2xl font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
        Fifteen fields, and the people who know them
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-7 text-ink-soft">
        Every mentor is listed under the fields their experience actually touches. Start with the one
        closest to the question you are trying to answer.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="group flex flex-col rounded-[3px] border border-line bg-surface p-6 transition-colors hover:border-ink/25"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-ink-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-serif text-[15px] text-ink-faint/70" aria-hidden>
                {category.icon}
              </span>
            </div>
            <h2 className="mt-6 font-serif text-[22px] leading-tight text-ink transition-colors group-hover:text-accent">
              {category.name}
            </h2>
            <p className="mt-2 flex-1 text-[13px] leading-6 text-ink-soft">{category.description}</p>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-3">
              <span className="text-2xs uppercase tracking-[0.08em] text-ink-faint">
                {category._count.mentors} {category._count.mentors === 1 ? "mentor" : "mentors"}
              </span>
              <span className="text-[12px] text-ink transition-transform group-hover:translate-x-0.5" aria-hidden>
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
