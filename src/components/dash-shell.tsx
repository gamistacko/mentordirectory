import DashNav, { type DashNavItem } from "@/components/dash-nav";

export default function DashShell({
  eyebrow,
  nav,
  footer,
  children,
}: {
  eyebrow: string;
  nav: DashNavItem[];
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-shell px-5 py-10">
      <div className="grid gap-8 lg:grid-cols-[212px_1fr] lg:gap-12">
        <aside className="self-start lg:sticky lg:top-24">
          <p className="eyebrow">{eyebrow}</p>
          <DashNav items={nav} />
          {footer ? <div className="mt-6 border-t border-line pt-4">{footer}</div> : null}
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
