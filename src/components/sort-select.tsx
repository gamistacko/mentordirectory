"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const value = searchParams.get("sort") || "recent";

  function change(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "recent") params.delete("sort");
    else params.set("sort", next);
    params.delete("page");
    router.push(`/mentors${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
  }

  return (
    <div className="flex min-w-0 flex-wrap gap-1" role="tablist" aria-label="Sort mentors">
      {SORT_OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => change(option.value)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-sm font-medium transition-colors",
              active ? "bg-accent-wash text-ink" : "text-ink-soft hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
