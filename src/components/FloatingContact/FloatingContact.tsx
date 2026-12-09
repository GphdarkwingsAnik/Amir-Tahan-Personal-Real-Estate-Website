import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { InstagramGlyph, WhatsappGlyph } from "@/components/ui/BrandIcon";
import { hasPhone, hasWhatsapp, siteConfig, telHref, whatsappHref } from "@/config/site";
import { scrollToSection, useInView, useScrolled } from "@/hooks/useSiteHooks";
import { trackEvent, type TrackEvent } from "@/lib/track";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

type Action = {
  key: string;
  label: string;
  href: string;
  external: boolean;
  icon: ReactNode;
  event: TrackEvent;
};

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(420);
  const contactVisible = useInView("contact", "-15% 0px -15% 0px");
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const visible = scrolled && !contactVisible;

  const actions: Action[] = [
    {
      key: "dm",
      label: "دایرکت اینستاگرام",
      href: siteConfig.contact.instagramDmUrl,
      external: true,
      icon: <InstagramGlyph className="h-4.5 w-4.5" />,
      event: "instagram_click",
    },
    ...(hasWhatsapp
      ? ([
          {
            key: "wa",
            label: "واتساپ",
            href: whatsappHref(),
            external: true,
            icon: <WhatsappGlyph className="h-4.5 w-4.5" />,
            event: "whatsapp_click",
          },
        ] satisfies Action[])
      : []),
    ...(hasPhone
      ? ([
          {
            key: "tel",
            label: "تماس تلفنی",
            href: telHref,
            external: false,
            event: "call_click",
            icon: (
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16.5 16.5 0 014.5 5.7 2 2 0 016.5 3.5z" />
              </svg>
            ),
          },
        ] satisfies Action[])
      : []),
    {
      key: "profile",
      label: "صفحه اینستاگرام",
      href: siteConfig.contact.instagramUrl,
      external: true,
      event: "instagram_click",
      icon: (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 4h6v6M20 4l-8.5 8.5" />
          <path d="M18 14.5V19a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 19V7.5A1.5 1.5 0 015 6h4.5" />
        </svg>
      ),
    },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={wrapRef}
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.94 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="fixed bottom-5 left-4 z-30 flex flex-col items-start gap-3 sm:bottom-7 sm:left-6"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <AnimatePresence>
            {open && (
              <motion.ul
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={{ show: { transition: { staggerChildren: 0.05, staggerDirection: -1 } } }}
                className="flex flex-col items-start gap-2"
              >
                {actions.map((a) => (
                  <motion.li
                    key={a.key}
                    variants={{
                      hidden: { opacity: 0, y: 10, scale: 0.95 },
                      show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: EASE } },
                    }}
                  >
                    <a
                      href={a.href}
                      {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      onClick={() => {
                        trackEvent(a.event, { placement: "floating" });
                        setOpen(false);
                      }}
                      className="flex items-center gap-2.5 rounded-full border border-white/12 bg-navy-950/92 py-2.5 pr-3 pl-4 text-[13px] font-semibold text-mist-100 shadow-[0_18px_40px_-22px_rgba(0,0,0,1)] backdrop-blur transition-colors hover:border-gold-500/55 hover:text-gold-400"
                    >
                      <span className="text-gold-500">{a.icon}</span>
                      {a.label}
                    </a>
                  </motion.li>
                ))}
                <motion.li
                  variants={{
                    hidden: { opacity: 0, y: 10, scale: 0.95 },
                    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: EASE } },
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      scrollToSection("contact");
                    }}
                    className="flex items-center gap-2.5 rounded-full border border-gold-500/35 bg-gold-500/12 py-2.5 pr-3 pl-4 text-[13px] font-semibold text-gold-400 backdrop-blur transition-colors hover:bg-gold-500/20"
                  >
                    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 5.5h16v11H9l-5 4z" />
                    </svg>
                    فرم درخواست مشاوره
                  </button>
                </motion.li>
              </motion.ul>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "بستن راه‌های ارتباطی" : "ارتباط با مشاور"}
            className={cn(
              "group relative flex items-center gap-3 rounded-full py-3 pr-3 pl-5 font-bold shadow-[0_22px_45px_-20px_rgba(233,197,46,0.65)] transition-all duration-400",
              open
                ? "bg-navy-850 text-mist-100 ring-1 ring-white/15"
                : "bg-[linear-gradient(135deg,#F2D75B,#E9C52E_55%,#D9B520)] text-navy-950 hover:-translate-y-0.5",
            )}
          >
            {!open && (
              <span
                aria-hidden
                className="anim-ring absolute inset-0 -z-10 rounded-full bg-gold-500/50"
              />
            )}
            <span className="grid h-8 w-8 place-items-center">
              {open ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.5 12.2c0 4-3.8 7.2-8.5 7.2a9.7 9.7 0 01-2.6-.35L4.2 20.5l1.2-3.6A6.9 6.9 0 013.5 12.2C3.5 8.2 7.3 5 12 5s8.5 3.2 8.5 7.2z" />
                  <path d="M8.8 12h.01M12 12h.01M15.2 12h.01" />
                </svg>
              )}
            </span>
            <span className="text-[13.5px]">{open ? "بستن" : "ارتباط با مشاور"}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
