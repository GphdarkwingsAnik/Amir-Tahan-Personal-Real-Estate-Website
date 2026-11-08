import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  PORTRAIT_STORAGE_KEY,
  defaultPortraitSettings,
  type PortraitSettings,
} from "@/config/portrait";
import { siteConfig } from "@/config/site";

export interface PortraitRecord {
  /** فایل اصلی (کوچک‌شده) برای ویرایش دوباره در استودیو */
  source: string;
  /** خروجی نهایی که روی سایت نمایش داده می‌شود */
  baked: string;
  settings: PortraitSettings;
  fileName: string;
  updatedAt: number;
}

interface PortraitContextValue {
  record: PortraitRecord | null;
  src: string;
  hasPortrait: boolean;
  isLocal: boolean;
  save: (record: PortraitRecord) => boolean;
  clear: () => void;
}

const PortraitContext = createContext<PortraitContextValue | null>(null);

function read(): PortraitRecord | null {
  try {
    const raw = localStorage.getItem(PORTRAIT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortraitRecord;
    if (!parsed?.baked || !parsed?.source) return null;
    return { ...parsed, settings: { ...defaultPortraitSettings, ...parsed.settings } };
  } catch {
    return null;
  }
}

export function PortraitProvider({ children }: { children: ReactNode }) {
  const [record, setRecord] = useState<PortraitRecord | null>(null);

  useEffect(() => {
    setRecord(read());
  }, []);

  const save = useCallback((next: PortraitRecord) => {
    setRecord(next);
    try {
      localStorage.setItem(PORTRAIT_STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const clear = useCallback(() => {
    setRecord(null);
    try {
      localStorage.removeItem(PORTRAIT_STORAGE_KEY);
    } catch {
      /* noop */
    }
  }, []);

  const value = useMemo<PortraitContextValue>(() => {
    const builtIn = siteConfig.portrait.src;
    return {
      record,
      src: record?.baked || builtIn || "",
      hasPortrait: Boolean(record?.baked || builtIn),
      isLocal: Boolean(record?.baked),
      save,
      clear,
    };
  }, [record, save, clear]);

  return <PortraitContext.Provider value={value}>{children}</PortraitContext.Provider>;
}

export function usePortrait(): PortraitContextValue {
  const ctx = useContext(PortraitContext);
  if (!ctx) throw new Error("usePortrait must be used inside PortraitProvider");
  return ctx;
}

/** بارگذاری فایل تصویری و کوچک‌سازی ایمن برای نگهداری در مرورگر */
export function loadImageFile(file: File, maxSide = 1600): Promise<{ src: string; img: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("فقط فایل تصویری پذیرفته می‌شود."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("خواندن فایل ممکن نشد."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("این تصویر قابل پردازش نیست."));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        if (scale === 1 && String(reader.result).length < 1_400_000) {
          resolve({ src: String(reader.result), img });
          return;
        }
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * scale);
        c.height = Math.round(img.naturalHeight * scale);
        const cx = c.getContext("2d");
        if (!cx) {
          resolve({ src: String(reader.result), img });
          return;
        }
        cx.drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL("image/jpeg", 0.9);
        const small = new Image();
        small.onload = () => resolve({ src: out, img: small });
        small.onerror = () => resolve({ src: String(reader.result), img });
        small.src = out;
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
