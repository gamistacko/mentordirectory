import Link from "next/link";

const columns = [
  {
    title: "Directory",
    links: [
      { href: "/mentors", label: "Discover mentors" },
      { href: "/categories", label: "Categories" },
      { href: "/mentors?type=POTENTIAL", label: "Potential mentors" },
      { href: "/suggest-mentor", label: "Suggest a mentor" },
    ],
  },
  {
    title: "For mentors",
    links: [
      { href: "/join-as-mentor", label: "Add your profile" },
      { href: "/mentor-dashboard", label: "Mentor dashboard" },
      { href: "/how-it-works", label: "How it works" },
    ],
  },
  {
    title: "The directory",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto max-w-shell px-5 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[11px] font-semibold leading-none text-paper">
                M
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Mentor Directory</span>
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-6 text-ink-soft">
              A directory of people who have already done the thing you are trying to do.
            </p>
            <Link
              href="/join-as-mentor"
              className="mt-5 inline-flex h-8 items-center rounded-full border border-line px-3.5 text-[13px] font-medium text-ink transition-colors hover:bg-accent-wash"
            >
              Add your experience
            </Link>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <p className="eyebrow">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-ink-soft transition-colors hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-[11px] text-ink-faint md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Mentor Directory</span>
          <span>Every profile is reviewed before publication.</span>
        </div>
      </div>
    </footer>
  );
}
