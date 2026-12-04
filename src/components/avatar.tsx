import { cn, initials, tintFor } from "@/lib/utils";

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
        className={cn("shrink-0 rounded-[2px] object-cover", className)}
        style={style}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center rounded-[2px]", className)}
      style={{ ...style, backgroundColor: tintFor(name), boxShadow: "inset 0 0 0 1px rgba(23,22,20,0.06)" }}
    >
      <span
        className="font-serif text-ink/60"
        style={{ fontSize: Math.round(size * 0.34), letterSpacing: "0.02em" }}
      >
        {initials(name)}
      </span>
    </div>
  );
}
