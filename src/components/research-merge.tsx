"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResearchMerge({
  mentorId,
  options,
}: {
  mentorId: string;
  options: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [targetId, setTargetId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function merge() {
    if (!targetId) return;
    const target = options.find((option) => option.id === targetId);
    if (!window.confirm(`Merge this record into ${target?.name}? The duplicate will be archived.`)) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "research", id: mentorId, action: "merge", targetId }),
    });
    setBusy(false);
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Merge failed.");
      return;
    }
    router.refresh();
  }

  return (
    <span className="inline-flex items-center gap-1">
      <select
        value={targetId}
        onChange={(event) => setTargetId(event.target.value)}
        className="rounded-lg border border-line bg-surface px-1.5 py-1 text-[10px] text-ink-soft"
        aria-label="Merge into another record"
      >
        <option value="">Merge into…</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={merge}
        disabled={!targetId || busy}
        className="rounded-full border border-line bg-surface px-2 py-1 text-[10px] text-ink-soft hover:border-ink/30 hover:text-ink disabled:opacity-40"
      >
        {busy ? "…" : "Merge"}
      </button>
      {error ? <span className="text-[10px] text-destructive">{error}</span> : null}
    </span>
  );
}
