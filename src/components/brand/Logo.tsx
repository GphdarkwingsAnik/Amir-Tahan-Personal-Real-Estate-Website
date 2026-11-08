import { cn } from "@/utils/cn";
import { siteConfig } from "@/config/site";

/**
 * نشان اختصاصی AMIR TAHAN
 * حرف A از دو ضلع صعودی ساخته شده؛ خط افقی و ساقه عمودی، حرف T را می‌سازند
 * که هم‌زمان نقش کلاف میانی A را ایفا می‌کند. فرم حاصل، یادآور یک طاق/سردر
 * مینیمال است — بدون استفاده از کلیشه ساختمان و کلید.
 */
export function Monogram({
  className,
  tone = "dark",
  framed = true,
}: {
  className?: string;
  /** dark = روی زمینه سرمه‌ای، light = روی زمینه روشن */
  tone?: "dark" | "light";
  framed?: boolean;
}) {
  const legs = tone === "dark" ? "#FFFFFF" : "#101D38";
  const id = `mg-${tone}-${framed ? "f" : "p"}`;
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="نشان امیر طاهان">
      <defs>
        {/* userSpaceOnUse: خطوط افقی/عمودی ارتفاع یا عرض صفر دارند و
            گرادیان objectBoundingBox روی آن‌ها رندر نمی‌شود. */}
        <linearGradient id={`${id}-gold`} gradientUnits="userSpaceOnUse" x1="11" y1="8" x2="37" y2="38">
          <stop offset="0%" stopColor="#F6E493" />
          <stop offset="52%" stopColor="#E9C52E" />
          <stop offset="100%" stopColor="#C8A417" />
        </linearGradient>
      </defs>
      {framed && (
        <>
          <rect
            x="1.25"
            y="1.25"
            width="45.5"
            height="45.5"
            rx="11"
            fill={tone === "dark" ? "#101D38" : "#FFFFFF"}
          />
          <rect
            x="1.25"
            y="1.25"
            width="45.5"
            height="45.5"
            rx="11"
            fill="none"
            stroke={`url(#${id}-gold)`}
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
        </>
      )}
      {/* A */}
      <path
        d="M13.5 36.5 L24 11.5 L34.5 36.5"
        fill="none"
        stroke={legs}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* T */}
      <path
        d="M13.2 26.4 H34.8"
        stroke={`url(#${id}-gold)`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 26.4 V36.5"
        stroke={`url(#${id}-gold)`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="24" cy="8.6" r="1.5" fill={`url(#${id}-gold)`} />
    </svg>
  );
}



export function Logo({
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
  compact?: boolean;
}) {
  return (
    <img
      src="/images/amir-tahan-logo.png"
      alt="لوگوی امیر طاهان"
      className={cn(
        "h-10 w-auto max-w-[180px] object-contain",
        className
      )}
    />
  );
}

