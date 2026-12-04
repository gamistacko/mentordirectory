import { redirect } from "next/navigation";
import PageHeading from "@/components/page-heading";
import AccountSettingsForm from "@/components/account-settings-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/dashboard/settings");

  return (
    <>
      <PageHeading
        eyebrow="Account settings"
        title="Your account"
        description="This information is private. It helps mentors understand who is writing to them, and is never shown on a public profile."
      />
      <div className="mt-7">
        <AccountSettingsForm
          initial={{
            name: user.name,
            image: user.image,
            location: user.location,
            careerGoals: user.careerGoals,
            interests: user.interests,
            industries: user.industries,
          }}
        />
      </div>
    </>
  );
}
