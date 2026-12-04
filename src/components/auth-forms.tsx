"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function homeFor(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "MENTOR") return "/mentor-dashboard";
  return "/dashboard";
}

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; role?: string };
    if (!response.ok) {
      setError(data.error || "Could not sign in.");
      setBusy(false);
      return;
    }
    const target = next && next.startsWith("/") ? next : homeFor(data.role || "USER");
    router.push(target);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
        />
      </div>
      {error ? (
        <p className="rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="btn-solid w-full">
        {busy ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [intent, setIntent] = useState<"SEEKER" | "MENTOR">("SEEKER");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, intent }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; role?: string };
    if (!response.ok) {
      setError(data.error || "Could not create the account.");
      setBusy(false);
      return;
    }
    const target =
      intent === "MENTOR" ? "/join-as-mentor" : next && next.startsWith("/") ? next : homeFor(data.role || "USER");
    router.push(target);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">
          Full name
        </label>
        <input
          id="name"
          required
          minLength={2}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field"
        />
        <p className="mt-1.5 text-[11px] text-ink-faint">At least eight characters.</p>
      </div>

      <fieldset>
        <legend className="label">I am here to</legend>
        <div className="grid grid-cols-2 overflow-hidden rounded-[3px] border border-line">
          {[
            { value: "SEEKER" as const, label: "Find a mentor" },
            { value: "MENTOR" as const, label: "Be discoverable" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setIntent(option.value)}
              className={
                intent === option.value
                  ? "border-r border-line bg-ink py-2.5 text-[12px] font-medium text-paper last:border-r-0"
                  : "border-r border-line bg-surface py-2.5 text-[12px] text-ink-soft last:border-r-0 hover:bg-paper"
              }
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p className="rounded-[3px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="btn-solid w-full">
        {busy ? "Creating account…" : "Create Account"}
      </button>
      <p className="text-[11px] leading-5 text-ink-faint">
        By creating an account you agree to the{" "}
        <a href="/terms" className="underline decoration-line underline-offset-2 hover:text-ink">
          terms of service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline decoration-line underline-offset-2 hover:text-ink">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
