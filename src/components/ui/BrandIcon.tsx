import type { IconKey } from "@/data/content";

/** مجموعه آیکون خطی اختصاصی برند — viewBox یکسان ۲۴، ضخامت ۱٫۵ */
const paths: Record<IconKey, React.ReactNode> = {
  lease: (
    <>
      <path d="M6 3.5h8.5L19 8v12.5H6z" />
      <path d="M14 3.5V8h5" />
      <path d="M9 12h6M9 15.5h4" />
      <circle cx="15.6" cy="17.4" r="2.1" />
    </>
  ),
  deed: (
    <>
      <path d="M5.5 3.5h9L19 8v8.5" />
      <path d="M14 3.5V8h5" />
      <path d="M5.5 3.5v17h6.2" />
      <path d="M8.5 8.5h3M8.5 12h5" />
      <path d="M13.4 20.3c2.4-.5 3.2-2 4.4-4.3l2.4-4.4-2.6 1.1c-2.2 1-3.6 2-4.4 4.2z" />
    </>
  ),
  trade: (
    <>
      <path d="M3.5 8.5h12l-3-3" />
      <path d="M20.5 15.5h-12l3 3" />
      <rect x="16.5" y="5.5" width="4" height="6" rx="1" />
      <rect x="3.5" y="12.5" width="4" height="6" rx="1" />
    </>
  ),
  invest: (
    <>
      <path d="M3.5 20.5h17" />
      <path d="M6.5 20.5v-5M11 20.5v-8.5M15.5 20.5v-4M20 20.5V6.5" />
      <path d="M4 10.5l5-4 4 2.5 6.5-6" />
      <path d="M20.5 3.2v3.4h-3.4" />
    </>
  ),
  value: (
    <>
      <path d="M12 3.5l8 4-8 4-8-4z" />
      <path d="M4 12l8 4 8-4" />
      <path d="M4 16.5l8 4 8-4" />
    </>
  ),
  analysis: (
    <>
      <circle cx="10.8" cy="10.8" r="7.3" />
      <path d="M16.2 16.2l4.3 4.3" />
      <path d="M7.4 12.6l2.3-2.6 2 1.6 2.6-3.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2l7 2.6v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V5.8z" />
      <path d="M8.8 11.9l2.3 2.3 4.1-4.5" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.3 8.7l-2 4.6-4.6 2 2-4.6z" />
      <path d="M12 3.5v1.8M12 18.7v1.8M20.5 12h-1.8M5.3 12H3.5" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M7 20.5h10" />
      <path d="M4 8h16" />
      <path d="M4 8l-2.2 5a2.6 2.6 0 004.4 0z" />
      <path d="M20 8l2.2 5a2.6 2.6 0 01-4.4 0z" />
      <circle cx="12" cy="5.4" r="1.4" />
    </>
  ),
  handshake: (
    <>
      <path d="M2.8 9.5l3.4-3.4h4l2 1.8 2-1.8h4l3.4 3.4" />
      <path d="M12.2 7.9L9 11a1.7 1.7 0 002.4 2.4l1.3-1.2 3 2.9a1.6 1.6 0 01-2.2 2.3" />
      <path d="M13.5 17.4l-1.6 1.5a1.6 1.6 0 01-2.3-2.2" />
      <path d="M6.2 6.1v7.2M17.8 6.1v7.2" />
    </>
  ),
  chart: (
    <>
      <path d="M3.5 20.5h17" />
      <rect x="5" y="11" width="3.4" height="6.5" rx="0.8" />
      <rect x="10.3" y="7" width="3.4" height="10.5" rx="0.8" />
      <rect x="15.6" y="13" width="3.4" height="4.5" rx="0.8" />
      <path d="M6.7 8.5V6M12 4.5V3M17.3 10.5V8.5" />
    </>
  ),
  layers: (
    <>
      <path d="M3.5 7.8l8.5-4.3 8.5 4.3-8.5 4.3z" />
      <path d="M3.5 12.4l8.5 4.3 8.5-4.3" />
      <path d="M3.5 16.8l8.5 4.3 8.5-4.3" />
    </>
  ),
};

export function BrandIcon({
  name,
  className = "h-6 w-6",
  strokeWidth = 1.5,
}: {
  name: IconKey;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

export function InstagramGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsappGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2.2c-5.42 0-9.82 4.4-9.82 9.82 0 1.73.45 3.42 1.31 4.91L2.2 21.8l4.99-1.3a9.78 9.78 0 004.85 1.24h.01c5.41 0 9.81-4.4 9.81-9.82 0-2.62-1.02-5.09-2.87-6.94a9.75 9.75 0 00-6.95-2.88zm0 1.8c2.14 0 4.15.83 5.67 2.35a7.96 7.96 0 012.35 5.67c0 4.42-3.6 8.02-8.03 8.02a8.02 8.02 0 01-4.08-1.12l-.29-.17-3.03.79.81-2.95-.19-.3a7.96 7.96 0 01-1.23-4.27c0-4.42 3.6-8.02 8.02-8.02zm-3.3 4.1c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02s.87 2.34.99 2.5c.12.16 1.7 2.6 4.13 3.64.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.53-1.32-.74-1.8-.19-.46-.39-.4-.53-.41l-.46-.01z" />
    </svg>
  );
}
