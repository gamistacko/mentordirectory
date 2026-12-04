import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MentorCard from "@/components/mentor-card";
import { prisma } from "@/lib/db";
import { MENTOR_CARD_SELECT } from "@/lib/mentors";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await prisma.category.findUnique({ where: { slug: params.slug } });
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };
  return {
    title: `${category.name} mentors`,
    description: category.description,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: {
      title: `${category.name} mentors · Mentor Directory`,
      description: category.description,
      url: `/category/${category.slug}`,
    },
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await prisma.category.findUnique({ where: { slug: params.slug } });
  if (!category || !category.active) notFound();

  const [mentors, total, others] = await Promise.all([
    prisma.mentor.findMany({
      where: { status: "PUBLISHED", categories: { some: { id: category.id } } },
      select: MENTOR_CARD_SELECT,
      orderBy: [{ verification: "desc" }, { yearsExperience: "desc" }],
      take: 12,
    }),
    prisma.mentor.count({ where: { status: "PUBLISHED", categories: { some: { id: category.id } } } }),
    prisma.category.findMany({
      where: { active: true, id: { not: category.id } },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
  ]);

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-ink-faint">
        <Link href="/categories" className="hover:text-ink">
          Categories
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink-soft">{category.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 border-b border-line pb-8 lg:grid-cols-[1fr_320px] lg:items-end">
        <div>
          <p className="eyebrow">Field</p>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
            {category.name}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-ink-soft">{category.description}</p>
        </div>
        <div className="flex flex-col gap-3 text-[12px] text-ink-faint lg:items-end">
          <span className="text-2xs uppercase tracking-[0.1em]">
            {total} {total === 1 ? "mentor" : "mentors"} in this field
          </span>
          <Link
            href={`/mentors?category=${category.slug}`}
            className="inline-flex items-center gap-2 border-b border-ink/20 pb-1 text-[13px] text-ink transition-colors hover:border-ink"
          >
            Open in the directory
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      {mentors.length === 0 ? (
        <div className="mt-10 rounded-[3px] border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <p className="font-serif text-2xl text-ink">No profiles in this field yet</p>
          <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-6 text-ink-soft">
            Know someone whose experience belongs here? Suggest them and we will review the profile by
            hand.
          </p>
          <Link href="/suggest-mentor" className="btn-outline mt-6">
            Suggest a mentor
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>
      )}

      <div className="mt-14 border-t border-line pt-6">
        <p className="eyebrow">Other fields</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {others.map((item) => (
            <Link
              key={item.id}
              href={`/category/${item.slug}`}
              className="rounded-[2px] border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
