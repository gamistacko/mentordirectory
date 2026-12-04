import Link from "next/link";

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid lg:grid-cols-2">
      <div className="flex items-start justify-center px-5 py-14 md:py-20">
        <div className="w-full max-w-sm">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.06] text-ink">
            {title}
          </h1>
          <p className="mt-3 text-[13.5px] leading-6 text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 text-[12.5px] text-ink-soft">{footer}</div> : null}
        </div>
      </div>

      <aside className="hidden bg-ink px-12 py-16 text-paper lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-2xs uppercase tracking-[0.14em] text-paper/40">Mentor Directory</p>
          <p className="mt-8 max-w-md font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.25] text-paper">
            The people who can help you are usually one thoughtful message away.
          </p>
          <div className="mt-10 h-px w-16 bg-paper/20" />
          <ul className="mt-10 space-y-4">
            {[
              "Save mentors you want to return to",
              "Send requests that explain themselves",
              "Track every request in one place",
              "List your own experience, on your terms",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13px] leading-6 text-paper/60">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-paper/40" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-[11px] uppercase tracking-[0.1em] text-paper/30">
          <Link href="/mentors" className="transition-colors hover:text-paper/60">
            Browse the directory without an account →
          </Link>
        </div>
      </aside>
    </div>
  );
}
