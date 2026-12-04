"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INDUSTRY_OPTIONS } from "@/lib/constants";

type Props = {
  initial: {
    name: string;
    image: string | null;
    location: string | null;
    careerGoals: string | null;
    interests: string[];
    industries: string[];
  };
};

export default function AccountSettingsForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial.name,
    image: initial.image || "",
    location: initial.location || "",
    careerGoals: initial.careerGoals || "",
    interests: initial.interests,
    industries: initial.industries,
  });
  const [interestDraft, setInterestDraft] = useState("");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  function addInterest() {
    const value = interestDraft.trim();
    if (!value) return;
    if (!form.interests.includes(value)) setForm({ ...form, interests: [...form.interests, value] });
    setInterestDraft("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setError("");
    const payload: Record<string, unknown> = {
      name: form.name,
      image: form.image,
      location: form.location,
      careerGoals: form.careerGoals,
      interests: form.interests,
      industries: form.industries,
    };
    if (passwords.newPassword) {
      payload.currentPassword = passwords.currentPassword;
      payload.newPassword = passwords.newPassword;
    }
    const response = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Could not save your changes.");
      setStatus("idle");
      return;
    }
    setPasswords({ currentPassword: "", newPassword: "" });
    setStatus("saved");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-8">
      <section className="space-y-4">
        <div className="border-b border-line pb-2">
          <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">Personal details</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="account-name" className="label">
              Name
            </label>
            <input
              id="account-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="account-location" className="label">
              Location
            </label>
            <input
              id="account-location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City, Country"
              className="field"
            />
          </div>
        </div>
        <div>
          <label htmlFor="account-image" className="label">
            Profile picture URL
          </label>
          <input
            id="account-image"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="https://…"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="account-goals" className="label">
            Career goals
          </label>
          <textarea
            id="account-goals"
            rows={3}
            value={form.careerGoals}
            onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
            placeholder="What are you working towards over the next year or two?"
            className="field resize-none"
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-line pb-2">
          <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">Professional interests</p>
        </div>
        <div>
          <p className="label">Interests</p>
          <div className="flex flex-wrap gap-1.5">
            {form.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-surface px-2 py-1 text-[12px] text-ink-soft"
              >
                {interest}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, interests: form.interests.filter((item) => item !== interest) })}
                  className="text-ink-faint hover:text-ink"
                  aria-label={`Remove ${interest}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            value={interestDraft}
            onChange={(e) => setInterestDraft(e.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addInterest();
              }
            }}
            onBlur={addInterest}
            placeholder="Add an interest and press Enter"
            className="field mt-2"
          />
        </div>
        <div>
          <p className="label">Industries</p>
          <div className="flex flex-wrap gap-1.5">
            {INDUSTRY_OPTIONS.map((industry) => {
              const active = form.industries.includes(industry);
              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      industries: active
                        ? form.industries.filter((item) => item !== industry)
                        : [...form.industries, industry],
                    })
                  }
                  className={
                    active
                      ? "rounded-[2px] border border-ink bg-ink px-2.5 py-1 text-[12px] text-paper"
                      : "rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[12px] text-ink-soft hover:border-ink/30"
                  }
                >
                  {industry}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-line pb-2">
          <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">Password</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="current-password" className="label">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="new-password" className="label">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="field"
            />
          </div>
        </div>
        <p className="text-[11px] text-ink-faint">Leave both blank to keep your current password.</p>
      </section>

      {error ? (
        <p className="rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
          {error}
        </p>
      ) : null}
      {status === "saved" ? (
        <p className="rounded-[3px] border border-accent/30 bg-accent/[0.05] px-3 py-2 text-[12.5px] text-accent">
          Your account has been updated.
        </p>
      ) : null}

      <div className="flex items-center gap-3 border-t border-line pt-5">
        <button type="submit" disabled={status === "saving"} className="btn-solid">
          {status === "saving" ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
