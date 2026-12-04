import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import RequestList from "@/components/request-list";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MyRequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard/requests");

  const requests = await prisma.mentorshipRequest.findMany({
    where: { requesterId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      mentor: { select: { name: true, slug: true, headline: true, photoUrl: true } },
    },
  });

  const pending = requests.filter((request) => request.status === "PENDING").length;
  const accepted = requests.filter((request) => request.status === "ACCEPTED").length;

  return (
    <>
      <PageHeading
        eyebrow="My requests"
        title="Mentorship requests"
        description="Every request you have sent through the directory, and where each one stands."
        actions={
          <Link href="/mentors" className="btn-outline">
            Find a mentor
          </Link>
        }
      />

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-2xs uppercase tracking-[0.08em] text-ink-faint">
        <span>{requests.length} total</span>
        <span>{pending} pending</span>
        <span>{accepted} accepted</span>
      </div>

      <div className="mt-6">
        <RequestList
          requests={requests}
          perspective="requester"
          emptyMessage="You have not sent a mentorship request yet. Start from a profile that matches what you are working through."
        />
      </div>

      <p className="mt-8 border-t border-line pt-4 text-[11px] leading-5 text-ink-faint">
        The directory introduces people; it does not host conversations. Once a mentor accepts, they
        will contact you using the method you selected.
      </p>
    </>
  );
}
