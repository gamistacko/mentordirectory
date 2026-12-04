"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function AdminActionButton({
  label,
  payload,
  tone = "outline",
  confirmText,
}: {
  label: string;
  payload: Record<string, unknown>;
  tone?: "outline" | "solid" | "danger" | "quiet";
  confirmText?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Action failed.");
      setBusy(false);
      return;
    }
    setBusy(false);
    router.refresh();
  }

  const styles = {
    outline: "border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-soft hover:border-ink/30 hover:text-ink",
    solid: "bg-ink px-2.5 py-1 text-[11px] text-paper hover:bg-accent",
    danger: "border border-destructive/30 bg-surface px-2.5 py-1 text-[11px] text-destructive hover:bg-destructive/5",
    quiet: "px-1.5 py-1 text-[11px] text-ink-faint hover:text-ink",
  };

  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={cn("rounded-[2px] transition-colors disabled:opacity-50", styles[tone])}
      >
        {busy ? "…" : label}
      </button>
      {error ? <span className="text-[10px] text-destructive">{error}</span> : null}
    </span>
  );
}
