import { redirect } from "next/navigation";
import DashShell from "@/components/dash-shell";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MentorDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/mentor-dashboard");

  const mentor = await prisma.mentor.findUnique({
    where: { userId: user.id },
    select: { id: true, slug: true, status: true, _count: { select: { requests: true } } },
  });

  const pending = mentor
    ? await prisma.mentorshipRequest.count({ where: { mentorId: mentor.id, status: "PENDING" } })
    : 0;

  return (
    <DashShell
      eyebrow="Mentor dashboard"
      nav={[
        { href: "/mentor-dashboard", label: "Overview" },
        { href: "/mentor-dashboard/profile", label: "Edit profile" },
        { href: "/mentor-dashboard/requests", label: "Requests", count: pending },
      ]}
      footer={
        mentor?.status === "PUBLISHED" ? (
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Public profile</p>
            <a
              href={`/mentor/${mentor.slug}`}
              target="_blank"
              rel="noreferrer"
              className="mt-1.5 block text-[13px] text-ink hover:text-accent"
            >
              View in the directory ↗
            </a>
          </div>
        ) : (
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Your account</p>
            <a href="/dashboard" className="mt-1.5 block text-[13px] text-ink hover:text-accent">
              Saved mentors & requests →
            </a>
          </div>
        )
      }
    >
      {children}
    </DashShell>
  );
}
