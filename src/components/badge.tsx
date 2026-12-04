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
    accent: "border-accent/30 text-accent bg-accent/[0.04]",
    gold: "border-[#C9A44C]/40 text-[#8A6C2F] bg-[#C9A44C]/[0.06]",
    muted: "border-transparent text-ink-faint",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 text-2xs font-medium uppercase tracking-[0.08em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <span
      title="Verified profile"
      className={cn("inline-flex items-center gap-1 text-[#8A6C2F]", className)}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="none">
        <path
          d="M8 1.5 9.6 3l2.1-.3.6 2 1.9 1-.8 2 .8 2-1.9 1-.6 2-2.1-.3L8 14.5 6.4 13l-2.1.3-.6-2-1.9-1 .8-2-.8-2 1.9-1 .6-2 2.1.3L8 1.5Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path d="m5.6 8.1 1.6 1.6 3.2-3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <span className="text-2xs uppercase tracking-[0.08em]">Verified</span>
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
  if (variant === "type" && profileType === "POTENTIAL") {
    return (
      <span className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-ink-faint">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C9A44C]" />
        {PROFILE_TYPE_LABELS.POTENTIAL}
      </span>
    );
  }
  const open = acceptingRequests && availability !== "UNAVAILABLE";
  return (
    <span className="inline-flex items-center gap-1.5 text-2xs uppercase tracking-[0.08em] text-ink-faint">
      <span className={cn("h-1.5 w-1.5 rounded-full", open ? "bg-accent" : "bg-ink-faint/60")} />
      {open ? AVAILABILITY_LABELS[availability] || "Open to requests" : AVAILABILITY_LABELS.UNAVAILABLE}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "border-[#C9A44C]/40 text-[#8A6C2F] bg-[#C9A44C]/[0.06]",
    ACCEPTED: "border-accent/30 text-accent bg-accent/[0.05]",
    DECLINED: "border-line text-ink-faint",
    WITHDRAWN: "border-line text-ink-faint",
    PUBLISHED: "border-accent/30 text-accent bg-accent/[0.05]",
    HIDDEN: "border-line text-ink-faint",
    SUSPENDED: "border-destructive/30 text-destructive",
    DRAFT: "border-line text-ink-soft",
    NEW: "border-[#C9A44C]/40 text-[#8A6C2F] bg-[#C9A44C]/[0.06]",
    REVIEWED: "border-line text-ink-soft",
    APPROVED: "border-accent/30 text-accent bg-accent/[0.05]",
    REJECTED: "border-line text-ink-faint",
    OPEN: "border-[#C9A44C]/40 text-[#8A6C2F] bg-[#C9A44C]/[0.06]",
    RESOLVED: "border-accent/30 text-accent bg-accent/[0.05]",
    DISMISSED: "border-line text-ink-faint",
  };
  const label = status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded-[2px] border px-1.5 py-0.5 text-2xs font-medium uppercase tracking-[0.08em]",
        map[status] || "border-line text-ink-soft",
      )}
    >
      {label}
    </span>
  );
}
