import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toFa } from "@/config/site";
import { MAGAZINE_PATH } from "@/utils/routes";

const EASE = [0.22, 1, 0.36, 1] as const;

type TeaserArticle = {
  slug: string;
  title: string;
  category: string;
  categoryLabel: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  readTime: number;
};

/**
 * دادهٔ پشتیبانِ بستهبندی‌شده — همان سه مقالهٔ اول seed (به‌روزرسانی دستی).
 * فقط وقتی /api/magazine.php پاسخ ندهد (مثل محیط‌های بدون PHP) نمایش داده می‌شود.
 */
const FALLBACK: TeaserArticle[] = [
  {
    slug: "estimate-property-price",
    title: "برآورد قیمت ملک چیست و چطور انجام می‌شود؟",
    category: "property-valuation",
    categoryLabel: "ارزش‌گذاری ملک",
    excerpt:
      "سنجش اولیهٔ ارزش یک ملک بر اساس مشخصات و شرایط بازار؛ با تفکیک سه نقش مشاور، برآورد اولیه و کارشناسی رسمی.",
    cover: "/magazine/assets/covers/valuation.jpg",
    coverAlt: "نمای یک ساختمان مسکونی سفید با بالکن‌ها",
    readTime: 6,
  },
  {
    slug: "qasem-abad-housing-price-factors",
    title: "عوامل مؤثر بر قیمت مسکن در قاسم‌آباد مشهد",
    category: "market-analysis",
    categoryLabel: "تحلیل بازار",
    excerpt:
      "چرا دو واحد هم‌متراژ در قاسم‌آباد قیمت‌های متفاوتی دارند؟ نگاهی به عامل‌های موقعیتی، ساختمانی و تقاضا.",
    cover: "/magazine/assets/covers/qasem-abad.jpg",
    coverAlt: "نمای یک ساختمان مسکونی مدرن با شبکه پنجره‌ها",
    readTime: 5,
  },
  {
    slug: "documents-before-buying-property",
    title: "اسنادی که قبل از خرید ملک باید بررسی کنید",
    category: "buying-selling",
    categoryLabel: "خرید و فروش",
    excerpt:
      "چک‌لیست عملی بررسی سند، وضعیت ثبتی، پایان‌کار و قرارداد قبل از خرید ملک؛ برای معامله‌ای بدون سورپرایز ناخوشایند.",
    cover: "/magazine/assets/covers/documents.jpg",
    coverAlt: "کلید، سند ملکی و ماکت خانه روی میز",
    readTime: 6,
  },
];

function articleHref(slug: string): string {
  return `${MAGAZINE_PATH}${slug}/`;
}

/** بخش «از مجله تخصصی امیر طهان» — سه مقالهٔ آخر از سرورِ مجله. */
export function MagazineTeaser() {
  const reduce = useReducedMotion();
  const [articles, setArticles] = useState<TeaserArticle[]>(FALLBACK);

  useEffect(() => {
    let alive = true;
    fetch("/api/magazine.php?limit=3")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { ok?: boolean; articles?: TeaserArticle[] } | null) => {
        if (!alive || !data || data.ok !== true || !Array.isArray(data.articles)) return;
        const fresh = data.articles.filter(
          (item) => item && typeof item.slug === "string" && typeof item.title === "string",
        );
        if (fresh.length > 0) setArticles(fresh.slice(0, 3));
      })
      .catch(() => {
        /* بدون شبکه یا بدون PHP: همان دادهٔ پشتیبان می‌ماند */
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section
      aria-labelledby="magazine-teaser-title"
      className="relative overflow-hidden bg-navy-950 py-16 sm:py-20 lg:py-24"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-500/45 to-transparent" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(48% 44% at 90% 6%, rgba(25,60,112,0.5), transparent 70%), radial-gradient(42% 42% at 4% 96%, rgba(233,197,46,0.09), transparent 72%)",
        }}
      />

      <div className="shell relative">
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <span className="eyebrow inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
              MAGAZINE · مجله تخصصی
            </span>
            <h2
              id="magazine-teaser-title"
              className="mt-4 max-w-xl text-[26px] leading-[1.4] font-black text-white sm:text-[32px] lg:text-[36px]"
            >
              مجله تخصصی ملک
            </h2>
            <p className="mt-4 max-w-xl text-[13.5px] leading-[2.15] text-mist-400 sm:text-[14.5px]">
              دانستنی‌های ملک قبل از معامله؛ برآورد قیمت، خرید و فروش، تحلیل بازار،
              سرمایه‌گذاری و قراردادها — بدون آمار ساختگی و بدون وعدهٔ قیمتی.
            </p>
          </div>
          <a
            href={MAGAZINE_PATH}
            className="group inline-flex items-center gap-2 text-[13.5px] font-bold text-gold-400 transition-colors hover:text-gold-300"
          >
            همهٔ مقاله‌ها
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </a>
        </motion.div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <motion.article
              key={article.slug}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.06 * index, ease: EASE }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-navy-900 transition-colors duration-300 hover:border-gold-500/40"
            >
              <a
                href={articleHref(article.slug)}
                tabIndex={-1}
                aria-hidden="true"
                className="relative block aspect-[16/9] overflow-hidden bg-navy-850"
              >
                <img
                  src={article.cover}
                  alt={article.coverAlt || `تصویر شاخص مقالهٔ ${article.title}`}
                  loading={index === 0 ? "eager" : "lazy"}
                  width={640}
                  height={360}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </a>
              <div className="flex flex-1 flex-col p-5">
                <span className="inline-flex w-fit rounded-lg border border-gold-500/30 bg-gold-500/[0.1] px-2.5 py-1 text-[11px] font-bold text-gold-300">
                  {article.categoryLabel}
                </span>
                <h3 className="mt-3 text-[16px] leading-[1.7] font-bold text-white">
                  <a href={articleHref(article.slug)} className="transition-colors hover:text-gold-300">
                    {article.title}
                  </a>
                </h3>
                <p className="mt-2.5 line-clamp-3 text-[13px] leading-[2] text-mist-400">
                  {article.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-bold text-gold-400">
                  مطالعهٔ مقاله
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 12H5M11 18l-6-6 6-6" />
                  </svg>
                </span>
                <span className="mt-3 border-t border-white/[0.07] pt-3 text-[11.5px] text-mist-500">
                  امیر طهان · {toFa(article.readTime)} دقیقه مطالعه
                </span>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <a href={MAGAZINE_PATH} className="btn btn-gold">
            ورود به مجله
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </a>
          <span className="font-display text-[10.5px] tracking-[0.06em] text-mist-500" dir="ltr">
            tahanam.info/magazine
          </span>
        </motion.div>
      </div>
    </section>
  );
}
