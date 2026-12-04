"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SuggestMentorForm({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({
    personName: "",
    title: "",
    company: "",
    profileUrl: "",
    website: "",
    expertise: "",
    reason: "",
    extra: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  function set(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!signedIn) {
      router.push("/signin?next=/suggest-mentor");
      return;
    }
    setStatus("sending");
    setError("");
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      if (response.status === 401) {
        router.push("/signin?next=/suggest-mentor");
        return;
      }
      setError(data.error || "Could not send the suggestion.");
      setStatus("idle");
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="rounded-[3px] border border-line bg-surface p-8 text-center">
        <p className="font-serif text-2xl text-ink">Thank you — this is now in the review queue</p>
        <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-6 text-ink-soft">
          A directory editor reads every suggestion. We do not publish a profile, or contact anyone,
          without their agreement. If the suggestion is a good fit, we will reach out to them first.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => router.push("/mentors")} className="btn-solid">
            Browse the directory
          </button>
          <button
            type="button"
            onClick={() => {
              setForm({
                personName: "",
                title: "",
                company: "",
                profileUrl: "",
                website: "",
                expertise: "",
                reason: "",
                extra: "",
              });
              setStatus("idle");
            }}
            className="btn-outline"
          >
            Suggest someone else
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="personName" className="label">
            Person&rsquo;s name
          </label>
          <input
            id="personName"
            required
            minLength={2}
            value={form.personName}
            onChange={(e) => set("personName", e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="title" className="label">
            Professional title
          </label>
          <input
            id="title"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Head of Engineering, Northwind"
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="label">
            Company
          </label>
          <input id="company" value={form.company} onChange={(e) => set("company", e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="expertise" className="label">
            Relevant expertise
          </label>
          <input
            id="expertise"
            value={form.expertise}
            onChange={(e) => set("expertise", e.target.value)}
            placeholder="Distributed systems, hiring"
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profileUrl" className="label">
            LinkedIn or professional profile
          </label>
          <input
            id="profileUrl"
            value={form.profileUrl}
            onChange={(e) => set("profileUrl", e.target.value)}
            placeholder="https://…"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="website" className="label">
            Website
          </label>
          <input
            id="website"
            value={form.website}
            onChange={(e) => set("website", e.target.value)}
            placeholder="https://…"
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="reason" className="label">
          Why should this person be included?
        </label>
        <textarea
          id="reason"
          required
          minLength={20}
          rows={4}
          value={form.reason}
          onChange={(e) => set("reason", e.target.value)}
          placeholder="What have they done that would be useful to someone starting out?"
          className="field resize-none"
        />
      </div>

      <div>
        <label htmlFor="extra" className="label">
          Anything else we should know?
        </label>
        <textarea
          id="extra"
          rows={3}
          value={form.extra}
          onChange={(e) => set("extra", e.target.value)}
          className="field resize-none"
        />
      </div>

      {error ? (
        <p className="rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="max-w-sm text-[11px] leading-5 text-ink-faint">
          Suggestions are reviewed by hand. Suggested individuals are never listed without their
          consent, and no one is told who suggested them.
        </p>
        <button type="submit" disabled={status === "sending"} className="btn-accent shrink-0">
          {status === "sending" ? "Sending…" : signedIn ? "Submit suggestion" : "Sign in to submit"}
        </button>
      </div>
    </form>
  );
}
