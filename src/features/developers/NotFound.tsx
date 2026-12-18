import { Breadcrumbs } from "./Breadcrumbs";
import { usePageMeta } from "./usePageMeta";
import { DEVELOPERS_PATH } from "@/utils/routes";

/** صفحهٔ ۴۰۴ داخلی برای سازنده یا پروژهٔ ناموجود. */
export function NotFound({
  kind,
  slug,
}: {
  kind: "developer" | "project";
  slug: string;
}) {
  const isDeveloper = kind === "developer";
  const title = isDeveloper
    ? "پروفایل سازنده پیدا نشد | امیر طهان"
    : "پروژه پیدا نشد | امیر طهان";
  const description = isDeveloper
    ? "پروفایل سازندهٔ درخواستی در بخش سازندگان وجود ندارد یا حذف شده است."
    : "پروژهٔ درخواستی در بخش سازندگان وجود ندارد یا حذف شده است.";

  usePageMeta({
    title,
    description,
    path: isDeveloper ? `/developers/${slug}/` : `/projects/${slug}/`,
    noIndex: true,
  });

  return (
    <div className="min-h-screen bg-navy-950">
      <main className="relative isolate overflow-hidden pt-[calc(var(--header-h)+34px)] pb-24">
        <div
          aria-hidden
          className="absolute inset-0 -z-20 bg-[linear-gradient(165deg,#0E1A31_0%,#101D38_42%,#0B1220_100%)]"
        />
        <div aria-hidden className="grain absolute inset-0 -z-10" />

        <div className="shell max-w-3xl text-center">
          <Breadcrumbs
            items={[
              { label: "خانه", href: "/" },
              { label: "سازندگان", href: DEVELOPERS_PATH },
              { label: "موردی پیدا نشد" },
            ]}
          />

          <p className="mt-10 font-display text-[64px] leading-none font-black text-gold-500/25" dir="ltr">
            404
          </p>
          <h1 className="mt-4 text-[22px] leading-[1.5] font-black text-white sm:text-[28px]">
            {isDeveloper
              ? "چنین سازنده‌ای در فهرست نیست"
              : "چنین پروژه‌ای در فهرست نیست"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[13px] leading-[2.1] text-mist-400">
            ممکن است نام سازنده یا پروژه تغییر کرده باشد یا این مورد از فهرست حذف شده باشد.
            می‌توانید به فهرست سازندگان برگردید و پروژه‌ها را مرور کنید.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href={DEVELOPERS_PATH} className="btn btn-gold">
              بازگشت به فهرست سازندگان
            </a>
            <a href="/" className="btn btn-navy">
              صفحهٔ اصلی
            </a>
          </div>

          <p className="mt-6 text-[11px] text-mist-600" dir="ltr">
            /{isDeveloper ? "developers" : "projects"}/{slug}
          </p>
        </div>
      </main>
    </div>
  );
}
