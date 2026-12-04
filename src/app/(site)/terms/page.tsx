import type { Metadata } from "next";
import ContentPage from "@/components/content-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms that apply to using the Mentor Directory.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <ContentPage slug="terms" eyebrow="Terms" />;
}
