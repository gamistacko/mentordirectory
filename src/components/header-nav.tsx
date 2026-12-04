"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, initials } from "@/lib/utils";

const NAV = [
  { href: "/mentors", label: "Discover Mentors" },
  { href: "/categories", label: "Categories" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/suggest-mentor", label: "Suggest a Mentor" },
];

type HeaderUser = { name: string; role: string; image: string | null } | null;

export default function HeaderNav({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const home =
    user?.role === "ADMIN" ? "/admin" : user?.role === "MENTOR" ? "/mentor-dashboard" : "/dashboard";

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <nav className="hidden items-center gap-7 lg:flex">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative py-1 text-[13px] transition-colors",
              isActive(item.href) ? "text-ink" : "text-ink-soft hover:text-ink",
            )}
          >
            {item.label}
            {isActive(item.href) ? (
              <span className="absolute inset-x-0 -bottom-[21px] h-px bg-ink" aria-hidden />
            ) : null}
          </Link>
        ))}
      </nav>

      <div className="ml-auto hidden items-center gap-3 lg:flex">
        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-[3px] border border-transparent px-1.5 py-1 transition-colors hover:border-line"
            >
              <span className="grid h-7 w-7 place-items-center rounded-[2px] bg-ink font-serif text-[11px] text-paper">
                {initials(user.name)}
              </span>
              <span className="max-w-[120px] truncate text-[13px] text-ink">{user.name}</span>
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-ink-faint" aria-hidden>
                <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-52 rounded-[3px] border border-line bg-surface py-1 shadow-[0_12px_32px_rgba(23,22,20,0.10)]"
              >
                <Link href={home} className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink">
                  Dashboard
                </Link>
                {user.role === "MENTOR" || user.role === "ADMIN" ? (
                  <Link
                    href="/mentor-dashboard/profile"
                    className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink"
                  >
                    Mentor profile
                  </Link>
                ) : (
                  <Link
                    href="/join-as-mentor"
                    className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink"
                  >
                    Become a mentor
                  </Link>
                )}
                {user.role === "ADMIN" ? (
                  <Link href="/admin" className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-paper hover:text-ink">
                    Administration
                  </Link>
                ) : null}
                <div className="my-1 h-px bg-line" />
                <button
                  type="button"
                  onClick={signOut}
                  className="block w-full px-4 py-2 text-left text-[13px] text-ink-soft hover:bg-paper hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <Link href="/signin" className="text-[13px] text-ink-soft transition-colors hover:text-ink">
              Sign In
            </Link>
            <Link href="/join-as-mentor" className="btn-solid">
              Join as a Mentor
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Toggle navigation"
        className="ml-auto flex h-9 w-9 items-center justify-center rounded-[3px] border border-line lg:hidden"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-ink" aria-hidden>
          {open ? (
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.4" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.4" />
          )}
        </svg>
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-line bg-paper px-5 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-line py-3 text-[15px] text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2">
            {user ? (
              <>
                <Link href={home} className="btn-outline w-full">
                  Dashboard
                </Link>
                <button type="button" onClick={signOut} className="btn-quiet w-full">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/signin" className="btn-outline w-full">
                  Sign In
                </Link>
                <Link href="/join-as-mentor" className="btn-solid w-full">
                  Join as a Mentor
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
