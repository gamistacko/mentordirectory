"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { EXPERTISE_SUGGESTIONS, INDUSTRY_OPTIONS, ROLE_OPTIONS } from "@/lib/constants";

export type MentorFormInitial = {
  name: string;
  headline: string;
  company: string | null;
  location: string | null;
  photoUrl: string | null;
  bio: string;
  roles: string[];
  industries: string[];
  yearsExperience: number;
  expertise: string[];
  helpTopics: string[];
  menteePreferences: string | null;
  format: string[];
  mentorshipType: string;
  availability: string;
  acceptingRequests: boolean;
  profileType: string;
  status: string;
  links: Record<string, string>;
  experiences: {
    position: string;
    company: string;
    startYear: number | null;
    endYear: number | null;
    current: boolean;
    description: string | null;
  }[];
  educations: {
    institution: string;
    qualification: string;
    field: string | null;
    startYear: number | null;
    endYear: number | null;
  }[];
  achievements: { title: string; description: string | null; year: number | null }[];
};

type ExperienceRow = {
  position: string;
  company: string;
  startYear: string;
  endYear: string;
  current: boolean;
  description: string;
};

const STEPS = [
  { id: "personal", label: "Personal", hint: "Name, headline, where you are" },
  { id: "background", label: "Background", hint: "Biography and fields" },
  { id: "expertise", label: "Expertise", hint: "What you know, what you can help with" },
  { id: "history", label: "Experience", hint: "Roles, education, achievements" },
  { id: "mentorship", label: "Mentorship", hint: "Availability and format" },
  { id: "links", label: "Links", hint: "Where else you can be found" },
  { id: "review", label: "Review", hint: "Consent and publishing" },
];

const DRAFT_KEY = "mentor-directory-profile-draft";

