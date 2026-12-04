import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth-shell";
import { SignInForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: true },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : user.role === "MENTOR" ? "/mentor-dashboard" : "/dashboard");

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your account"
      subtitle="Your saved mentors, requests, and profile live here."
      footer={
        <>
          New to the directory?{" "}
          <Link href="/signup" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink/40">
            Create an account
          </Link>
        </>
      }
    >
      <SignInForm next={searchParams.next} />
    </AuthShell>
  );
}
