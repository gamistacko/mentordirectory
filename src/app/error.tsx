"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-shell flex-col justify-center px-5 py-16">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 max-w-xl font-serif text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.08] text-ink">
        The page could not be loaded.
      </h1>
      <p className="mt-4 max-w-md text-[14px] leading-7 text-ink-soft">
        This is a fault on our side, not yours. Try again, or return to the directory.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn-solid">
          Try again
        </button>
        <a href="/mentors" className="btn-outline">
          Browse mentors
        </a>
      </div>
    </div>
  );
}
