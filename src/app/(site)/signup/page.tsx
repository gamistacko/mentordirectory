import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth-shell";
import { SignUpForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: true },
};

export default async function SignUpPage({ searchParams }: { searchParams: { next?: string } }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : user.role === "MENTOR" ? "/mentor-dashboard" : "/dashboard");

  return (
    <AuthShell
      eyebrow="Join the directory"
      title="Create your account"
      subtitle="Browsing is free and open. An account lets you save mentors and send requests."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink/40">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm next={searchParams.next} />
    </AuthShell>
  );
}
