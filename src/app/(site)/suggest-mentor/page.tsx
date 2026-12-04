import type { Metadata } from "next";
import Link from "next/link";
import SuggestMentorForm from "@/components/suggest-mentor-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Suggest a mentor",
  description:
    "Know someone whose experience belongs in the Mentor Directory? Suggest them for review. Suggestions are read by a person before anything is published.",
  alternates: { canonical: "/suggest-mentor" },
};

export default async function SuggestMentorPage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div>
          <p className="eyebrow">Suggest a mentor</p>
          <h1 className="mt-3 font-serif text-[clamp(2.1rem,4.2vw,3.2rem)] leading-[1.04] text-ink">
            Someone you have learned from, who deserves to be found.
          </h1>
          <p className="mt-5 text-[15px] leading-7 text-ink-soft">
            The best directories grow through people who already know who is worth listening to. If you
            have worked with, learned from, or simply admire someone whose experience belongs here, tell
            us about them.
          </p>

          <div className="mt-8 space-y-5 border-t border-line pt-6">
            {[
              {
                title: "A person reads every suggestion",
                body: "Nothing is published automatically, and nothing is inferred about the person you suggest.",
              },
              {
                title: "Consent comes first",
                body: "If the suggestion is a fit, we contact the person and ask whether they would like a profile.",
              },
              {
                title: "No account needed for them",
                body: "The person you suggest does not need to be a member, or even aware, at this stage.",
              },
            ].map((item) => (
              <div key={item.title}>
                <p className="text-[13.5px] text-ink">{item.title}</p>
                <p className="mt-1 text-[12.5px] leading-6 text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>

          {!user ? (
            <p className="mt-8 border-t border-line pt-5 text-[12.5px] leading-6 text-ink-soft">
              You will need an account to submit a suggestion — it keeps the queue accountable.{" "}
              <Link href="/signin?next=/suggest-mentor" className="text-ink underline decoration-line underline-offset-4">
                Sign in
              </Link>{" "}
              or{" "}
              <Link href="/signup?next=/suggest-mentor" className="text-ink underline decoration-line underline-offset-4">
                create one
              </Link>
              .
            </p>
          ) : null}
        </div>

        <div className="rounded-[3px] border border-line bg-surface p-6 md:p-7">
          <SuggestMentorForm signedIn={Boolean(user)} />
        </div>
      </div>
    </div>
  );
}
