import { useCallback, useEffect, useState } from "react";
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
import { PortraitStudio } from "@/components/PortraitStudio/PortraitStudio";
import { PortraitProvider } from "@/hooks/usePortrait";
import { scrollToSection } from "@/hooks/useSiteHooks";
import type { RequestTopic } from "@/data/content";

const STUDIO_HASH = "#portrait";

function Site() {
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

export default function App() {
  const [studio, setStudio] = useState(
    typeof window !== "undefined" && window.location.hash === STUDIO_HASH,
  );

  useEffect(() => {
    const onHash = () => setStudio(window.location.hash === STUDIO_HASH);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (studio) window.scrollTo({ top: 0, behavior: "auto" });
  }, [studio]);

  const exitStudio = useCallback(() => {
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setStudio(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <PortraitProvider>
      {studio ? <PortraitStudio onExit={exitStudio} /> : <Site />}
    </PortraitProvider>
  );
}
