"use client";

import { useState } from "react";
import { REPORT_REASONS } from "@/lib/constants";

export default function ReportDialog({ mentorId, signedIn }: { mentorId: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mentorId, reason, description }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Could not send the report.");
      setStatus("idle");
      return;
    }
    setStatus("sent");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[11px] text-ink-faint underline decoration-line underline-offset-4 hover:text-ink"
      >
        Report this profile
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 py-10 sm:items-center">
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute inset-0" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            className="relative w-full max-w-md rounded-[3px] border border-line bg-paper p-6 shadow-[0_24px_60px_rgba(23,22,20,0.18)]"
          >
            <div className="flex items-start justify-between">
              <h2 id="report-title" className="font-serif text-xl text-ink">
                Report a concern
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] uppercase tracking-[0.08em] text-ink-faint hover:text-ink"
              >
                Close
              </button>
            </div>

            {!signedIn ? (
              <p className="mt-4 text-[13px] leading-6 text-ink-soft">
                Please sign in to report a profile. Reports are reviewed by the directory team.
              </p>
            ) : status === "sent" ? (
              <p className="mt-4 text-[13px] leading-6 text-ink-soft">
                Thank you — the report has been logged and will be reviewed. We do not share reporter
                details with the mentor.
              </p>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="report-reason" className="label">
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="field"
                  >
                    {REPORT_REASONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="report-description" className="label">
                    What should we look at?
                  </label>
                  <textarea
                    id="report-description"
                    required
                    minLength={10}
                    maxLength={1500}
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="field resize-none"
                  />
                </div>
                {error ? <p className="text-[12.5px] text-destructive">{error}</p> : null}
                <button type="submit" disabled={status === "sending"} className="btn-solid w-full">
                  {status === "sending" ? "Sending…" : "Send report"}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
