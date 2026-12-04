"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SuggestionActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function run(action: "review" | "approve" | "reject", createDraft = false) {
    setBusy(action);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "suggestion", id, action, notes, createDraft }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Action failed.");
      setBusy("");
      return;
    }
    setBusy("");
    setNotes("");
    router.refresh();
  }

  return (
    <div className="space-y-2 border-t border-line px-4 py-3">
      <input
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Internal notes (optional)"
        className="field py-1.5 text-[12px]"
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => run("approve", true)}
          disabled={Boolean(busy) || status === "APPROVED"}
          className="rounded-[2px] bg-ink px-2.5 py-1 text-[11px] text-paper transition-colors hover:bg-accent disabled:opacity-40"
        >
          {busy === "approve" ? "…" : "Approve & create draft"}
        </button>
        <button
          type="button"
          onClick={() => run("approve")}
          disabled={Boolean(busy) || status === "APPROVED"}
          className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-40"
        >
          Approve only
        </button>
        <button
          type="button"
          onClick={() => run("review")}
          disabled={Boolean(busy) || status === "REVIEWED"}
          className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-40"
        >
          Mark reviewed
        </button>
        <button
          type="button"
          onClick={() => run("reject")}
          disabled={Boolean(busy) || status === "REJECTED"}
          className="rounded-[2px] border border-destructive/30 bg-surface px-2.5 py-1 text-[11px] text-destructive transition-colors hover:bg-destructive/5 disabled:opacity-40"
        >
          Reject
        </button>
        {error ? <span className="text-[11px] text-destructive">{error}</span> : null}
      </div>
    </div>
  );
}
