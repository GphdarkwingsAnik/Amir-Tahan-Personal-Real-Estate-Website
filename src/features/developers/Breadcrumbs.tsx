import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface Crumb {
  label: string;
  href?: string;
}

/** مسیر صفحهٔ بخش سازندگان — در صفحه‌ها فهرست، پروفایل و پروژه مشترک است. */
export function Breadcrumbs({ items, delay = 0 }: { items: Crumb[]; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.nav
      aria-label="مسیر صفحه"
      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      className="flex flex-wrap items-center gap-2 text-[11.5px] text-mist-400"
    >
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {index > 0 && (
            <span aria-hidden className="text-mist-600">
              /
            </span>
          )}
          {item.href ? (
            <a href={item.href} className="transition-colors hover:text-gold-400">
              {item.label}
            </a>
          ) : (
            <span className="text-mist-200">{item.label}</span>
          )}
        </span>
      ))}
    </motion.nav>
  );
}
