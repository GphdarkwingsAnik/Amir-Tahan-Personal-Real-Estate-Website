import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { trackPageview } from "@/lib/track";
import { Header } from "@/components/Header/Header";
import { Hero, KeywordTicker } from "@/components/Hero/Hero";
import { About } from "@/components/About/About";
import { Expertise } from "@/components/Expertise/Expertise";
import { Services } from "@/components/Services/Services";
import { Experience } from "@/components/Experience/Experience";
import { InstagramSection } from "@/components/Instagram/InstagramSection";
import { Contact } from "@/components/Contact/Contact";
import { Footer } from "@/components/Footer/Footer";
import { FloatingContact } from "@/components/FloatingContact/FloatingContact";
import { RentalTeaser } from "@/features/rental/RentalTeaser";
import { ValuationTeaser } from "@/features/valuation/ValuationTeaser";
import { DevelopersTeaser } from "@/features/developers/DevelopersTeaser";
import { MagazineTeaser } from "@/features/magazine/MagazineTeaser";
import { initDevelopersData } from "@/features/developers/store";
import { scrollToSection } from "@/hooks/useSiteHooks";
import type { RequestTopic } from "@/data/content";
import {
  isDevelopersRoute,
  isProjectDetailRoute,
  isRentalRoute,
  isValuationRoute,
} from "@/utils/routes";

const ValuationPage = lazy(() =>
  import("@/features/valuation/ValuationPage").then((module) => ({
    default: module.ValuationPage,
  })),
);

const RentalPage = lazy(() =>
  import("@/features/rental/RentalPage").then((module) => ({
    default: module.RentalPage,
  })),
);

const DevelopersPage = lazy(() =>
  import("@/features/developers/DevelopersPage").then((module) => ({
    default: module.DevelopersPage,
  })),
);

const DeveloperProfilePage = lazy(() =>
  import("@/features/developers/DeveloperProfilePage").then((module) => ({
    default: module.DeveloperProfilePage,
  })),
);

const ProjectDetailPage = lazy(() =>
  import("@/features/developers/ProjectDetailPage").then((module) => ({
    default: module.ProjectDetailPage,
  })),
);

/** اسلگ آخرین بخش مسیر: /developers/malekan-group/ → malekan-group */
function slugFromPath(base: "developers" | "projects"): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(new RegExp(`^/${base}/([^/]+)/?$`));
  return match ? decodeURIComponent(match[1]) : "";
}

function ToolLoading() {
  return (
    <div className="grid min-h-screen place-items-center bg-navy-950">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-gold-500 motion-reduce:animate-none" />
        <span className="text-[12.5px] text-mist-400">در حال بارگذاری صفحه…</span>
      </div>
    </div>
  );
}

export default function App() {
  // نسخهٔ دادهٔ زندهٔ سازندگان: با رسیدن پاسخ /api/developers.php ری‌رندر می‌شود
  // تا رکوردهای ذخیره‌شده در پنل ادمین جایگزین دادهٔ بستهبندی‌شده شوند.
  const [, setLiveVersion] = useState(0);

  useEffect(() => {
    trackPageview();
    void initDevelopersData().then((updated) => {
      if (updated) {
        setLiveVersion((version) => version + 1);
      }
    });
  }, []);

  if (isProjectDetailRoute()) {
    return (
      <Suspense fallback={<ToolLoading />}>
        <ProjectDetailPage slug={slugFromPath("projects")} />
      </Suspense>
    );
  }

  if (isDevelopersRoute()) {
    const slug = slugFromPath("developers");
    return (
      <Suspense fallback={<ToolLoading />}>
        {slug ? <DeveloperProfilePage slug={slug} /> : <DevelopersPage />}
      </Suspense>
    );
  }

  if (isRentalRoute()) {
    return (
      <Suspense fallback={<ToolLoading />}>
        <RentalPage />
      </Suspense>
    );
  }

  if (!isValuationRoute()) return <HomePage />;

  return (
    <Suspense fallback={<ToolLoading />}>
      <ValuationPage />
    </Suspense>
  );
}

function HomePage() {
  const [prefill, setPrefill] = useState<{ topic: RequestTopic; nonce: number } | null>(null);

  const handleRequest = useCallback((topic: RequestTopic) => {
    setPrefill({ topic, nonce: Date.now() });
    scrollToSection("contact");
  }, []);

  return (
    <div className="min-h-screen bg-navy-950">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[60] focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-[13px] focus:font-bold focus:text-navy-950"
      >
        پرش به محتوای اصلی
      </a>

      <Header />

      <main>
        <Hero />
        <KeywordTicker />
        <ValuationTeaser />
        <RentalTeaser />
        <DevelopersTeaser />
        <MagazineTeaser />
        <About />
        <Expertise onRequest={handleRequest} />
        <Services onRequest={handleRequest} />
        <Experience />
        <InstagramSection />
        <Contact prefill={prefill} />
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