export default function MentorProfileForm({
  mode,
  defaultName,
  initial,
}: {
  mode: "create" | "edit";
  defaultName: string;
  initial?: MentorFormInitial | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    name: initial?.name || defaultName || "",
    headline: initial?.headline || "",
    company: initial?.company || "",
    location: initial?.location || "",
    photoUrl: initial?.photoUrl || "",
    bio: initial?.bio || "",
    roles: initial?.roles || [],
    industries: initial?.industries || [],
    yearsExperience: initial ? String(initial.yearsExperience) : "",
    expertise: initial?.expertise || [],
    helpTopics: initial?.helpTopics || [],
    menteePreferences: initial?.menteePreferences || "",
    format: initial?.format || ["REMOTE"],
    mentorshipType: initial?.mentorshipType || "FREE",
    availability: initial?.availability || "OPEN",
    acceptingRequests: initial?.acceptingRequests ?? true,
    profileType: initial?.profileType || "OPEN",
    links: (initial?.links || {}) as Record<string, string>,
    experiences: (initial?.experiences || []).map((row) => ({
      position: row.position,
      company: row.company,
      startYear: row.startYear ? String(row.startYear) : "",
      endYear: row.endYear ? String(row.endYear) : "",
      current: row.current,
      description: row.description || "",
    })) as ExperienceRow[],
    educations: (initial?.educations || []).map((row) => ({
      institution: row.institution,
      qualification: row.qualification,
      field: row.field || "",
      startYear: row.startYear ? String(row.startYear) : "",
      endYear: row.endYear ? String(row.endYear) : "",
    })),
    achievements: (initial?.achievements || []).map((row) => ({
      title: row.title,
      description: row.description || "",
      year: row.year ? String(row.year) : "",
    })),
    consent: mode === "edit",
    intent: initial?.status === "PUBLISHED" ? "publish" : "review",
  });

  // Restore an unfinished draft when creating a profile.
  useEffect(() => {
    if (mode !== "create") return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      setForm((current) => ({ ...current, ...draft, consent: false }));
    } catch {
      /* ignore a malformed draft */
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== "create") return;
    const timeout = setTimeout(() => {
      try {
        const { consent, ...rest } = form;
        localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      } catch {
        /* storage may be unavailable */
      }
    }, 600);
    return () => clearTimeout(timeout);
  }, [form, mode]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function toggleInList(key: "roles" | "industries" | "format", value: string) {
    const list = form[key];
    set(key, (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]) as never);
  }

  function validateStep(index: number): string {
    if (index === 0) {
      if (form.name.trim().length < 2) return "Please enter your full name.";
      if (form.headline.trim().length < 6) return "Add a professional headline, e.g. “Principal Engineer, Northwind”.";
    }
    if (index === 1) {
      if (form.bio.trim().length < 80)
        return "Write at least a short paragraph (80 characters) about your background.";
      if (form.industries.length === 0) return "Choose at least one industry.";
    }
    if (index === 2 && form.expertise.length === 0) {
      return "Add at least one area of expertise.";
    }
    return "";
  }

  function next() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setError("");
    setStep((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    for (let index = 0; index < 3; index++) {
      const message = validateStep(index);
      if (message) {
        setStep(index);
        setError(message);
        return;
      }
    }
    if (mode === "create" && !form.consent) {
      setError("Please confirm that the information is accurate before publishing.");
      return;
    }

    setBusy(true);
    setError("");
    const payload = {
      name: form.name,
      headline: form.headline,
      company: form.company,
      location: form.location,
      photoUrl: form.photoUrl,
      bio: form.bio,
      roles: form.roles,
      industries: form.industries,
      yearsExperience: Number(form.yearsExperience) || 0,
      expertise: form.expertise,
      helpTopics: form.helpTopics,
      menteePreferences: form.menteePreferences,
      format: form.format,
      mentorshipType: form.mentorshipType,
      availability: form.availability,
      acceptingRequests: form.acceptingRequests,
      profileType: form.profileType,
      links: form.links,
      intent: form.intent,
      experiences: form.experiences
        .filter((row) => row.position.trim() && row.company.trim())
        .map((row) => ({
          position: row.position,
          company: row.company,
          startYear: row.startYear ? Number(row.startYear) : null,
          endYear: row.endYear ? Number(row.endYear) : null,
          current: row.current,
          description: row.description,
        })),
      educations: form.educations
        .filter((row) => row.institution.trim() && row.qualification.trim())
        .map((row) => ({
          institution: row.institution,
          qualification: row.qualification,
          field: row.field,
          startYear: row.startYear ? Number(row.startYear) : null,
          endYear: row.endYear ? Number(row.endYear) : null,
        })),
      achievements: form.achievements
        .filter((row) => row.title.trim())
        .map((row) => ({
          title: row.title,
          description: row.description,
          year: row.year ? Number(row.year) : null,
        })),
    };

    const response = await fetch("/api/mentor-profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; slug?: string };
    setBusy(false);

    if (!response.ok) {
      setError(data.error || "Could not save the profile.");
      return;
    }

    if (mode === "create") {
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      router.push("/mentor-dashboard?welcome=1");
    } else {
      setSaved(true);
      router.refresh();
    }
  }

  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[228px_1fr] lg:gap-12">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">Profile sections</p>
        <ol className="mt-4 space-y-0.5">
          {STEPS.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (index <= step || !validateStep(step)) {
                    setError("");
                    setStep(index);
                  }
                }}
                className={cn(
                  "flex w-full items-baseline gap-2.5 rounded-[2px] px-2 py-2 text-left transition-colors",
                  index === step ? "bg-surface text-ink" : "text-ink-soft hover:bg-surface/70 hover:text-ink",
                )}
              >
                <span className={cn("font-mono text-[10px]", index === step ? "text-accent" : "text-ink-faint")}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-[13px]">{item.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-5 border-t border-line pt-4">
          <div className="h-0.5 w-full bg-line">
            <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-2xs uppercase tracking-[0.08em] text-ink-faint">
            {progress}% complete
          </p>
        </div>
      </aside>

      <div>
        <div className="border-b border-line pb-4">
          <p className="eyebrow">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="mt-2 font-serif text-[26px] leading-tight text-ink">{STEPS[step].label}</h2>
          <p className="mt-1 text-[13px] text-ink-soft">{STEPS[step].hint}</p>
        </div>

        <div className="mt-6 space-y-5">
          {step === 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="label">
                    Full name
                  </label>
                  <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="field" />
                </div>
                <div>
                  <label htmlFor="location" className="label">
                    Location
                  </label>
                  <input
                    id="location"
                    value={form.location}
                    onChange={(e) => set("location", e.target.value)}
                    placeholder="City, Country"
                    className="field"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="headline" className="label">
                  Professional headline
                </label>
                <input
                  id="headline"
                  value={form.headline}
                  onChange={(e) => set("headline", e.target.value)}
                  placeholder="Principal Engineer, Northwind Systems"
                  className="field"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="company" className="label">
                    Company or organisation
                  </label>
                  <input
                    id="company"
                    value={form.company}
                    onChange={(e) => set("company", e.target.value)}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="years" className="label">
                    Years of experience
                  </label>
                  <input
                    id="years"
                    type="number"
                    min={0}
                    max={60}
                    value={form.yearsExperience}
                    onChange={(e) => set("yearsExperience", e.target.value)}
                    className="field"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="photo" className="label">
                  Profile photograph URL (optional)
                </label>
                <input
                  id="photo"
                  value={form.photoUrl}
                  onChange={(e) => set("photoUrl", e.target.value)}
                  placeholder="https://…"
                  className="field"
                />
                <p className="mt-1.5 text-[11px] leading-5 text-ink-faint">
                  Without a photograph we use a typographic monogram, which suits the directory.
                </p>
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div>
                <label htmlFor="bio" className="label">
                  Biography
                </label>
                <textarea
                  id="bio"
                  rows={7}
                  value={form.bio}
                  onChange={(e) => set("bio", e.target.value)}
                  placeholder="Your professional background, what you have built, and what you can realistically help someone with."
                  className="field resize-none"
                />
                <p className="mt-1.5 text-[11px] text-ink-faint">{form.bio.length} characters · 80 minimum</p>
              </div>
              <div>
                <p className="label">Industries</p>
                <div className="flex flex-wrap gap-1.5">
                  {INDUSTRY_OPTIONS.map((industry) => (
                    <button
                      key={industry}
                      type="button"
                      onClick={() => toggleInList("industries", industry)}
                      className={cn(
                        "rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors",
                        form.industries.includes(industry)
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-surface text-ink-soft hover:border-ink/30",
                      )}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="label">Professional roles</p>
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleInList("roles", role)}
                      className={cn(
                        "rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors",
                        form.roles.includes(role)
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-surface text-ink-soft hover:border-ink/30",
                      )}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <TagField
                label="Areas of expertise"
                value={form.expertise}
                onChange={(value) => set("expertise", value)}
                suggestions={EXPERTISE_SUGGESTIONS}
                placeholder="e.g. Distributed Systems"
              />
              <TagField
                label="What you can help with"
                value={form.helpTopics}
                onChange={(value) => set("helpTopics", value)}
                suggestions={[]}
                placeholder="e.g. Preparing for a staff engineer role"
              />
              <div>
                <label htmlFor="mentee" className="label">
                  Who you are willing to mentor
                </label>
                <textarea
                  id="mentee"
                  rows={3}
                  value={form.menteePreferences}
                  onChange={(e) => set("menteePreferences", e.target.value)}
                  placeholder="Be specific — this helps the right people find you."
                  className="field resize-none"
                />
              </div>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Repeater
                title="Professional experience"
                rows={form.experiences}
                onAdd={() =>
                  set("experiences", [
                    ...form.experiences,
                    { position: "", company: "", startYear: "", endYear: "", current: false, description: "" },
                  ])
                }
                onRemove={(index) => set("experiences", form.experiences.filter((_, i) => i !== index))}
                render={(row, index) => (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        placeholder="Position"
                        value={row.position}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[index] = { ...row, position: e.target.value };
                          set("experiences", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="Company"
                        value={row.company}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[index] = { ...row, company: e.target.value };
                          set("experiences", next);
                        }}
                        className="field"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        placeholder="Start year"
                        inputMode="numeric"
                        value={row.startYear}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[index] = { ...row, startYear: e.target.value };
                          set("experiences", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="End year"
                        inputMode="numeric"
                        disabled={row.current}
                        value={row.current ? "" : row.endYear}
                        onChange={(e) => {
                          const next = [...form.experiences];
                          next[index] = { ...row, endYear: e.target.value };
                          set("experiences", next);
                        }}
                        className="field disabled:bg-paper"
                      />
                      <label className="flex items-center gap-2 text-[12px] text-ink-soft">
                        <input
                          type="checkbox"
                          checked={row.current}
                          onChange={(e) => {
                            const next = [...form.experiences];
                            next[index] = { ...row, current: e.target.checked };
                            set("experiences", next);
                          }}
                          className="h-3.5 w-3.5 accent-[#1F4A3D]"
                        />
                        Current role
                      </label>
                    </div>
                    <textarea
                      placeholder="What did you do there? One or two sentences."
                      rows={2}
                      value={row.description}
                      onChange={(e) => {
                        const next = [...form.experiences];
                        next[index] = { ...row, description: e.target.value };
                        set("experiences", next);
                      }}
                      className="field resize-none"
                    />
                  </>
                )}
              />

              <Repeater
                title="Education and qualifications"
                rows={form.educations}
                onAdd={() =>
                  set("educations", [
                    ...form.educations,
                    { institution: "", qualification: "", field: "", startYear: "", endYear: "" },
                  ])
                }
                onRemove={(index) => set("educations", form.educations.filter((_, i) => i !== index))}
                render={(row, index) => (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        placeholder="Institution"
                        value={row.institution}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[index] = { ...row, institution: e.target.value };
                          set("educations", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="Degree or qualification"
                        value={row.qualification}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[index] = { ...row, qualification: e.target.value };
                          set("educations", next);
                        }}
                        className="field"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        placeholder="Field of study"
                        value={row.field}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[index] = { ...row, field: e.target.value };
                          set("educations", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="From"
                        inputMode="numeric"
                        value={row.startYear}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[index] = { ...row, startYear: e.target.value };
                          set("educations", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="To"
                        inputMode="numeric"
                        value={row.endYear}
                        onChange={(e) => {
                          const next = [...form.educations];
                          next[index] = { ...row, endYear: e.target.value };
                          set("educations", next);
                        }}
                        className="field"
                      />
                    </div>
                  </>
                )}
              />

              <Repeater
                title="Achievements"
                rows={form.achievements}
                onAdd={() => set("achievements", [...form.achievements, { title: "", description: "", year: "" }])}
                onRemove={(index) => set("achievements", form.achievements.filter((_, i) => i !== index))}
                render={(row, index) => (
                  <>
                    <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
                      <input
                        placeholder="Achievement, project, or award"
                        value={row.title}
                        onChange={(e) => {
                          const next = [...form.achievements];
                          next[index] = { ...row, title: e.target.value };
                          set("achievements", next);
                        }}
                        className="field"
                      />
                      <input
                        placeholder="Year"
                        inputMode="numeric"
                        value={row.year}
                        onChange={(e) => {
                          const next = [...form.achievements];
                          next[index] = { ...row, year: e.target.value };
                          set("achievements", next);
                        }}
                        className="field"
                      />
                    </div>
                    <textarea
                      placeholder="Why it mattered (optional)"
                      rows={2}
                      value={row.description}
                      onChange={(e) => {
                        const next = [...form.achievements];
                        next[index] = { ...row, description: e.target.value };
                        set("achievements", next);
                      }}
                      className="field resize-none"
                    />
                  </>
                )}
              />
            </>
          ) : null}

          {step === 4 ? (
            <>
              <div>
                <p className="label">How you appear in the directory</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    {
                      value: "OPEN",
                      title: "Open mentor",
                      body: "I welcome mentorship requests and want to be approached.",
                    },
                    {
                      value: "POTENTIAL",
                      title: "Potential mentor",
                      body: "I am listed for my experience; requests are welcome but not actively solicited.",
                    },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => set("profileType", option.value)}
                      className={cn(
                        "rounded-[3px] border p-4 text-left transition-colors",
                        form.profileType === option.value
                          ? "border-ink bg-surface"
                          : "border-line bg-surface/50 hover:border-ink/25",
                      )}
                    >
                      <span className="block text-[13.5px] text-ink">{option.title}</span>
                      <span className="mt-1 block text-[12px] leading-5 text-ink-soft">{option.body}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="availability" className="label">
                    Availability
                  </label>
                  <select
                    id="availability"
                    value={form.availability}
                    onChange={(e) => set("availability", e.target.value)}
                    className="field"
                  >
                    <option value="OPEN">Open to requests</option>
                    <option value="SELECTIVE">Selective</option>
                    <option value="UNAVAILABLE">Not available right now</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="type" className="label">
                    Guidance offered
                  </label>
                  <select
                    id="type"
                    value={form.mentorshipType}
                    onChange={(e) => set("mentorshipType", e.target.value)}
                    className="field"
                  >
                    <option value="FREE">Free guidance</option>
                    <option value="PAID">Paid mentorship</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="label">Format</p>
                <div className="flex gap-2">
                  {[
                    { value: "REMOTE", label: "Remote" },
                    { value: "IN_PERSON", label: "In person" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleInList("format", option.value)}
                      className={cn(
                        "rounded-[2px] border px-3 py-1.5 text-[12px] transition-colors",
                        form.format.includes(option.value)
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-surface text-ink-soft hover:border-ink/30",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <input
                  type="checkbox"
                  checked={form.acceptingRequests}
                  onChange={(e) => set("acceptingRequests", e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#1F4A3D]"
                />
                I am currently accepting mentorship requests
              </label>
            </>
          ) : null}

          {step === 5 ? (
            <div className="space-y-4">
              {[
                { key: "linkedin", label: "LinkedIn" },
                { key: "website", label: "Personal website" },
                { key: "company", label: "Company website" },
                { key: "github", label: "GitHub" },
                { key: "x", label: "X" },
                { key: "other", label: "Other professional profile" },
              ].map((link) => (
                <div key={link.key}>
                  <label htmlFor={`link-${link.key}`} className="label">
                    {link.label}
                  </label>
                  <input
                    id={`link-${link.key}`}
                    value={form.links[link.key] || ""}
                    onChange={(e) => set("links", { ...form.links, [link.key]: e.target.value })}
                    placeholder="https://…"
                    className="field"
                  />
                </div>
              ))}
              <p className="text-[11px] leading-5 text-ink-faint">
                Links are shown on your public profile. Your email address never is.
              </p>
            </div>
          ) : null}

          {step === 6 ? (
            <div className="space-y-5">
              <div className="rounded-[3px] border border-line bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-[20px] text-ink">{form.name || "Your name"}</p>
                    <p className="mt-1 text-[13px] text-ink-soft">{form.headline || "Your headline"}</p>
                    <p className="mt-1 text-2xs uppercase tracking-[0.08em] text-ink-faint">
                      {[form.company, form.location].filter(Boolean).join(" · ") || "Company · Location"}
                    </p>
                  </div>
                  <span className="rounded-[2px] border border-line px-2 py-0.5 text-2xs uppercase tracking-[0.08em] text-ink-soft">
                    {form.profileType === "POTENTIAL" ? "Potential mentor" : "Open mentor"}
                  </span>
                </div>
                <p className="mt-4 line-clamp-4 text-[13px] leading-6 text-ink-soft">{form.bio || "Your biography"}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {form.expertise.slice(0, 4).map((tag) => (
                    <span key={tag} className="rounded-[2px] border border-line px-1.5 py-0.5 text-2xs text-ink-soft">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="label">Publishing</p>
                <div className="grid gap-2">
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-[3px] border p-4",
                      form.intent === "review" ? "border-ink bg-surface" : "border-line bg-surface/50",
                    )}
                  >
                    <input
                      type="radio"
                      name="intent"
                      checked={form.intent === "review"}
                      onChange={() => set("intent", "review")}
                      className="mt-0.5 accent-[#1F4A3D]"
                    />
                    <span>
                      <span className="block text-[13.5px] text-ink">Submit for review</span>
                      <span className="mt-0.5 block text-[12px] leading-5 text-ink-soft">
                        A directory editor checks the profile before it appears publicly. Usually within two
                        working days.
                      </span>
                    </span>
                  </label>
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-[3px] border p-4",
                      form.intent === "draft" ? "border-ink bg-surface" : "border-line bg-surface/50",
                    )}
                  >
                    <input
                      type="radio"
                      name="intent"
                      checked={form.intent === "draft"}
                      onChange={() => set("intent", "draft")}
                      className="mt-0.5 accent-[#1F4A3D]"
                    />
                    <span>
                      <span className="block text-[13.5px] text-ink">Save as draft</span>
                      <span className="mt-0.5 block text-[12px] leading-5 text-ink-soft">
                        Nothing is published. You can finish it later from your mentor dashboard.
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-[3px] border border-line bg-surface p-4 text-[12.5px] leading-5 text-ink-soft">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#1F4A3D]"
                />
                I confirm that this information is accurate, that it is about me, and that I consent to
                it being published in the public directory.
              </label>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="mt-5 rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p className="mt-5 rounded-[3px] border border-accent/30 bg-accent/[0.05] px-3 py-2 text-[12.5px] text-accent">
            Changes saved. Your profile has been updated.
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <button type="button" onClick={back} disabled={step === 0} className="btn-quiet">
            ← Back
          </button>
          <div className="flex items-center gap-2">
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={next} className="btn-solid">
                Continue
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={busy} className="btn-accent">
                {busy
                  ? "Saving…"
                  : mode === "create"
                    ? form.intent === "draft"
                      ? "Save draft"
                      : "Submit profile"
                    : "Save changes"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TagField({
  label,
  value,
  onChange,
  suggestions,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const tag = raw.trim().replace(/,+$/, "");
    if (!tag) return;
    if (!value.some((item) => item.toLowerCase() === tag.toLowerCase())) onChange([...value, tag]);
    setDraft("");
  }

  return (
    <div>
      <p className="label">{label}</p>
      <div className="rounded-[3px] border border-line bg-surface p-2">
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-[2px] border border-line bg-paper px-2 py-1 text-[12px] text-ink-soft"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== tag))}
                aria-label={`Remove ${tag}`}
                className="text-ink-faint hover:text-ink"
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                add(draft);
              }
              if (event.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            onBlur={() => add(draft)}
            placeholder={value.length ? "Add another…" : placeholder}
            className="min-w-[140px] flex-1 border-0 bg-transparent px-1 py-1 text-[13px] text-ink outline-none placeholder:text-ink-faint/70"
          />
        </div>
      </div>
      {suggestions.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions
            .filter((item) => !value.some((tag) => tag.toLowerCase() === item.toLowerCase()))
            .slice(0, 8)
            .map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => add(item)}
                className="rounded-[2px] border border-dashed border-line px-2 py-0.5 text-[11px] text-ink-faint transition-colors hover:border-ink/30 hover:text-ink"
              >
                + {item}
              </button>
            ))}
        </div>
      ) : null}
      <p className="mt-1.5 text-[11px] text-ink-faint">Press Enter to add each one.</p>
    </div>
  );
}

function Repeater<T>({
  title,
  rows,
  onAdd,
  onRemove,
  render,
}: {
  title: string;
  rows: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  render: (row: T, index: number) => React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="label mb-0">{title}</p>
        <button type="button" onClick={onAdd} className="text-[12px] text-accent hover:underline">
          + Add
        </button>
      </div>
      <div className="mt-2 space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-[3px] border border-dashed border-line px-3 py-4 text-center text-[12px] text-ink-faint">
            Nothing added yet.
          </p>
        ) : null}
        {rows.map((row, index) => (
          <div key={index} className="space-y-2.5 rounded-[3px] border border-line bg-surface p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-ink-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="text-[11px] text-ink-faint hover:text-destructive"
              >
                Remove
              </button>
            </div>
            {render(row, index)}
          </div>
        ))}
      </div>
    </div>
  );
}
