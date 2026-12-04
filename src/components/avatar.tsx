import { cn, initials } from "@/lib/utils";

type AvatarProps = {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
};

export default function Avatar({ name, src, size = 56, className }: AvatarProps) {
  const style = { width: size, height: size };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        className={cn("shrink-0 rounded-full border border-line bg-accent-wash object-cover", className)}
        style={style}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-line bg-accent-wash",
        className,
      )}
      style={style}
    >
      <span
        className="font-medium text-ink-soft"
        style={{ fontSize: Math.round(size * 0.32), letterSpacing: "0.01em" }}
      >
        {initials(name)}
      </span>
    </div>
  );
}
