import { toEnDigits } from "@/config/site";

export type LeadTool = "valuation" | "rental";

export interface LeadPayload {
  tool?: LeadTool;
  phone: string;
  area: string;
  neighborhood: string;
  estimate: number;
  summary: string;
}

const LOCAL_KEY = "at-tool-leads-v1";
const LOCAL_LIMIT = 20;

export function normalizeMobile(value: string): string {
  let digits = toEnDigits(value).replace(/\D/g, "");
  if (digits.startsWith("0098")) digits = digits.slice(4);
  else if (digits.startsWith("98") && digits.length >= 12) digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith("9")) digits = `0${digits}`;
  return digits;
}

export function isValidMobile(value: string): boolean {
  return /^09\d{9}$/.test(normalizeMobile(value));
}

function rememberLead(payload: LeadPayload) {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const next = [{ ...payload, at: new Date().toISOString() }, ...(Array.isArray(list) ? list : [])];
    localStorage.setItem(LOCAL_KEY, JSON.stringify(next.slice(0, LOCAL_LIMIT)));
  } catch {
    /* حافظهٔ مرورگر در دسترس نیست */
  }
}

export function submitLead(payload: LeadPayload) {
  rememberLead(payload);
  try {
    const body = JSON.stringify({
      ...payload,
      tool: payload.tool ?? "valuation",
      website: "",
    });
    void fetch("/api/lead.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      /* سرور در دسترس نیست؛ نسخهٔ محلی و واتساپ باقی می‌ماند */
    });
  } catch {
    /* noop */
  }
}
