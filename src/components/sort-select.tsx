"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/constants";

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
    <label className="flex items-center gap-2 text-[12px] text-ink-soft">
      <span className="uppercase tracking-[0.08em] text-ink-faint">Sort</span>
      <select
        value={value}
        onChange={(event) => change(event.target.value)}
        aria-label="Sort mentors"
        className="cursor-pointer border-0 bg-transparent py-1 pr-1 text-[13px] text-ink outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
