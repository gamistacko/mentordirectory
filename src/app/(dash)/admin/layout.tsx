import { redirect } from "next/navigation";
import DashShell from "@/components/dash-shell";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [pendingMentors, newSuggestions, openReports] = await Promise.all([
    prisma.mentor.count({ where: { status: "PENDING" } }),
    prisma.mentorSuggestion.count({ where: { status: "NEW" } }),
    prisma.report.count({ where: { status: "OPEN" } }),
  ]);

  return (
    <DashShell
      eyebrow="Administration"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/research", label: "Research" },
        { href: "/admin/mentors", label: "Mentors", count: pendingMentors },
        { href: "/admin/users", label: "Users" },
        { href: "/admin/suggestions", label: "Suggestions", count: newSuggestions },
        { href: "/admin/categories", label: "Categories" },
        { href: "/admin/reports", label: "Reports", count: openReports },
        { href: "/admin/content", label: "Content" },
      ]}
      footer={
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-ink-faint">Signed in as</p>
          <p className="mt-1 text-[13px] text-ink">{user.name}</p>
          <a href="/" className="mt-1 block text-[12px] text-ink-soft hover:text-ink">
            View the public site →
          </a>
        </div>
      }
    >
      {children}
    </DashShell>
  );
}
