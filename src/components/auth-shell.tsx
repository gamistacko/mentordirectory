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
          <h1 className="mt-3 text-[clamp(1.9rem,3.6vw,2.6rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ink">
            {title}
          </h1>
          <p className="mt-3 text-[13.5px] leading-6 text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 text-[12.5px] text-ink-soft">{footer}</div> : null}
        </div>
      </div>

      <aside className="hidden border-l border-line bg-accent-wash px-12 py-16 lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="eyebrow">Mentor Directory</p>
          <p className="mt-8 max-w-md text-[clamp(1.6rem,2.4vw,2.1rem)] font-semibold leading-[1.2] tracking-[-0.03em] text-ink">
            The people who can help you are usually one thoughtful message away.
          </p>
          <ul className="mt-10 space-y-4">
            {[
              "Save mentors you want to return to",
              "Send requests that explain themselves",
              "Track every request in one place",
              "List your own experience, on your terms",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13px] leading-6 text-ink-soft">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-[11px] uppercase tracking-[0.1em] text-ink-faint">
          <Link href="/mentors" className="transition-colors hover:text-ink">
            Browse the directory without an account →
          </Link>
        </div>
      </aside>
    </div>
  );
}
