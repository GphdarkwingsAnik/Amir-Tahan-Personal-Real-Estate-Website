import { cn } from "@/utils/cn";

/**
 * تصویر جایگزین کاور — یک ترکیب گرافیکی انتزاعی از خطوط معماری.
 * برای رکوردهای نمونه که تصویر واقعی ندارند استفاده می‌شود تا هیچ عکس
 * ساختگی به‌عنوان تصویر پروژه یا سازنده منتشر نشود.
 */
export function CoverArt({
  seed,
  className,
  label,
}: {
  seed: string;
  className?: string;
  label?: string;
}) {
  const hash = Array.from(seed).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 997, 7);
  const bars = [0, 1, 2, 3, 4].map((index) => {
    const height = 34 + ((hash + index * 37) % 5) * 12;
    const x = 14 + index * 44;
    const windows = 3 + ((hash + index * 13) % 3);
    return { x, height, windows, index };
  });

  return (
    <div className={cn("relative overflow-hidden bg-navy-900", className)} aria-hidden="true">
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        role="presentation"
      >
        <defs>
          <linearGradient id={`cover-sky-${hash}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16264a" />
            <stop offset="100%" stopColor="#0b1220" />
          </linearGradient>
          <linearGradient id={`cover-gold-${hash}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e493" />
            <stop offset="100%" stopColor="#c8a417" />
          </linearGradient>
        </defs>
        <rect width="240" height="160" fill={`url(#cover-sky-${hash})`} />
        <g opacity="0.35" stroke="rgba(143,178,224,0.25)" strokeWidth="1">
          <path d="M0 40H240M0 80H240M0 120H240" />
        </g>
        {bars.map((bar) => (
          <g key={bar.index}>
            <rect
              x={bar.x}
              y={160 - bar.height - 26}
              width={30}
              height={bar.height + 26}
              fill={bar.index === 2 ? "rgba(34,80,143,0.85)" : "rgba(16,29,56,0.95)"}
              stroke="rgba(107,147,201,0.45)"
            />
            {Array.from({ length: bar.windows }).map((_, windowIndex) => (
              <rect
                key={windowIndex}
                x={bar.x + 6 + windowIndex * 8}
                y={160 - bar.height - 14}
                width={4}
                height={6}
                fill={
                  (hash + bar.index + windowIndex) % 3 === 0
                    ? `url(#cover-gold-${hash})`
                    : "rgba(232,235,241,0.35)"
                }
              />
            ))}
          </g>
        ))}
        <path
          d="M0 150h240"
          stroke="rgba(233,197,46,0.55)"
          strokeWidth="1.5"
          strokeDasharray="6 7"
        />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,18,32,0.85),transparent_60%)]" />
      {label && (
        <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-navy-950/70 px-2.5 py-1 text-[10px] font-semibold text-mist-300 backdrop-blur">
          {label}
        </span>
      )}
    </div>
  );
}

/** مونوگرام سازنده وقتی لوگوی واقعی بارگذاری نشده است. */
export function Monogram({ name, className }: { name: string; className?: string }) {
  const letter = name.replace(/[«»()]/g, "").trim().charAt(0) || "س";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-xl border border-gold-500/35 bg-gold-500/[0.08] font-display font-bold text-gold-300",
        className ?? "h-12 w-12 text-[17px]",
      )}
    >
      {letter}
    </span>
  );
}
