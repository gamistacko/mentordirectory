import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import MentorProfileForm from "@/components/mentor-profile-form";
import { StatusPill } from "@/components/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MentorProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/mentor-dashboard/profile");

  const mentor = await prisma.mentor.findUnique({
    where: { userId: user.id },
    include: {
      experiences: { orderBy: { sortOrder: "asc" } },
      educations: { orderBy: { sortOrder: "asc" } },
      achievements: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!mentor) {
    return (
      <>
        <PageHeading eyebrow="Edit profile" title="No mentor profile yet" />
        <div className="mt-8 rounded-[3px] border border-line bg-surface p-8">
          <p className="text-[13.5px] leading-6 text-ink-soft">
            Create a mentor profile first, then you can edit every section from here.
          </p>
          <Link href="/join-as-mentor" className="btn-solid mt-5">
            Create your mentor profile
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="Edit profile"
        title="Your mentor profile"
        description="Every section you filled in when you joined, in one place."
        actions={
          <div className="flex items-center gap-3">
            <StatusPill status={mentor.status} />
            {mentor.status === "PUBLISHED" ? (
              <a
                href={`/mentor/${mentor.slug}`}
                target="_blank"
                rel="noreferrer"
                className="text-[12px] text-ink-soft underline decoration-line underline-offset-4 hover:text-ink"
              >
                View public profile ↗
              </a>
            ) : null}
          </div>
        }
      />
      <div className="mt-8">
        <MentorProfileForm
          mode="edit"
          defaultName={user.name}
          initial={{
            name: mentor.name,
            headline: mentor.headline,
            company: mentor.company,
            location: mentor.location,
            photoUrl: mentor.photoUrl,
            bio: mentor.bio,
            roles: mentor.roles,
            industries: mentor.industries,
            yearsExperience: mentor.yearsExperience,
            expertise: mentor.expertise,
            helpTopics: mentor.helpTopics,
            menteePreferences: mentor.menteePreferences,
            format: mentor.format,
            mentorshipType: mentor.mentorshipType,
            availability: mentor.availability,
            acceptingRequests: mentor.acceptingRequests,
            profileType: mentor.profileType,
            status: mentor.status,
            links: (mentor.links || {}) as Record<string, string>,
            experiences: mentor.experiences.map((row) => ({
              position: row.position,
              company: row.company,
              startYear: row.startYear,
              endYear: row.endYear,
              current: row.current,
              description: row.description,
            })),
            educations: mentor.educations.map((row) => ({
              institution: row.institution,
              qualification: row.qualification,
              field: row.field,
              startYear: row.startYear,
              endYear: row.endYear,
            })),
            achievements: mentor.achievements.map((row) => ({
              title: row.title,
              description: row.description,
              year: row.year,
            })),
          }}
        />
      </div>
    </>
  );
}
