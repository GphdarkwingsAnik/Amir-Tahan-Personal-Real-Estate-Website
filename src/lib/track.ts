/**
 * ردیابی سبک و بدون کوکی — رویدادها به /api/track.php روی هاست فرستاده می‌شوند.
 * در حالت توسعه غیرفعال است؛ برای تست محلی آدرس را با ?track=1 باز کنید.
 */
export type TrackEvent =
  | "cta_valuation"
  | "cta_rental"
  | "cta_developers"
  | "developer_filter"
  | "developer_profile_open"
  | "project_open"
  | "whatsapp_click"
  | "call_click"
  | "instagram_click"
  | "telegram_click"
  | "maps_click"
  | "copy_link"
  | "copy_summary"
  | "recalculate"
  | "wizard_step"
  | "hood_select"
  | "lead_submit"
  | "request_submit"
  | "magazine_click"
  | "magazine_article_open";

export type TrackMeta = Partial<
  Record<
    "step" | "placement" | "hood" | "area" | "source" | "method" | "tool" | "slug" | "q" | "city" | "specialty",
    string | number | boolean
  >
>;

const ENDPOINT = "/api/track.php";
const SKIP =
  import.meta.env.DEV &&
  !(typeof window !== "undefined" && new URLSearchParams(window.location.search).has("track"));

let lastView = "";

function send(payload: Record<string, unknown>): void {
  if (typeof window === "undefined" || SKIP) return;
  try {
    const body = JSON.stringify(payload);
    if (body.length > 3800) return;
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      /* ردیابی هرگز نباید تجربهٔ کاربر را مختل کند */
    });
  } catch {
    /* noop */
  }
}

export function trackPageview(): void {
  if (typeof window === "undefined") return;
  let page = window.location.pathname.replace(/\/+$/, "");
  if (page === "") page = "/";
  if (page === "/arzyabi") page = "/arzyabi/";
  if (page === "/ejare") page = "/ejare/";
  if (page === "/developers") page = "/developers/";
  if (/^\/developers\/[^/]+$/.test(page)) page = "/developers/:slug/";
  if (/^\/projects\/[^/]+$/.test(page)) page = "/projects/:slug/";
  if (page === lastView) return;
  lastView = page;
  send({
    t: "view",
    p: page,
    r: document.referrer || "",
    q: window.location.search.slice(0, 240),
  });
}

export function trackEvent(name: TrackEvent, meta?: TrackMeta): void {
  if (typeof window === "undefined") return;
  send({ t: "event", e: name, p: window.location.pathname, m: meta });
}
