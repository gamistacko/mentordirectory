import type { Metadata } from "next";
import ContentPage from "@/components/content-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How the Mentor Directory handles personal information.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return <ContentPage slug="privacy" eyebrow="Privacy" />;
}
