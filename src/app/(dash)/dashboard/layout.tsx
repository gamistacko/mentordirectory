import { redirect } from "next/navigation";
import DashShell from "@/components/dash-shell";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard");

  const [savedCount, requestCount, pendingCount, mentorProfile] = await Promise.all([
    prisma.savedMentor.count({ where: { userId: user.id } }),
    prisma.mentorshipRequest.count({ where: { requesterId: user.id } }),
    prisma.mentorshipRequest.count({ where: { requesterId: user.id, status: "PENDING" } }),
    prisma.mentor.findUnique({ where: { userId: user.id }, select: { slug: true, status: true } }),
  ]);

  return (
    <DashShell
      eyebrow="Your account"
      nav={[
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/saved", label: "Saved mentors", count: savedCount },
        { href: "/dashboard/requests", label: "My requests", count: pendingCount },
        { href: "/dashboard/settings", label: "Account settings" },
      ]}
      footer={
        mentorProfile ? (
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Your mentor profile</p>
            <a href="/mentor-dashboard" className="mt-1.5 block text-[13px] text-ink hover:text-accent">
              Mentor dashboard →
            </a>
          </div>
        ) : (
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Have experience to share?</p>
            <a href="/join-as-mentor" className="mt-1.5 block text-[13px] text-ink hover:text-accent">
              Create a mentor profile →
            </a>
          </div>
        )
      }
    >
      {children}
      <p className="mt-10 border-t border-line pt-4 text-[11px] text-ink-faint">
        {requestCount} requests sent · {savedCount} saved profiles
      </p>
    </DashShell>
  );
}
