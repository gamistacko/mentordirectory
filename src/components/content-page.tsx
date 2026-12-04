import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function ContentPage({
  slug,
  eyebrow,
  intro,
}: {
  slug: string;
  eyebrow: string;
  intro?: string;
}) {
  const page = await prisma.page.findUnique({ where: { slug } });

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">{eyebrow}</p>
          <div className="mt-6 space-y-2 border-t border-line pt-4 text-[12.5px] text-ink-soft">
            <Link href="/about" className="block hover:text-ink">
              About
            </Link>
            <Link href="/how-it-works" className="block hover:text-ink">
              How it works
            </Link>
            <Link href="/contact" className="block hover:text-ink">
              Contact
            </Link>
            <Link href="/privacy" className="block hover:text-ink">
              Privacy policy
            </Link>
            <Link href="/terms" className="block hover:text-ink">
              Terms of service
            </Link>
          </div>
        </div>
        <article className="max-w-2xl">
          <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
            {page?.title || eyebrow}
          </h1>
          {intro ? <p className="mt-4 text-[15px] leading-7 text-ink-soft">{intro}</p> : null}
          <div className="mt-8 border-t border-line pt-6">
            {(page?.body || "").split(/\n{2,}/).map((paragraph, index) => (
              <p key={index} className="mb-4 text-[15px] leading-7 text-ink-soft">
                {paragraph}
              </p>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
