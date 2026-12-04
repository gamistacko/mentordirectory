import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import RequestList from "@/components/request-list";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MentorRequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/mentor-dashboard/requests");

  const mentor = await prisma.mentor.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (!mentor) {
    return (
      <>
        <PageHeading eyebrow="Requests" title="No mentor profile yet" />
        <p className="mt-6 text-[13.5px] leading-6 text-ink-soft">
          Requests appear here once your profile exists in the directory.
        </p>
      </>
    );
  }

  const requests = await prisma.mentorshipRequest.findMany({
    where: { mentorId: mentor.id },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { requester: { select: { name: true, location: true } } },
  });

  const pending = requests.filter((request) => request.status === "PENDING");
  const history = requests.filter((request) => request.status !== "PENDING");

  return (
    <>
      <PageHeading
        eyebrow="Requests"
        title="Incoming mentorship requests"
        description="Read each request properly before you answer. Accepting shares your reply through the directory."
      />

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-2xs uppercase tracking-[0.08em] text-ink-faint">
        <span>{requests.length} total</span>
        <span>{pending.length} pending</span>
      </div>

      <section className="mt-6">
        <h2 className="border-b border-line pb-2 font-serif text-[19px] text-ink">Waiting for a reply</h2>
        <div className="mt-4">
          <RequestList
            requests={pending}
            perspective="mentor"
            emptyMessage="No pending requests right now."
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="border-b border-line pb-2 font-serif text-[19px] text-ink">History</h2>
        <div className="mt-4">
          <RequestList
            requests={history}
            perspective="mentor"
            emptyMessage="Requests you have answered will be kept here."
          />
        </div>
      </section>
    </>
  );
}
