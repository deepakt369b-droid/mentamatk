import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { faqs, orgJsonLd } from "@/lib/content";
import { useScrollMotion, useGlobeJourney } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";
import {
  CTABand,
  FAQSection,
  RegulatoryMatrix,
  TeamGrid,
  Testimonials,
} from "@/components/site/Sections";
import { ComplianceServicesSection } from "@/components/site/ComplianceServicesSection";
import { CredentialsSection } from "@/components/site/CredentialsSection";
import { MinimalHeroShader } from "@/components/site/MinimalHeroShader";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";

const LazyMentamarkGlobe = lazy(() =>
  import("@/components/site/MentamarkGlobe").then((m) => ({
    default: m.MentamarkGlobe,
  })),
);

const LazyEngagementStackSection = lazy(() =>
  import("@/components/site/EngagementStackSection").then((m) => ({
    default: m.EngagementStackSection,
  })),
);

function GlobePlaceholder() {
  return (
    <div
      className="aspect-square w-[78%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_30%,rgba(212,217,224,0.22),rgba(75,79,86,0.14)_65%,transparent_100%)]"
      aria-hidden
    />
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Méntämark Global Consulting — UAE AML/CFT Compliance & Risk Advisory",
      "AML/CFT/CPF compliance advisory, risk assessment, training, internal audit and regulatory validation for UAE financial institutions and DNFBPs, led by a former Central Bank examiner.",
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com" }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(orgJsonLd) },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Home,
});

function Home() {
  const ref = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  useScrollMotion(ref);
  useGlobeJourney(ref);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div ref={ref}>
      <div className="relative">
        {/* ─── Globe overlay — sticky stage travels with scroll ── */}
        <div
          className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
          aria-hidden
          data-globe-overlay
        >
          <div className="sticky top-0 flex h-[min(100vh,740px)] items-center justify-end pt-12">
            <div
              className="mr-[8vw] flex h-[min(44vw,550px)] w-[min(44vw,550px)] items-center justify-center"
              data-globe
              data-globe-pos
            >
              {isDesktop === true ? (
                <Suspense fallback={<GlobePlaceholder />}>
                  <LazyMentamarkGlobe />
                </Suspense>
              ) : (
                <GlobePlaceholder />
              )}
            </div>
          </div>
        </div>

        {/* ─── Hero ─────────────────────────────────────────── */}
        <section
          className="relative flex min-h-[600px] flex-col justify-between overflow-x-clip pb-10 pt-28 text-ink-foreground sm:pt-32 lg:max-h-[800px] lg:min-h-[660px] lg:pb-14 lg:pt-36"
          style={{
            background: "linear-gradient(135deg, #0C1440 0%, #1E2A68 100%)",
          }}
          data-globe-stage="hero"
        >
          <MinimalHeroShader />
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-3 sm:px-6 lg:px-8">
            <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="font-jakarta lg:col-span-6">
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className="h-[1.5px] w-6 shrink-0 bg-[#F5B335]"
                    aria-hidden
                  />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5B335]">
                    AML/CFT/CPF COMPLIANCE, RISK ADVISORY, TRAINING, INTERNAL AUDIT
                  </p>
                </div>

                <h1
                  className="font-editorial text-[clamp(2.85rem,4.8vw,4.65rem)] font-semibold leading-[1.06] tracking-[-0.02em]"
                  data-clip
                >
                  <span className="block text-white">Compliant.</span>
                  <span className="block whitespace-nowrap text-white">
                    Inspection-ready.
                  </span>
                  <span className="block italic text-[#F5B335]">
                    Protected.
                  </span>
                </h1>

                <p
                  className="mt-5 max-w-md text-base text-[#CBD5E1] lg:text-lg"
                  data-reveal
                >
                  Regulatory compliance advisory for UAE financial institutions
                  and DNFBPs.
                </p>

                <div className="mt-7 flex flex-wrap gap-3.5" data-reveal>
                  <Link
                    to="/contact"
                    className="rounded-[4px] bg-[#F5B335] px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#E5A424]"
                  >
                    Book a consultation
                  </Link>
                  <a
                    href="/assets/mentamark-brochure.pdf"
                    className="rounded-[4px] border border-white/45 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white"
                    download
                  >
                    Download brochure
                  </a>
                </div>
              </div>

              {/* Right — globe slot (desktop: sticky overlay; mobile: inline) */}
              <div className="relative flex items-center justify-center lg:col-span-6 lg:justify-end">
                <div
                  className="hidden h-[460px] w-full max-w-[480px] items-center justify-center lg:flex"
                  aria-hidden
                />
                <div
                  className="flex h-[280px] w-full max-w-[460px] items-center justify-center sm:h-[360px] lg:hidden"
                  data-globe-mobile
                >
                  {isDesktop === false ? (
                    <Suspense fallback={<GlobePlaceholder />}>
                      <LazyMentamarkGlobe />
                    </Suspense>
                  ) : (
                    <GlobePlaceholder />
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Architectural Anchor Strip */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-[11px] uppercase tracking-[0.16em] text-[#CBD5E1]/75 lg:mt-12">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold text-[#F5B335]">
                  UAE Supervisory Alignment
                </span>
                <span>CBUAE · DFSA · FSRA · VARA · SCA · MOE</span>
              </div>
              <a
                href="#credentials"
                className="hidden items-center gap-2 transition-colors hover:text-white sm:flex"
              >
                <span>Scroll to explore</span>
                <span aria-hidden>↓</span>
              </a>
            </div>
          </div>
        </section>

        {/* ─── Sections 2, 3 & 4: Shared Light Silk Shader Backdrop ── */}
        <div className="relative overflow-x-clip bg-[#F6F8FC]">
          <SilkShaderCanvas
            variant="light"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          />
          <div data-globe-hide>
            <CredentialsSection />
          </div>
          <div className="relative">
            <div
              className="pointer-events-none absolute left-[6vw] top-24 h-40 w-40"
              data-globe-dock
              data-globe-scale="0.72"
              data-globe-y="50"
              aria-hidden
            />
            <ComplianceServicesSection />
          </div>
          <div className="relative">
            <div
              className="pointer-events-none absolute right-[6vw] top-24 h-40 w-40"
              data-globe-dock
              data-globe-scale="0.78"
              data-globe-y="50"
              aria-hidden
            />
            <Suspense fallback={<div className="min-h-[600px]" />}>
              <LazyEngagementStackSection />
            </Suspense>
          </div>
        </div>
        <div data-globe-fade aria-hidden />
      </div>

      {/* ─── Regulatory matrix (globe has faded out above) ── */}
      <RegulatoryMatrix />

      {/* ─── Team ─────────────────────────────────────────── */}
      <TeamGrid />

      {/* ─── Testimonials — hidden until approved quotes exist ── */}
      <Testimonials />

      {/* ─── FAQ ──────────────────────────────────────────── */}
      <FAQSection />

      {/* ─── Closing CTA ──────────────────────────────────── */}
      <CTABand />
    </div>
  );
}
