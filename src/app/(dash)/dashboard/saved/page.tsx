import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import MentorCard from "@/components/mentor-card";
import { RemoveSavedButton } from "@/components/dashboard-actions";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MENTOR_CARD_SELECT } from "@/lib/mentors";

export const dynamic = "force-dynamic";

export default async function SavedMentorsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard/saved");

  const saved = await prisma.savedMentor.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { mentor: { select: MENTOR_CARD_SELECT } },
  });

  return (
    <>
      <PageHeading
        eyebrow="Saved mentors"
        title="People you want to return to"
        description="Saved profiles stay here until you remove them. Saving a mentor is private."
        actions={
          <Link href="/mentors" className="btn-outline">
            Discover mentors
          </Link>
        }
      />

      {saved.length === 0 ? (
        <div className="mt-8 rounded-[3px] border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <p className="font-serif text-2xl text-ink">Nothing saved yet</p>
          <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-6 text-ink-soft">
            Browse the directory and save anyone whose experience you would like to come back to.
          </p>
          <Link href="/mentors" className="btn-solid mt-6">
            Browse the directory
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {saved.map((row) => (
            <div key={row.id} className="relative">
              <RemoveSavedButton mentorId={row.mentorId} />
              <MentorCard mentor={row.mentor} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
