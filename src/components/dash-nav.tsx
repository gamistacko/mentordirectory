"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type DashNavItem = { href: string; label: string; count?: number };

export default function DashNav({ items }: { items: DashNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="mt-4 space-y-0.5">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center justify-between gap-2 rounded-[2px] px-2.5 py-2 text-[13px] transition-colors",
              active ? "bg-surface text-ink" : "text-ink-soft hover:bg-surface/70 hover:text-ink",
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && item.count > 0 ? (
              <span className="font-mono text-[10px] text-ink-faint">{item.count}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
