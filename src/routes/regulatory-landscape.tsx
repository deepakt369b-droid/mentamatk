import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";
import { orgJsonLd } from "@/lib/content";
import { PageHero } from "@/components/site/PageHero";
import { CTABand, RegulatoryMatrix, SectorList } from "@/components/site/Sections";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://www.mentamark.com",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Regulatory landscape",
      item: "https://www.mentamark.com/regulatory-landscape",
    },
  ],
};

export const Route = createFileRoute("/regulatory-landscape")({
  head: () => ({
    meta: pageMeta(
      "UAE Regulatory Landscape — CBUAE, SCA, DFSA, FSRA, VARA | Méntämark",
      "Who supervises whom in the UAE: financial sector and DNFBP supervisors, the UAE FIU, EOCN sanctions obligations, NRA findings and FATF standards.",
    ),
    links: [
      { rel: "canonical", href: "https://www.mentamark.com/regulatory-landscape" },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(orgJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
    ],
  }),
  component: Page,
});

const JUMP_LINKS = [
  { id: "authorities", label: "Supervisory Authorities" },
  { id: "sectors", label: "Financial Institutions & DNFBPs" },
] as const;

const JURISDICTIONS = [
  { id: "all", label: "All Jurisdictions" },
  { id: "mainland", label: "UAE Mainland" },
  { id: "difc", label: "DIFC (DFSA)" },
  { id: "adgm", label: "ADGM (FSRA)" },
] as const;

function Page() {
  const ref = useRef<HTMLDivElement>(null);
  const [activeJump, setActiveJump] = useState<string>("authorities");
  const [jurisdiction, setJurisdiction] = useState<string>("all");
  useScrollMotion(ref);

  const jumpTo = (id: string) => {
    setActiveJump(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        eyebrow="Regulatory landscape"
        title={
          <>
            <span className="text-white">Multiple regulators, one challenge: </span>
            <span className="italic text-[#F5B335]">staying compliant.</span>
          </>
        }
        tone="ink"
      >
        UAE businesses answer to more than one supervisor. These are the
        authorities we work with, and the firms each one oversees.
      </PageHero>

      {/* Sticky Section & Jurisdiction Bar */}
      <div className="sticky top-[68px] z-30 border-b border-[#CBD5E1]/85 bg-white/92 backdrop-blur-md lg:top-[76px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3 lg:px-10">
          <nav aria-label="Regulatory sections" className="flex items-center gap-2">
            {JUMP_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className={`min-h-[38px] rounded-[6px] px-3.5 py-1.5 font-jakarta text-xs font-medium transition-colors sm:text-[13px] ${
                  activeJump === item.id
                    ? "bg-[#0C1440] text-white"
                    : "text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0C1440]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {JURISDICTIONS.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => {
                  setJurisdiction(j.id);
                  jumpTo("authorities");
                }}
                className={`min-h-[34px] whitespace-nowrap rounded-[5px] px-3 py-1 font-jakarta text-xs transition-colors ${
                  jurisdiction === j.id
                    ? "bg-[#F5B335] font-semibold text-[#0C1440]"
                    : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#1E2A68] hover:text-[#0C1440]"
                }`}
              >
                {j.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div id="authorities" className="scroll-mt-[140px]">
        <RegulatoryMatrix withHead={false} />
      </div>

      <div id="sectors" className="scroll-mt-[140px]">
        <SectorList />
      </div>

      <CTABand />
    </div>
  );
}
