"use client";

import { useState } from "react";
import { MENTORSHIP_STATUS_LABELS, VERIFICATION_LABELS } from "@/lib/constants";

type ResearchRecord = {
  id: string;
  name: string;
  headline: string;
  company: string | null;
  country: string | null;
  location: string | null;
  bio: string;
  professionalEmail: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  xUrl: string | null;
  githubUrl: string | null;
  contactFormUrl: string | null;
  contactSourceUrl: string | null;
  researchNotes: string | null;
  verification: string;
  mentorshipStatus: string;
};

function Field({
  label,
  name,
  value,
  onChange,
  rows,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const id = `research-${name}`;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {rows ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="field resize-y"
        />
      ) : (
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="field"
        />
      )}
    </div>
  );
}

export default function ResearchEditor({ record }: { record: ResearchRecord }) {
  const [form, setForm] = useState({
    name: record.name,
    headline: record.headline,
    company: record.company || "",
    country: record.country || "",
    location: record.location || "",
    bio: record.bio,
    professionalEmail: record.professionalEmail || "",
    linkedinUrl: record.linkedinUrl || "",
    websiteUrl: record.websiteUrl || "",
    xUrl: record.xUrl || "",
    githubUrl: record.githubUrl || "",
    contactFormUrl: record.contactFormUrl || "",
    contactSourceUrl: record.contactSourceUrl || "",
    researchNotes: record.researchNotes || "",
    verification: record.verification,
    mentorshipStatus: record.mentorshipStatus,
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function set(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "research_edit", id: record.id, ...form }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not save the record.");
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name" value={form.name} onChange={(value) => set("name", value)} />
        <Field label="Professional title" name="headline" value={form.headline} onChange={(value) => set("headline", value)} />
        <Field label="Current company" name="company" value={form.company} onChange={(value) => set("company", value)} />
        <Field label="Country" name="country" value={form.country} onChange={(value) => set("country", value)} />
        <Field label="Location" name="location" value={form.location} onChange={(value) => set("location", value)} />
        <div>
          <label htmlFor="research-verification" className="label">
            Verification status
          </label>
          <select
            id="research-verification"
            value={form.verification}
            onChange={(event) => set("verification", event.target.value)}
            className="field"
          >
            {Object.entries(VERIFICATION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="research-mentorship" className="label">
            Mentorship classification
          </label>
          <select
            id="research-mentorship"
            value={form.mentorshipStatus}
            onChange={(event) => set("mentorshipStatus", event.target.value)}
            className="field"
          >
            {Object.entries(MENTORSHIP_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Professional email" name="professionalEmail" value={form.professionalEmail} onChange={(value) => set("professionalEmail", value)} />
        <Field label="LinkedIn URL" name="linkedinUrl" value={form.linkedinUrl} onChange={(value) => set("linkedinUrl", value)} />
        <Field label="Website URL" name="websiteUrl" value={form.websiteUrl} onChange={(value) => set("websiteUrl", value)} />
        <Field label="X URL" name="xUrl" value={form.xUrl} onChange={(value) => set("xUrl", value)} />
        <Field label="GitHub URL" name="githubUrl" value={form.githubUrl} onChange={(value) => set("githubUrl", value)} />
        <Field label="Contact form URL" name="contactFormUrl" value={form.contactFormUrl} onChange={(value) => set("contactFormUrl", value)} />
      </div>
      <Field
        label="Source URL for contact details"
        name="contactSourceUrl"
        value={form.contactSourceUrl}
        onChange={(value) => set("contactSourceUrl", value)}
        placeholder="The public page each contact method was copied from"
      />

      <Field label="Biography" name="bio" value={form.bio} onChange={(value) => set("bio", value)} rows={7} />
      <Field
        label="Research notes"
        name="researchNotes"
        value={form.researchNotes}
        onChange={(value) => set("researchNotes", value)}
        rows={4}
      />

      {error ? <p className="text-[12.5px] text-destructive">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" disabled={busy} className="btn-solid">
          {busy ? "Saving…" : saved ? "Saved" : "Save record"}
        </button>
        <span className="text-[11px] text-ink-faint">
          Saving returns the record to the review queue. Verification and sources are never invented.
        </span>
      </div>
    </form>
  );
}
