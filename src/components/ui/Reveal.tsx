import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { toFa } from "@/config/site";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "span";
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </MotionTag>
  );
}

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

export function SectionHeading({
  eyebrow,
  index,
  title,
  lead,
  tone = "dark",
  align = "start",
  className,
}: {
  eyebrow: string;
  index?: number;
  title: ReactNode;
  lead?: ReactNode;
  tone?: "dark" | "light";
  align?: "start" | "center";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <Reveal>
        <div className="flex items-center gap-3">
          {typeof index === "number" && (
            <span
              className={cn(
                "font-display text-[11px] font-semibold tabular-nums",
                dark ? "text-mist-400/70" : "text-navy-700/50",
              )}
            >
              {toFa(String(index).padStart(2, "0"))}
            </span>
          )}
          <span className="h-px w-8 bg-gold-500/70" />
          <span className={cn("eyebrow", dark ? "text-gold-500" : "text-navy-700")}>{eyebrow}</span>
        </div>
      </Reveal>
      <Reveal delay={0.06}>
        <h2
          className={cn(
            "text-balance-fa text-[27px] leading-[1.4] font-extrabold sm:text-[34px] lg:text-[40px]",
            dark ? "text-white" : "text-navy-850",
          )}
        >
          {title}
        </h2>
      </Reveal>
      {lead && (
        <Reveal delay={0.12}>
          <p
            className={cn(
              "max-w-2xl text-[15px] leading-[2.1] sm:text-base",
              dark ? "text-mist-400" : "text-mist-600",
              align === "center" && "mx-auto",
            )}
          >
            {lead}
          </p>
        </Reveal>
      )}
    </div>
  );
}
