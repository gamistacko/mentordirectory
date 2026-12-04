import Link from "next/link";
import HeaderNav from "@/components/header-nav";
import { getCurrentUser } from "@/lib/auth";

export default async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/92 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-shell items-center justify-between gap-4 px-5 sm:px-6 md:h-[60px]">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Mentor Directory, home">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[11px] font-semibold leading-none text-paper">
            M
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Mentor Directory</span>
        </Link>
        <HeaderNav user={user ? { name: user.name, role: user.role, image: user.image } : null} />
      </div>
    </header>
  );
}
