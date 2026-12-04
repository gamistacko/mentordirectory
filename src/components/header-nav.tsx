"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn, initials } from "@/lib/utils";

const NAV = [
  { href: "/mentors", label: "Discover" },
  { href: "/categories", label: "Categories" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/suggest-mentor", label: "Suggest a mentor" },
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
      <nav className="hidden items-center gap-1 lg:flex">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex h-8 items-center rounded-full px-3.5 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-accent-wash text-ink"
                : "text-ink-soft hover:bg-accent-wash hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto hidden items-center gap-2 lg:flex">
        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex h-9 items-center gap-2 rounded-full border border-line px-1.5 pr-3 transition-colors hover:bg-accent-wash"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[10px] font-semibold text-paper">
                {initials(user.name)}
              </span>
              <span className="max-w-[120px] truncate text-[13px] font-medium text-ink">{user.name}</span>
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-ink-faint" aria-hidden>
                <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-pop"
              >
                <Link href={home} className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-accent-wash hover:text-ink">
                  Dashboard
                </Link>
                {user.role === "MENTOR" || user.role === "ADMIN" ? (
                  <Link
                    href="/mentor-dashboard/profile"
                    className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-accent-wash hover:text-ink"
                  >
                    Mentor profile
                  </Link>
                ) : (
                  <Link
                    href="/join-as-mentor"
                    className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-accent-wash hover:text-ink"
                  >
                    Become a mentor
                  </Link>
                )}
                {user.role === "ADMIN" ? (
                  <Link href="/admin" className="block px-4 py-2 text-[13px] text-ink-soft hover:bg-accent-wash hover:text-ink">
                    Administration
                  </Link>
                ) : null}
                <div className="my-1 h-px bg-line" />
                <button
                  type="button"
                  onClick={signOut}
                  className="block w-full px-4 py-2 text-left text-[13px] text-ink-soft hover:bg-accent-wash hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <Link
              href="/signin"
              className="inline-flex h-8 items-center rounded-full px-3.5 text-sm font-medium text-ink-soft transition-colors hover:bg-accent-wash hover:text-ink"
            >
              Sign in
            </Link>
            <Link href="/join-as-mentor" className="btn-solid">
              Add your profile
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Toggle navigation"
        className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-accent-wash lg:hidden"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5 text-ink" aria-hidden>
          {open ? (
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.4" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.4" />
          )}
        </svg>
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-14 z-40 border-b border-line bg-paper px-5 pb-6 pt-3 lg:hidden">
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
                  Sign in
                </Link>
                <Link href="/join-as-mentor" className="btn-solid w-full">
                  Add your profile
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
