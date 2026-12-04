import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.SITE_URL || "https://bravoinsights.bravoserv.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mentor Directory — Find someone who has already been where you want to go",
    template: "%s · Mentor Directory",
  },
  description:
    "Discover experienced professionals, entrepreneurs, founders, creators, and industry experts who could help you navigate your next chapter.",
  applicationName: "Mentor Directory",
  openGraph: {
    type: "website",
    siteName: "Mentor Directory",
    title: "Mentor Directory",
    description:
      "A searchable directory of people whose experience could change your direction.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mentor Directory",
    description: "A searchable directory of people whose experience could change your direction.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
