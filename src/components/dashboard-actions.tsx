"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RemoveSavedButton({ mentorId }: { mentorId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mentorId }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={busy}
      className="absolute right-2 top-2 z-10 rounded-[2px] border border-line bg-surface px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink"
    >
      {busy ? "…" : "Remove"}
    </button>
  );
}

export function WithdrawButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function withdraw() {
    setBusy(true);
    await fetch(`/api/requests/${requestId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "withdraw" }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={withdraw}
      disabled={busy}
      className="text-[11px] text-ink-faint underline decoration-line underline-offset-4 hover:text-ink"
    >
      {busy ? "Withdrawing…" : "Withdraw"}
    </button>
  );
}

export function RequestDecision({
  requestId,
  action,
  label,
  tone = "solid",
}: {
  requestId: string;
  action: "accept" | "decline";
  label: string;
  tone?: "solid" | "outline";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setBusy(true);
    setError("");
    const response = await fetch(`/api/requests/${requestId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Could not update the request.");
      setBusy(false);
      return;
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={tone === "solid" ? "btn-solid px-3.5 py-1.5 text-[12px]" : "btn-outline px-3.5 py-1.5 text-[12px]"}
      >
        {busy ? "…" : label}
      </button>
      {error ? <span className="text-[11px] text-destructive">{error}</span> : null}
    </span>
  );
}
