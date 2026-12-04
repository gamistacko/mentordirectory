"use client";

import { useState } from "react";
import { CORRECTION_REQUEST_TYPES, REPORT_REASONS } from "@/lib/constants";

export default function ReportDialog({ mentorId, signedIn }: { mentorId: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [requestType, setRequestType] = useState("Correction");
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [email, setEmail] = useState("");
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
      body: JSON.stringify({
        mentorId,
        requestType,
        reason,
        description,
        reporterEmail: email || undefined,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Could not send the request.");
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
        Request a correction or removal
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 py-10 sm:items-center">
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute inset-0" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            className="relative w-full max-w-md rounded-xl border border-line bg-paper p-6 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-start justify-between">
              <h2 id="report-title" className="font-serif text-xl text-ink">
                Correction or removal
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] uppercase tracking-[0.08em] text-ink-faint hover:text-ink"
              >
                Close
              </button>
            </div>

            {status === "sent" ? (
              <p className="mt-4 text-[13px] leading-6 text-ink-soft">
                Thank you. Your request has been logged for review. We do not share requester
                details publicly.
              </p>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="request-type" className="label">
                    Request type
                  </label>
                  <select
                    id="request-type"
                    value={requestType}
                    onChange={(event) => setRequestType(event.target.value)}
                    className="field"
                  >
                    {["Correction", "Removal request", "Other concern"].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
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
                {!signedIn ? (
                  <div>
                    <label htmlFor="report-email" className="label">
                      Your email (so we can reply)
                    </label>
                    <input
                      id="report-email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="field"
                      placeholder="you@example.com"
                    />
                    <p className="mt-1 text-[10px] leading-4 text-ink-faint">
                      Only used to follow up on this request. It is not published.
                    </p>
                  </div>
                ) : null}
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
                  {status === "sending" ? "Sending…" : "Send request"}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
