import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-shell flex-col justify-center px-5 py-16">
      <p className="eyebrow">404 — Not found</p>
      <h1 className="mt-4 max-w-xl font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] text-ink">
        This page is not in the directory.
      </h1>
      <p className="mt-4 max-w-md text-[14px] leading-7 text-ink-soft">
        The profile may have been unpublished, or the link may be wrong. The directory is still here.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/mentors" className="btn-solid">
          Browse mentors
        </Link>
        <Link href="/" className="btn-outline">
          Return home
        </Link>
      </div>
    </div>
  );
}
