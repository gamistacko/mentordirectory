"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AnnouncementForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "announcement", action: "create", message }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not publish the announcement.");
      return;
    }
    setMessage("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={2}
        placeholder="A short notice for the top of the homepage."
        className="field resize-none"
        required
        minLength={5}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-ink-faint">Publishing a new announcement replaces the current one.</p>
        <button type="submit" disabled={busy} className="btn-solid px-4 py-1.5 text-[12px]">
          {busy ? "…" : "Publish"}
        </button>
      </div>
      {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
    </form>
  );
}

export function PageEditor({
  slug,
  initialTitle,
  initialBody,
}: {
  slug: string;
  initialTitle: string;
  initialBody: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  async function save() {
    setStatus("saving");
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "page", slug, title, body }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Could not save the page.");
      setStatus("idle");
      return;
    }
    setStatus("saved");
    router.refresh();
  }

  return (
    <div className="rounded-[3px] border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">/{slug}</p>
        <button type="button" onClick={save} disabled={status === "saving"} className="btn-outline px-3 py-1 text-[11px]">
          {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : "Save page"}
        </button>
      </div>
      <input
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          setStatus("idle");
        }}
        className="field mt-3"
        aria-label="Page title"
      />
      <textarea
        value={body}
        onChange={(event) => {
          setBody(event.target.value);
          setStatus("idle");
        }}
        rows={6}
        className="field mt-2 resize-y font-mono text-[12px] leading-6"
        aria-label="Page body"
      />
      {error ? <p className="mt-2 text-[12px] text-destructive">{error}</p> : null}
    </div>
  );
}
