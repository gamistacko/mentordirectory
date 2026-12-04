import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How the Mentor Directory works: discover potential mentors, explore their experience, and send a thoughtful mentorship request.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  {
    title: "Discover",
    body: "Search the directory by name, expertise, industry, company, or a phrase from a biography. Filter by field, years of experience, location, format, and whether a mentor is currently taking requests. Every result is a real profile, reviewed before it appears.",
  },
  {
    title: "Explore",
    body: "A profile shows professional experience, education, achievements, the topics someone is comfortable advising on, and how they prefer to be approached. Read it properly before you write — the best requests respond to something specific.",
  },
  {
    title: "Connect",
    body: "Send a mentorship request from the profile. Explain who you are, what you are working through, and why this person in particular. Requests appear in the mentor's dashboard, where they can accept or decline. You can follow the status from your own dashboard.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <p className="eyebrow">How it works</p>
      <h1 className="mt-3 max-w-3xl font-serif text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.04] text-ink">
        A directory, not a marketplace
      </h1>
      <p className="mt-5 max-w-2xl text-[15px] leading-7 text-ink-soft">
        The directory exists to help you find the right person to learn from. It does not sell
        courses, book appointments, or take a cut of anything. You find someone, you write to them,
        and the rest is a conversation between the two of you.
      </p>

      <div className="mt-12 grid gap-0 border-t border-line md:grid-cols-3">
        {STEPS.map((step, index) => (
          <div key={step.title} className="border-b border-line py-7 md:border-b-0 md:border-r md:pr-8 md:last:border-r-0 md:[&:not(:first-child)]:pl-8">
            <span className="font-mono text-[11px] text-ink-faint">0{index + 1}</span>
            <h2 className="mt-3 font-serif text-[26px] text-ink">{step.title}</h2>
            <p className="mt-3 text-[13.5px] leading-6 text-ink-soft">{step.body}</p>
          </div>
        ))}
      </div>

      <section className="mt-14 border border-line bg-surface p-7 md:p-10">
        <p className="eyebrow">Two kinds of profiles</p>
        <h2 className="mt-3 max-w-2xl font-serif text-[clamp(1.5rem,2.6vw,2rem)] leading-snug text-ink">
          Some people have offered to mentor. Others are simply worth approaching.
        </h2>
        <div className="mt-7 grid gap-6 md:grid-cols-2">
          <div className="border-t border-line pt-4">
            <p className="text-2xs uppercase tracking-[0.1em] text-accent">Open mentors</p>
            <p className="mt-2 text-[13.5px] leading-6 text-ink-soft">
              People who explicitly welcome mentorship requests. They have described what they can
              help with and how they prefer to be contacted, and they are usually quicker to reply.
            </p>
          </div>
          <div className="border-t border-line pt-4">
            <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">Potential mentors</p>
            <p className="mt-2 text-[13.5px] leading-6 text-ink-soft">
              Accomplished people whose experience makes them worth approaching, even though they have
              not formally offered to mentor anyone. A specific, well-written request is the whole
              point of this distinction.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-2">
        <div>
          <p className="eyebrow">Writing a request that gets a reply</p>
          <ul className="mt-4 space-y-3">
            {[
              "Say who you are in two sentences.",
              "Ask about one decision, not your whole career.",
              "Explain why this person specifically.",
              "Keep it short enough to read on a phone.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13.5px] leading-6 text-ink-soft">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">What the directory will not do</p>
          <ul className="mt-4 space-y-3">
            {[
              "Publish private contact details without consent.",
              "Guarantee a reply, an introduction, or a meeting.",
              "Publish a suggested profile without review.",
              "Sell your attention to the highest bidder.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13.5px] leading-6 text-ink-soft">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-faint" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-line pt-8">
        <Link href="/mentors" className="btn-solid">
          Explore Mentors
        </Link>
        <Link href="/join-as-mentor" className="btn-outline">
          Become a Mentor
        </Link>
      </div>
    </div>
  );
}
