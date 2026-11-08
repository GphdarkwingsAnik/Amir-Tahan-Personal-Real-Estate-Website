import { useCallback, useEffect, useRef, useState } from "react";

/** بخش فعال را برای ناوبری هدر مشخص می‌کند. */
export function useScrollSpy(ids: readonly string[], offset = 0.42): string {
  const [active, setActive] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;

    let frame = 0;
    const compute = () => {
      frame = 0;
      const line = window.innerHeight * offset;
      let current = els[0].id;
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= line) current = el.id;
      }
      // انتهای صفحه: آخرین بخش فعال بماند
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        current = els[els.length - 1].id;
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, offset]);

  return active;
}

/** وضعیت اسکرول‌شدن صفحه (برای تغییر ظاهر هدر و دکمه شناور) */
export function useScrolled(threshold = 24): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

/** کپی متن با fallback برای مرورگرهای بدون Clipboard API */
export function useCopy(resetAfter = 2200) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string) => {
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }
      if (!ok) {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          document.body.removeChild(ta);
        } catch {
          ok = false;
        }
      }
      if (ok) {
        setCopied(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), resetAfter);
      }
      return ok;
    },
    [resetAfter],
  );

  return { copied, copy };
}

/** آیا عنصر در دید است (برای پنهان‌کردن دکمه شناور روی بخش تماس) */
export function useInView(id: string, rootMargin = "-20% 0px -20% 0px"): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
      threshold: 0,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [id, rootMargin]);
  return inView;
}

/** اسکرول نرم به بخش با درنظرگرفتن ارتفاع هدر */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const header =
    parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 74;
  const top = el.getBoundingClientRect().top + window.scrollY - header - 12;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}
