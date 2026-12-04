import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import MentorProfileForm from "@/components/mentor-profile-form";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Become a mentor",
  description:
    "List your experience in the Mentor Directory. Help people learn from what you know, build professional connections, and control your availability.",
  alternates: { canonical: "/join-as-mentor" },
};

const BENEFITS = [
  { title: "Help people learn", body: "Share the specific knowledge that took you years to accumulate." },
  { title: "Meaningful connections", body: "Meet people working on problems you already understand." },
  { title: "Share your knowledge", body: "Write down what you can help with, in your own words." },
  { title: "Receive real requests", body: "Every request explains what someone is working on, and why you." },
  { title: "Control your availability", body: "Publish, pause, or hide your profile whenever you need to." },
];

export default async function JoinAsMentorPage() {
  const user = await getCurrentUser();

  if (user) {
    const existing = await prisma.mentor.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (existing) redirect("/mentor-dashboard/profile");
  }

  return (
    <div className="mx-auto max-w-shell px-5 py-12 md:py-16">
      <div className="grid gap-10 border-b border-line pb-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="eyebrow">Join the directory</p>
          <h1 className="mt-3 font-serif text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.04] text-ink">
            Your experience could change someone&rsquo;s direction.
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-ink-soft">
            The directory is a record of people who have already done the work. Listing yourself takes
            about ten minutes, and you decide exactly what you are willing to help with.
          </p>
          {!user ? (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/signup?next=/join-as-mentor" className="btn-solid">
                Create an account
              </Link>
              <Link href="/signin?next=/join-as-mentor" className="btn-outline">
                Sign in
              </Link>
            </div>
          ) : null}
        </div>
        <div className="lg:col-span-5">
          <ul className="divide-y divide-line border-y border-line">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="py-3.5">
                <p className="text-[13.5px] text-ink">{benefit.title}</p>
                <p className="mt-0.5 text-[12.5px] leading-5 text-ink-soft">{benefit.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {user ? (
        <div className="mt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Your mentor profile</p>
              <h2 className="mt-2 font-serif text-[26px] text-ink">Seven short sections</h2>
            </div>
            <p className="text-[12px] text-ink-faint">Progress is saved on this device as you go.</p>
          </div>
          <MentorProfileForm mode="create" defaultName={user.name} />
        </div>
      ) : (
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {[
            {
              title: "What happens next",
              body: "Create an account, then complete the profile form. You can save a draft at any point.",
            },
            {
              title: "A person reviews it",
              body: "New profiles enter a review queue. A directory editor checks them before they appear.",
            },
            {
              title: "You stay in control",
              body: "You can hide your profile, mark yourself unavailable, or stop taking requests at any time.",
            },
          ].map((item, index) => (
            <div key={item.title} className="border-t border-line pt-4">
              <span className="font-mono text-[10px] text-ink-faint">0{index + 1}</span>
              <p className="mt-2 font-serif text-[18px] text-ink">{item.title}</p>
              <p className="mt-2 text-[13px] leading-6 text-ink-soft">{item.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
