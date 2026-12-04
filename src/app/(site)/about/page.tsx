import type { Metadata } from "next";
import ContentPage from "@/components/content-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "What the Mentor Directory is, and what it deliberately is not.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <ContentPage slug="about" eyebrow="About" />;
}
