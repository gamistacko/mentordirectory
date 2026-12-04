import Link from "next/link";

const columns = [
  {
    title: "Directory",
    links: [
      { href: "/mentors", label: "Discover Mentors" },
      { href: "/categories", label: "Categories" },
      { href: "/mentors?type=POTENTIAL", label: "Potential Mentors" },
      { href: "/suggest-mentor", label: "Suggest a Mentor" },
    ],
  },
  {
    title: "For Mentors",
    links: [
      { href: "/join-as-mentor", label: "Become a Mentor" },
      { href: "/mentor-dashboard", label: "Mentor Dashboard" },
      { href: "/how-it-works", label: "How It Works" },
    ],
  },
  {
    title: "The Directory",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-paper/70">
      <div className="mx-auto max-w-shell px-5 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[2px] border border-paper/25 font-serif text-[15px] leading-none text-paper">
                M
              </span>
              <span className="font-serif text-[17px] tracking-tight text-paper">Mentor Directory</span>
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-6 text-paper/50">
              A directory of people who have already done the thing you are trying to do.
            </p>
            <Link
              href="/join-as-mentor"
              className="mt-6 inline-flex items-center gap-2 border-b border-paper/30 pb-1 text-[13px] text-paper transition-colors hover:border-paper"
            >
              Add your experience
              <span aria-hidden>→</span>
            </Link>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-2xs uppercase tracking-[0.14em] text-paper/40">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-paper/70 transition-colors hover:text-paper">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-paper/10 pt-6 text-2xs uppercase tracking-[0.1em] text-paper/40 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Mentor Directory</span>
          <span>Sample profiles shown are fictional and for demonstration.</span>
        </div>
      </div>
    </footer>
  );
}
