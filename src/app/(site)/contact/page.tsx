import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach the team behind the Mentor Directory.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const page = await prisma.page.findUnique({ where: { slug: "about" } });

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
            Write to a person
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-ink-soft">
            Questions about the directory, a profile that needs correcting, or a suggestion for
            someone who should be included — all of it reaches the same small team.
          </p>
          <div className="mt-8 space-y-5 border-t border-line pt-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">General</p>
              <a
                href="mailto:hello@mentordirectory.dev"
                className="mt-1 inline-block font-serif text-[19px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink/40"
              >
                hello@mentordirectory.dev
              </a>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Profile corrections</p>
              <p className="mt-1 text-[13.5px] leading-6 text-ink-soft">
                Use the report link on any profile, or email the address above with the profile URL.
              </p>
            </div>
          </div>
        </div>

        <div className="border border-line bg-surface p-7">
          <p className="eyebrow">Faster routes</p>
          <ul className="mt-5 divide-y divide-line">
            {[
              { href: "/suggest-mentor", title: "Suggest a mentor", body: "Propose someone whose experience belongs in the directory." },
              { href: "/join-as-mentor", title: "Become a mentor", body: "Create a profile and choose what you are willing to help with." },
              { href: "/mentors", title: "Browse the directory", body: "Search by field, experience, location, or availability." },
              { href: "/how-it-works", title: "How it works", body: "What the directory does, and what it deliberately does not." },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex items-start justify-between gap-4 py-4">
                  <span>
                    <span className="block text-[14px] text-ink transition-colors group-hover:text-accent">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] leading-5 text-ink-soft">{item.body}</span>
                  </span>
                  <span aria-hidden className="mt-1 text-ink-faint transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {page ? (
        <p className="mt-16 max-w-2xl border-t border-line pt-6 text-[12px] leading-5 text-ink-faint">
          Mentor Directory is a discovery directory. It does not sell courses, book appointments, or
          broker paid coaching arrangements.
        </p>
      ) : null}
    </div>
  );
}
