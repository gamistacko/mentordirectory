"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Facets = { industries: string[]; expertise: string[]; roles: string[]; countries?: string[] };

function Select({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={`filter-${name}`} className="label">
        {label}
      </label>
      <select
        id={`filter-${name}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 12 12%22><path d=%22M2 4.5 6 8l4-3.5%22 fill=%22none%22 stroke=%22%238C8677%22 stroke-width=%221.2%22/></svg>')] bg-[length:12px_12px] bg-[right_12px_center] bg-no-repeat pr-9"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function MentorFilters({ facets }: { facets: Facets }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [location, setLocation] = useState(searchParams.get("location") || "");

  const current = (key: string) => searchParams.get(key) || "";

  function apply(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete("page");
    router.push(`/mentors${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
  }

  const toOptions = (values: string[], allLabel: string) => [
    { value: "", label: allLabel },
    ...values.map((value) => ({ value, label: value })),
  ];

  const activeCount = ["industry", "expertise", "role", "minYears", "location", "country", "availability", "format", "open", "verified"].filter(
    (key) => searchParams.get(key),
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <p className="text-2xs font-semibold uppercase tracking-label text-ink">Filters</p>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={() => router.push("/mentors", { scroll: false })}
            className="text-2xs uppercase tracking-[0.08em] text-ink-soft underline decoration-line underline-offset-4 hover:text-ink"
          >
            Clear all ({activeCount})
          </button>
        ) : null}
      </div>

      <div>
        <p className="label">Mentor type</p>
        <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-line">
          {[
            { value: "", label: "All" },
            { value: "OPEN", label: "Open" },
            { value: "POTENTIAL", label: "Potential" },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => apply({ type: option.value })}
              className={cn(
                "border-r border-line py-2 text-[11px] font-medium uppercase tracking-[0.06em] transition-colors last:border-r-0",
                current("type") === option.value
                  ? "bg-ink text-paper"
                  : "bg-surface text-ink-soft hover:bg-accent-wash",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <Select
        name="industry"
        label="Industry"
        value={current("industry")}
        options={toOptions(facets.industries, "All industries")}
        onChange={(value) => apply({ industry: value })}
      />

      <Select
        name="expertise"
        label="Area of expertise"
        value={current("expertise")}
        options={toOptions(facets.expertise, "All areas")}
        onChange={(value) => apply({ expertise: value })}
      />

      <Select
        name="role"
        label="Professional role"
        value={current("role")}
        options={toOptions(facets.roles, "All roles")}
        onChange={(value) => apply({ role: value })}
      />

      <Select
        name="minYears"
        label="Years of experience"
        value={current("minYears")}
        options={[
          { value: "", label: "Any experience" },
          { value: "5", label: "5+ years" },
          { value: "10", label: "10+ years" },
          { value: "15", label: "15+ years" },
          { value: "20", label: "20+ years" },
        ]}
        onChange={(value) => apply({ minYears: value })}
      />

      {(facets.countries ?? []).length > 0 ? (
        <Select
          name="country"
          label="Country"
          value={current("country")}
          options={toOptions(facets.countries ?? [], "All countries")}
          onChange={(value) => apply({ country: value })}
        />
      ) : null}

      <div>
        <label htmlFor="filter-location" className="label">
          Location
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            apply({ location });
          }}
        >
          <input
            id="filter-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City or country"
            className="field"
          />
        </form>
      </div>

      <Select
        name="availability"
        label="Mentorship availability"
        value={current("availability")}
        options={[
          { value: "", label: "Any availability" },
          { value: "OPEN", label: "Open to requests" },
          { value: "SELECTIVE", label: "Selective" },
        ]}
        onChange={(value) => apply({ availability: value })}
      />

      <Select
        name="format"
        label="Mentorship format"
        value={current("format")}
        options={[
          { value: "", label: "Remote or in person" },
          { value: "REMOTE", label: "Remote" },
          { value: "IN_PERSON", label: "In person" },
        ]}
        onChange={(value) => apply({ format: value })}
      />

      <div className="space-y-2.5 border-t border-line pt-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-soft">
          <input
            type="checkbox"
            checked={current("open") === "1"}
            onChange={(event) => apply({ open: event.target.checked ? "1" : "" })}
            className="h-3.5 w-3.5 rounded-full border-line accent-[#0A0A0A]"
          />
          Currently accepting requests
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-soft">
          <input
            type="checkbox"
            checked={current("verified") === "1"}
            onChange={(event) => apply({ verified: event.target.checked ? "1" : "" })}
            className="h-3.5 w-3.5 rounded-full border-line accent-[#0A0A0A]"
          />
          Verified profiles only
        </label>
      </div>
    </div>
  );
}

export function MobileFilters({ facets }: { facets: Facets }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-outline px-4 py-2 lg:hidden"
      >
        Filters
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="font-serif text-lg text-ink">Refine the directory</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[12px] uppercase tracking-[0.08em] text-ink-soft"
              >
                Done
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <MentorFilters facets={facets} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
