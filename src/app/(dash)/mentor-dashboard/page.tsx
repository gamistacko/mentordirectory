import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import RequestList from "@/components/request-list";
import VisibilityControls from "@/components/visibility-controls";
import { StatusPill } from "@/components/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MENTOR_STATUS_LABELS, PROFILE_TYPE_LABELS } from "@/lib/constants";
import { plural } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorOverview({
  searchParams,
}: {
  searchParams: { welcome?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/mentor-dashboard");

  const mentor = await prisma.mentor.findUnique({
    where: { userId: user.id },
    include: {
      experiences: true,
      educations: true,
      achievements: true,
      requests: {
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { requester: { select: { name: true, location: true } } },
      },
    },
  });

  if (!mentor) {
    return (
      <>
        <PageHeading
          eyebrow="Mentor dashboard"
          title="You do not have a mentor profile yet"
          description="Create a profile to appear in the directory and receive mentorship requests."
        />
        <div className="mt-8 rounded-[3px] border border-line bg-surface p-8">
          <p className="font-serif text-[22px] text-ink">Seven short sections, about ten minutes</p>
          <p className="mt-3 max-w-xl text-[13.5px] leading-6 text-ink-soft">
            Your background, the topics you can help with, your experience, and how you prefer to be
            contacted. You can save a draft at any point and finish it later.
          </p>
          <Link href="/join-as-mentor" className="btn-solid mt-6">
            Create your mentor profile
          </Link>
        </div>
      </>
    );
  }

  const [pendingCount, totalRequests] = await Promise.all([
    prisma.mentorshipRequest.count({ where: { mentorId: mentor.id, status: "PENDING" } }),
    prisma.mentorshipRequest.count({ where: { mentorId: mentor.id } }),
  ]);

  const completionItems = [
    { done: mentor.headline.length > 6, label: "Professional headline" },
    { done: mentor.bio.length >= 80, label: "Biography" },
    { done: mentor.expertise.length > 0, label: "Areas of expertise" },
    { done: Boolean(mentor.company), label: "Company" },
    { done: Boolean(mentor.location), label: "Location" },
    { done: mentor.experiences.length > 0, label: "Professional experience" },
    { done: mentor.educations.length > 0, label: "Education" },
    { done: mentor.achievements.length > 0, label: "Achievements" },
    { done: mentor.helpTopics.length > 0, label: "What you can help with" },
    { done: Object.keys((mentor.links || {}) as Record<string, string>).length > 0, label: "External links" },
  ];
  const completion = Math.round((completionItems.filter((item) => item.done).length / completionItems.length) * 100);

  return (
    <>
      {searchParams.welcome ? (
        <div className="mb-6 rounded-[3px] border border-accent/30 bg-accent/[0.05] px-4 py-3">
          <p className="text-[13px] text-accent">
            Profile saved. {mentor.status === "PENDING" ? "It is now waiting for review — usually within two working days." : "You can submit it for review whenever you are ready."}
          </p>
        </div>
      ) : null}

      <PageHeading
        eyebrow="Overview"
        title={mentor.name}
        description={mentor.headline}
        actions={
          <Link href="/mentor-dashboard/profile" className="btn-solid">
            Edit profile
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[3px] border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">Visibility</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusPill status={mentor.status} />
              <span className="text-[12px] text-ink-soft">{MENTOR_STATUS_LABELS[mentor.status]}</span>
            </div>
          </div>
          <div>
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">Directory type</p>
            <p className="mt-1 text-[12px] text-ink-soft">{PROFILE_TYPE_LABELS[mentor.profileType]}</p>
          </div>
          <div>
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">Availability</p>
            <p className="mt-1 text-[12px] text-ink-soft">
              {mentor.availability === "UNAVAILABLE"
                ? "Not available"
                : mentor.acceptingRequests
                  ? "Accepting requests"
                  : "Paused"}
            </p>
          </div>
        </div>
        <VisibilityControls
          status={mentor.status}
          availability={mentor.availability}
          acceptingRequests={mentor.acceptingRequests}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Profile views", value: mentor.views },
          { label: "Pending requests", value: pendingCount },
          { label: "Total requests", value: totalRequests },
          { label: "Completion", value: `${completion}%` },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[3px] border border-line bg-surface p-4">
            <p className="text-2xs uppercase tracking-[0.08em] text-ink-faint">{stat.label}</p>
            <p className="mt-2 font-serif text-[28px] leading-none text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-[3px] border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Profile completion</p>
            <span className="font-mono text-[11px] text-ink-faint">{completion}%</span>
          </div>
          <div className="mt-3 h-1 w-full bg-line">
            <div className="h-full bg-accent transition-all" style={{ width: `${completion}%` }} />
          </div>
          <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
            {completionItems.map((item) => (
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
        </div>

        <div className="rounded-[3px] border border-ink bg-ink p-5 text-paper">
          <p className="text-2xs uppercase tracking-[0.1em] text-paper/40">Requests</p>
          <p className="mt-3 font-serif text-[26px] leading-none text-paper">
            {pendingCount === 0 ? "Nothing waiting" : plural(pendingCount, "request")}
          </p>
          <p className="mt-2 text-[12.5px] leading-6 text-paper/55">
            {pendingCount === 0
              ? "New requests will appear here. Keep your profile current so the right people find you."
              : "Someone has written to you. Read what they are working through before you reply."}
          </p>
          <Link
            href="/mentor-dashboard/requests"
            className="mt-5 inline-flex items-center gap-2 border-b border-paper/30 pb-0.5 text-[12.5px] text-paper hover:border-paper"
          >
            Open requests
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3 border-b border-line pb-3">
          <h2 className="font-serif text-[20px] text-ink">Waiting for your reply</h2>
          <Link href="/mentor-dashboard/requests" className="text-[12px] text-ink-soft hover:text-ink">
            All requests →
          </Link>
        </div>
        <div className="mt-4">
          <RequestList
            requests={mentor.requests}
            perspective="mentor"
            emptyMessage="No pending requests. When someone writes to you it will appear here, with their introduction and what they are asking for."
          />
        </div>
      </section>
    </>
  );
}
