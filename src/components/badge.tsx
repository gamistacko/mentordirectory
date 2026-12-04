import { cn } from "@/lib/utils";
import { AVAILABILITY_LABELS, PROFILE_TYPE_LABELS } from "@/lib/constants";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "gold" | "muted";
  className?: string;
}) {
  const tones = {
    neutral: "border-line text-ink-soft",
    accent: "border-ink/15 bg-ink/[0.04] text-ink",
    gold: "border-ink/15 bg-ink/[0.04] text-ink",
    muted: "border-transparent text-ink-faint",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs font-medium uppercase tracking-[0.08em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function VerifiedMark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span title="Verified profile" className={cn("inline-flex items-center gap-1 text-ink", className)}>
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="none">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path d="m4.9 8.1 2 2 4.1-4.3" stroke="#0A0A0A" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {compact ? null : <span className="text-2xs uppercase tracking-[0.08em]">Verified</span>}
    </span>
  );
}

export function AvailabilityLine({
  availability,
  acceptingRequests,
  profileType,
  variant = "type",
}: {
  availability: string;
  acceptingRequests: boolean;
  profileType: string;
  variant?: "type" | "availability";
}) {
  if (availability === "UNAVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-ink-faint">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-faint/60" />
        Mentorship unavailable
      </span>
    );
  }
  if (profileType === "POTENTIAL") {
    return (
      <span className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-ink-faint">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
        Mentorship willingness unknown
      </span>
    );
  }
  const open = acceptingRequests && availability !== "UNAVAILABLE";
  return (
    <span className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-ink-faint">
      <span className={cn("h-1.5 w-1.5 rounded-full", open ? "bg-ink" : "bg-ink-faint/60")} />
      {open ? AVAILABILITY_LABELS[availability] || "Open to requests" : AVAILABILITY_LABELS.UNAVAILABLE}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const accent = "border-ink/15 bg-ink/[0.04] text-ink";
  const neutral = "border-line text-ink-soft";
  const faint = "border-line text-ink-faint";
  const map: Record<string, string> = {
    PENDING: accent,
    ACCEPTED: accent,
    DECLINED: faint,
    WITHDRAWN: faint,
    PUBLISHED: accent,
    HIDDEN: faint,
    SUSPENDED: "border-destructive/30 text-destructive",
    DRAFT: neutral,
    NEW: accent,
    REVIEWED: neutral,
    APPROVED: accent,
    REJECTED: faint,
    OPEN: accent,
    RESOLVED: accent,
    DISMISSED: faint,
  };
  const label = status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-2xs font-medium uppercase tracking-[0.08em]",
        map[status] || neutral,
      )}
    >
      {label}
    </span>
  );
}
