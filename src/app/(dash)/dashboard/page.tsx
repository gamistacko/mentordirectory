import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import MentorCard from "@/components/mentor-card";
import RequestList from "@/components/request-list";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MENTOR_CARD_SELECT } from "@/lib/mentors";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard");

  const [saved, requests, pendingCount, acceptedCount, mentorProfile] = await Promise.all([
    prisma.savedMentor.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { mentor: { select: MENTOR_CARD_SELECT } },
    }),
    prisma.mentorshipRequest.findMany({
      where: { requesterId: user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        mentor: { select: { name: true, slug: true, headline: true, photoUrl: true } },
      },
    }),
    prisma.mentorshipRequest.count({ where: { requesterId: user.id, status: "PENDING" } }),
    prisma.mentorshipRequest.count({ where: { requesterId: user.id, status: "ACCEPTED" } }),
    prisma.mentor.findUnique({ where: { userId: user.id }, select: { slug: true, status: true } }),
  ]);

  const savedCount = await prisma.savedMentor.count({ where: { userId: user.id } });
  const totalRequests = await prisma.mentorshipRequest.count({ where: { requesterId: user.id } });

  const completionFields = [
    Boolean(user.image),
    Boolean(user.location),
    user.interests.length > 0,
    user.industries.length > 0,
    Boolean(user.careerGoals),
  ];
  const completion = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);

  return (
    <>
      <PageHeading
        eyebrow="Overview"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Your saved mentors, mentorship requests, and account in one place."
        actions={
          <Link href="/mentors" className="btn-solid">
            Discover mentors
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Saved mentors", value: savedCount, href: "/dashboard/saved" },
          { label: "Requests sent", value: totalRequests, href: "/dashboard/requests" },
          { label: "Pending replies", value: pendingCount, href: "/dashboard/requests" },
          { label: "Accepted", value: acceptedCount, href: "/dashboard/requests" },
        ].map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-[3px] border border-line bg-surface p-4 transition-colors hover:border-ink/25"
          >
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">{stat.label}</p>
            <p className="mt-2 font-serif text-[30px] leading-none text-ink">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-[3px] border border-line bg-surface p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Profile completion</p>
              <p className="mt-2 text-[13px] leading-6 text-ink-soft">
                A complete profile helps mentors understand who is writing to them.
              </p>
            </div>
            <span className="font-serif text-[30px] leading-none text-ink">{completion}%</span>
          </div>
          <div className="mt-4 h-1 w-full bg-line">
            <div className="h-full bg-accent transition-all" style={{ width: `${completion}%` }} />
          </div>
          <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
            {[
              { done: Boolean(user.image), label: "Profile picture" },
              { done: Boolean(user.location), label: "Location" },
              { done: user.interests.length > 0, label: "Interests" },
              { done: user.industries.length > 0, label: "Industries" },
              { done: Boolean(user.careerGoals), label: "Career goals" },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-[12px] text-ink-soft">
                <span
                  className={
                    item.done
                      ? "grid h-3.5 w-3.5 place-items-center rounded-full bg-accent text-[8px] text-white"
                      : "h-3.5 w-3.5 rounded-full border border-line"
                  }
                >
                  {item.done ? "✓" : ""}
                </span>
                {item.label}
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/settings"
            className="mt-5 inline-block border-b border-ink/20 pb-0.5 text-[12.5px] text-ink hover:border-ink"
          >
            Complete your account →
          </Link>
        </div>

        <div className="rounded-[3px] border border-ink bg-ink p-5 text-paper">
          <p className="text-2xs uppercase tracking-[0.1em] text-paper/40">
            {mentorProfile ? "Your mentor profile" : "Share your experience"}
          </p>
          <p className="mt-3 font-serif text-[21px] leading-snug text-paper">
            {mentorProfile
              ? mentorProfile.status === "PUBLISHED"
                ? "Your profile is live in the directory."
                : mentorProfile.status === "PENDING"
                  ? "Your profile is waiting for review."
                  : "Your profile is not published yet."
              : "Your experience could change someone's direction."}
          </p>
          <p className="mt-2 text-[12.5px] leading-6 text-paper/55">
            {mentorProfile
              ? "Manage your profile, requests, and availability from the mentor dashboard."
              : "Create a mentor profile in about ten minutes, and control what you are willing to help with."}
          </p>
          <Link
            href={mentorProfile ? "/mentor-dashboard" : "/join-as-mentor"}
            className="mt-5 inline-flex items-center gap-2 border-b border-paper/30 pb-0.5 text-[12.5px] text-paper hover:border-paper"
          >
            {mentorProfile ? "Open mentor dashboard" : "Create your profile"}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3 border-b border-line pb-3">
          <h2 className="font-serif text-[20px] text-ink">Saved mentors</h2>
          <Link href="/dashboard/saved" className="text-[12px] text-ink-soft hover:text-ink">
            View all →
          </Link>
        </div>
        {saved.length === 0 ? (
          <p className="mt-4 text-[13px] leading-6 text-ink-soft">
            Nothing saved yet. When you find someone worth returning to, save their profile.{" "}
            <Link href="/mentors" className="text-ink underline decoration-line underline-offset-4">
              Browse the directory
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {saved.map((row) => (
              <MentorCard key={row.id} mentor={row.mentor} showViewLink={false} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3 border-b border-line pb-3">
          <h2 className="font-serif text-[20px] text-ink">Recent requests</h2>
          <Link href="/dashboard/requests" className="text-[12px] text-ink-soft hover:text-ink">
            View all →
          </Link>
        </div>
        <div className="mt-4">
          <RequestList
            requests={requests}
            perspective="requester"
            emptyMessage="You have not sent a mentorship request yet. When you do, its status will appear here."
          />
        </div>
      </section>
    </>
  );
}
