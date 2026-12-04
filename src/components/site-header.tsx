import Link from "next/link";
import HeaderNav from "@/components/header-nav";
import { getCurrentUser } from "@/lib/auth";

export default async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-shell items-center gap-6 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Mentor Directory, home">
          <span className="grid h-8 w-8 place-items-center rounded-[2px] border border-ink/25 bg-surface font-serif text-[15px] leading-none text-ink">
            M
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[16px] tracking-tight text-ink">Mentor Directory</span>
            <span className="mt-1 hidden text-[9px] uppercase tracking-[0.18em] text-ink-faint sm:block">
              People worth learning from
            </span>
          </span>
        </Link>
        <HeaderNav user={user ? { name: user.name, role: user.role, image: user.image } : null} />
      </div>
    </header>
  );
}
