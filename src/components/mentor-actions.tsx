"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { COMMUNICATION_METHODS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type MentorSummary = {
  id: string;
  name: string;
  acceptingRequests: boolean;
  profileType: string;
};

export default function MentorActions({
  mentor,
  signedIn,
  initialSaved,
}: {
  mentor: MentorSummary;
  signedIn: boolean;
  initialSaved: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [savingSave, setSavingSave] = useState(false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ introduction: "", guidance: "", reason: "", method: COMMUNICATION_METHODS[0] });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  async function toggleSave() {
    if (!signedIn) {
      router.push(`/signin?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setSavingSave(true);
    const response = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mentorId: mentor.id }),
    });
    setSavingSave(false);
    if (response.ok) {
      const data = (await response.json()) as { saved?: boolean };
      setSaved(Boolean(data.saved));
      router.refresh();
    }
  }

  function openRequest() {
    if (!signedIn) {
      router.push(`/signin?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mentorId: mentor.id, ...form }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Something went wrong. Please try again.");
      setStatus("idle");
      return;
    }
    setStatus("sent");
  }

  return (
    <>
      <div className="rounded-[3px] border border-line bg-surface p-5">
        <p className="eyebrow">Mentorship</p>
        <p className="mt-2 text-[13px] leading-6 text-ink-soft">
          {mentor.profileType === "POTENTIAL"
            ? "This profile is in the directory because their experience is worth approaching, though they have not formally offered mentorship."
            : mentor.acceptingRequests
              ? "Currently open to thoughtful mentorship requests."
              : "Not accepting new requests at the moment, but you can save this profile for later."}
        </p>
        <button type="button" onClick={openRequest} className="btn-accent mt-4 w-full">
          Request Mentorship
        </button>
        <button
          type="button"
          onClick={toggleSave}
          disabled={savingSave}
          className={cn("btn-outline mt-2 w-full", saved && "border-accent/40 text-accent")}
        >
          {saved ? "Saved to your list" : "Save this mentor"}
        </button>
        <p className="mt-3 text-[11px] leading-5 text-ink-faint">
          Requests are sent through the directory. Private contact details are never shown.
        </p>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10 sm:items-center">
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute inset-0" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            className="relative w-full max-w-xl rounded-[3px] border border-line bg-paper shadow-[0_24px_60px_rgba(23,22,20,0.18)]"
          >
            <div className="flex items-start justify-between border-b border-line px-6 py-5">
              <div>
                <p className="eyebrow">Mentorship request</p>
                <h2 id="request-title" className="mt-2 font-serif text-xl text-ink">
                  Write to {mentor.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] uppercase tracking-[0.08em] text-ink-faint hover:text-ink"
              >
                Close
              </button>
            </div>

            {status === "sent" ? (
              <div className="px-6 py-10 text-center">
                <p className="font-serif text-2xl text-ink">Your request is on its way</p>
                <p className="mx-auto mt-3 max-w-sm text-[13.5px] leading-6 text-ink-soft">
                  {mentor.name} will see it in their mentor dashboard. You can follow its status from
                  your own dashboard at any time.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/dashboard/requests");
                  }}
                  className="btn-solid mt-6"
                >
                  View my requests
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4 px-6 py-5">
                <div>
                  <label htmlFor="introduction" className="label">
                    Short introduction
                  </label>
                  <textarea
                    id="introduction"
                    required
                    minLength={20}
                    maxLength={1200}
                    rows={3}
                    value={form.introduction}
                    onChange={(event) => setForm({ ...form, introduction: event.target.value })}
                    placeholder="Who you are, and where you are in your career."
                    className="field resize-none"
                  />
                </div>
                <div>
                  <label htmlFor="guidance" className="label">
                    What would you like guidance with?
                  </label>
                  <textarea
                    id="guidance"
                    required
                    minLength={20}
                    maxLength={1200}
                    rows={3}
                    value={form.guidance}
                    onChange={(event) => setForm({ ...form, guidance: event.target.value })}
                    placeholder="A specific question or decision you are working through."
                    className="field resize-none"
                  />
                </div>
                <div>
                  <label htmlFor="reason" className="label">
                    Why this mentor?
                  </label>
                  <textarea
                    id="reason"
                    required
                    minLength={20}
                    maxLength={1200}
                    rows={3}
                    value={form.reason}
                    onChange={(event) => setForm({ ...form, reason: event.target.value })}
                    placeholder="What in their background made you write to them specifically."
                    className="field resize-none"
                  />
                </div>
                <div>
                  <label htmlFor="method" className="label">
                    Preferred communication method
                  </label>
                  <select
                    id="method"
                    value={form.method}
                    onChange={(event) => setForm({ ...form, method: event.target.value })}
                    className="field"
                  >
                    {COMMUNICATION_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                {error ? (
                  <p className="rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
                    {error}
                  </p>
                ) : null}

                <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                  <p className="text-[11px] leading-4 text-ink-faint">
                    Be specific. Requests that read as templates are usually declined.
                  </p>
                  <button type="submit" disabled={status === "sending"} className="btn-accent shrink-0">
                    {status === "sending" ? "Sending…" : "Send request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
