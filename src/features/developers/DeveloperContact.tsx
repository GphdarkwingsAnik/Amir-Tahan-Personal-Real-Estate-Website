import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useCopy } from "@/hooks/useSiteHooks";
import { trackEvent } from "@/lib/track";
import { toFa } from "@/config/site";
import { InstagramGlyph } from "@/components/ui/BrandIcon";
import type { Developer } from "./types";

const EASE = [0.22, 1, 0.36, 1] as const;

function PhoneGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function CopyGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function TelegramGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 2 11 13" />
      <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

function GlobeGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

/**
 * پنل تماس تعاملی سازنده — شماره‌ها با یک لمس قابل تماس و کپی هستند
 * و کانال‌های رسمی او به‌صورت کارت‌های جداگانه نمایش داده می‌شوند.
 */
export function DeveloperContact({ developer }: { developer: Developer }) {
  const reduce = useReducedMotion();
  const { copied, copy } = useCopy();
  const info = developer.contactInfo;

  const phones = [info.phone, info.phone2].filter((item): item is string => Boolean(item));
  const primary = phones[0];
  const secondary = phones.slice(1);
  const telegram = info.telegram
    ? info.telegram.startsWith("http")
      ? info.telegram
      : `https://t.me/${info.telegram.replace(/^@/, "")}`
    : null;
  const instagram = info.instagram
    ? `https://instagram.com/${info.instagram.replace(/^@/, "")}`
    : null;
  const website = info.website ?? null;

  if (!primary && secondary.length === 0 && !telegram && !instagram && !website) return null;

  const channels = [
    secondary.length > 0 && {
      key: "phone2",
      label: "تلفن ۲",
      value: secondary[0],
      href: `tel:${secondary[0]}`,
      icon: <PhoneGlyph className="h-4 w-4 text-gold-400" />,
      external: false,
    },
    telegram && {
      key: "telegram",
      label: "تلگرام",
      value: info.telegram ?? telegram,
      href: telegram,
      icon: <TelegramGlyph className="h-4 w-4 text-gold-400" />,
      external: true,
    },
    instagram && {
      key: "instagram",
      label: "اینستاگرام",
      value: info.instagram?.startsWith("@") ? info.instagram : `@${info.instagram ?? ""}`,
      href: instagram,
      icon: <InstagramGlyph className="h-4 w-4 text-gold-400" />,
      external: true,
    },
    website && {
      key: "website",
      label: "وب‌سایت",
      value: website.replace(/^https?:\/\//, ""),
      href: website,
      icon: <GlobeGlyph className="h-4 w-4 text-gold-400" />,
      external: true,
    },
  ].filter(Boolean) as {
    key: string;
    label: string;
    value: string;
    href: string;
    icon: ReactNode;
    external: boolean;
  }[];

  return (
    <section aria-labelledby="developer-contact-title" className="py-6 sm:py-8">
      <div className="shell">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-70px" }}
          transition={{ duration: 0.65, ease: EASE }}
          className="relative overflow-hidden rounded-[26px] border border-gold-500/25 bg-[linear-gradient(150deg,rgba(20,36,67,0.95),rgba(11,18,32,0.98))] p-6 shadow-[0_50px_100px_-70px_rgba(0,0,0,1)] sm:p-8 lg:p-10"
        >
          <div aria-hidden className="grain absolute inset-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-28 -left-24 h-72 w-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(233,197,46,0.14), transparent 70%)" }}
          />

          <div className="relative">
            <span className="eyebrow inline-flex items-center gap-2 text-gold-500">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
              CONTACT · تماس
            </span>
            <h2
              id="developer-contact-title"
              className="mt-3 text-[21px] leading-[1.5] font-black text-white sm:text-[26px]"
            >
              تماس با {developer.name}
            </h2>
            <p className="mt-3 max-w-2xl text-[13px] leading-[2.1] text-mist-400">
              از طریق کانال‌های زیر می‌توانید مستقیماً با این سازنده در تماس باشید؛ شماره‌ها با
              یک لمس قابل تماس و کپی هستند.
            </p>

            <div className="mt-7 grid gap-5 border-t border-white/[0.08] pt-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-8">
              <div className="flex flex-wrap items-center gap-3">
                {primary && (
                  <>
                    <a
                      href={`tel:${primary}`}
                      onClick={() =>
                        trackEvent("call_click", { placement: "developer-profile", slug: developer.slug })
                      }
                      className="btn btn-gold"
                    >
                      <PhoneGlyph />
                      تماس تلفنی
                      <span dir="ltr" className="font-display text-[13px]">
                        {toFa(primary)}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void copy(primary);
                        trackEvent("copy_link", { placement: "developer-phone", slug: developer.slug });
                      }}
                      aria-live="polite"
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12.5px] font-bold transition-colors ${
                        copied
                          ? "border-success/45 bg-success/10 text-success"
                          : "border-white/12 bg-white/[0.04] text-mist-200 hover:border-gold-500/45 hover:text-white"
                      }`}
                    >
                      {copied ? "کپی شد ✓" : <><CopyGlyph className="h-3.5 w-3.5" /> کپی شماره</>}
                    </button>
                  </>
                )}
              </div>

              {channels.length > 0 && (
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {channels.map((channel) => (
                    <li key={channel.key}>
                      <a
                        href={channel.href}
                        target={channel.external ? "_blank" : undefined}
                        rel={channel.external ? "noopener noreferrer" : undefined}
                        onClick={() => {
                          if (channel.key === "telegram") {
                            trackEvent("telegram_click", { placement: "developer-profile", slug: developer.slug });
                          } else if (channel.key === "instagram") {
                            trackEvent("instagram_click", { placement: "developer-profile", slug: developer.slug });
                          } else if (channel.key === "phone2") {
                            trackEvent("call_click", { placement: "developer-phone2", slug: developer.slug });
                          }
                        }}
                        className="group flex h-full items-center gap-3 rounded-2xl border border-white/10 bg-navy-950/70 p-4 transition-colors hover:border-gold-500/45 hover:bg-navy-950"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold-500/25 bg-gold-500/[0.08]">
                          {channel.icon}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10.5px] text-mist-500">{channel.label}</span>
                          <span
                            dir={channel.key === "website" ? "ltr" : "auto"}
                            className="mt-0.5 block truncate text-[13px] font-bold text-mist-100 transition-colors group-hover:text-white"
                          >
                            {channel.key === "phone2" ? toFa(channel.value) : channel.value}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
