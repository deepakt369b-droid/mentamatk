import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Blackboard,
  Briefcase,
  CheckmarkBadge,
  ChevronDown,
  DocumentCheckmark,
  Eye,
  ScaleBalance,
  Shield,
  Wrench,
} from "@/components/icons/nvidia";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import {
  ENTITY_SECTORS,
  SERVICES_DOSSIERS,
  type EntitySector,
  type ServiceDossier,
  type ServiceIconKey,
} from "@/components/services/ServicesDossierData";
import { ScopeProposalModal } from "@/components/services/ScopeProposalModal";
import { pageMeta } from "@/lib/seo";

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
      name: "Services",
      item: "https://www.mentamark.com/services",
    },
  ],
};

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: pageMeta(
      "Services — AML/CFT, Risk, Audit & Validations | Méntämark",
      "Eight compliance disciplines for UAE regulated entities: AML/CFT/CPF advisory, outsourced compliance, risk assessment, training, internal audit, AML AUP audits, gap remediation and regulatory validations.",
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com/services" }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
    ],
  }),
  component: ServicesPage,
});

const ICON_MAP: Record<ServiceIconKey, typeof Shield> = {
  Shield,
  Briefcase,
  ScaleBalance,
  Blackboard,
  Eye,
  DocumentCheckmark,
  Wrench,
  CheckmarkBadge,
};

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)";

function ServiceDossierCard({
  service,
  reducedMotion,
  onRequestProposal,
}: {
  service: ServiceDossier;
  reducedMotion: boolean;
  onRequestProposal: (s: ServiceDossier) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const Icon = ICON_MAP[service.iconKey];

  useEffect(() => {
    const el = cardRef.current;
    if (!el || reducedMotion || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const show = reducedMotion || inView;

  return (
    <article
      ref={cardRef}
      id={service.id}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? "translateY(0)" : "translateY(16px)",
        transition: reducedMotion
          ? "none"
          : "opacity 480ms cubic-bezier(0.22, 1, 0.36, 1), transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="scroll-mt-[168px] border-b border-[#E2E8F0] py-12 first:pt-4 last:border-b-0 lg:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Title, Summary & Sectors */}
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Icon size={18} className="text-[#1E2A68]" aria-hidden />
            <span className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              {service.categoryTag}
            </span>
          </div>

          <h2 className="font-editorial mt-3 text-2xl font-semibold leading-tight tracking-tight text-[#0C1440] sm:text-[1.85rem]">
            {service.title}
          </h2>

          <p className="font-jakarta mt-4 text-[15px] leading-relaxed text-[#475569]">
            {service.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {service.sectors.map((sector) => (
              <span
                key={sector}
                className="rounded-[4px] border border-[#E2E8F0] bg-white px-2.5 py-1 font-jakarta text-xs text-[#334155]"
              >
                {sector}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Deliverables, Scope & Action */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <h3 className="font-jakarta mb-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
              Core Deliverables
            </h3>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-[1.5px] w-2.5 shrink-0 bg-[#F5B335]"
                    aria-hidden
                  />
                  <span className="font-jakarta text-sm leading-snug text-[#1E293B]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#E2E8F0] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
                className="flex min-h-[40px] items-center gap-2 font-jakarta text-xs font-semibold uppercase tracking-[0.12em] text-[#475569] transition-colors hover:text-[#0C1440]"
              >
                <span>Scope &amp; supervisory alignment</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-300 ${
                    expanded ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>

              <button
                type="button"
                onClick={() => onRequestProposal(service)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-[#0C1440] bg-white px-4 py-2 font-jakarta text-xs font-semibold text-[#0C1440] transition-colors hover:bg-[#0C1440] hover:text-white"
              >
                Request scope proposal
                <ArrowUpRight size={14} aria-hidden />
              </button>
            </div>

            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E2E8F0]/70 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="font-jakarta text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                      Typical Duration
                    </p>
                    <p className="font-jakarta mt-1 text-sm font-medium text-[#0C1440]">
                      {service.duration}
                    </p>
                  </div>
                  <div>
                    <p className="font-jakarta text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                      Supervisory Alignment
                    </p>
                    <p className="font-jakarta mt-1 text-sm font-medium text-[#0C1440]">
                      {service.supervisors}
                    </p>
                  </div>
                  <p className="font-jakarta text-sm leading-relaxed text-[#475569] sm:col-span-2">
                    {service.approachDetails}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function ServicesPage() {
  const [selectedSector, setSelectedSector] = useState<EntitySector | "All">(
    "All",
  );
  const [activeId, setActiveId] = useState<string>(SERVICES_DOSSIERS[0].id);
  const [modalService, setModalService] = useState<ServiceDossier | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Deep-link hash scroll on mount
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const match = SERVICES_DOSSIERS.find((s) => s.id === hash);
    if (!match) return;

    const timer = window.setTimeout(() => {
      document.getElementById(match.id)?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const filteredServices =
    selectedSector === "All"
      ? SERVICES_DOSSIERS
      : SERVICES_DOSSIERS.filter((s) => s.sectors.includes(selectedSector));

  // Track active dossier via IntersectionObserver
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );

    for (const s of filteredServices) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [filteredServices]);

  const handleJumpClick = (serviceId: string) => {
    const isVisible = filteredServices.some((s) => s.id === serviceId);
    if (!isVisible) {
      setSelectedSector("All");
    }
    setActiveId(serviceId);

    window.requestAnimationFrame(() => {
      document.getElementById(serviceId)?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. Dark Silk Shader Hero Banner */}
      <section className="relative overflow-x-clip border-b border-white/10 bg-[#0C1440] pb-14 pt-28 sm:pt-32 lg:pb-16 lg:pt-36">
        <SilkShaderCanvas
          variant="dark"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0C1440]/45 via-[#0C1440]/20 to-[#0C1440]/75"
          aria-hidden
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 font-jakarta text-xs text-[#CBD5E1]/80"
          >
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className="transition-colors hover:text-white"
            >
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-[#F5B335]">Services</span>
          </nav>

          {/* 2-Column Editorial Split */}
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="h-[2px] w-6 shrink-0 bg-[#F5B335]"
                  aria-hidden
                />
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                  PRACTICE AREAS · UAE REGULATORY ADVISORY
                </p>
              </div>
              <h1 className="font-editorial text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-[1.06] tracking-[-0.02em]">
                <span className="text-white">Our services </span>
                <span className="italic text-[#F5B335]">at a glance.</span>
              </h1>
            </div>

            <div className="lg:col-span-5">
              <p className="font-jakarta text-[15.5px] leading-relaxed text-[#E2E8F0]">
                Eight integrated compliance, risk, training, and independent
                assurance disciplines—led by former regulators and senior
                practitioners across UAE financial institutions and DNFBPs.
              </p>
            </div>
          </div>

          {/* Bottom Architectural Trust Strip */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 font-jakarta text-[11px] uppercase tracking-[0.15em] text-[#CBD5E1]/85">
            <div>
              <span className="mr-3 font-semibold text-[#F5B335]">
                UAE Supervisory Alignment
              </span>
              <span>CBUAE · DFSA · FSRA · VARA · SCA · MOE</span>
            </div>
            <span>Senior-Led Execution · Mainland, DIFC &amp; ADGM</span>
          </div>
        </div>
      </section>

      {/* 2. Sticky Discipline Jump Rail & Entity Sector Filter Bar */}
      <div className="sticky top-[68px] z-30 border-b border-[#CBD5E1]/85 bg-white/92 shadow-[0_10px_28px_-18px_rgba(12,20,64,0.16)] backdrop-blur-md lg:top-[76px]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          {/* Row 1: Quick-Jump Discipline Tabs */}
          <nav
            aria-label="Jump to a service"
            className="no-scrollbar flex scroll-px-4 items-center gap-1.5 overflow-x-auto py-3 sm:gap-2"
          >
            {SERVICES_DOSSIERS.map((s) => {
              const isActive = activeId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleJumpClick(s.id)}
                  className={`relative min-h-[38px] whitespace-nowrap rounded-[6px] px-3.5 py-2 font-jakarta text-xs font-medium transition-colors sm:text-[13px] ${
                    isActive
                      ? "border border-[#0C1440] bg-[#0C1440] text-white"
                      : "text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0C1440]"
                  }`}
                >
                  {s.shortLabel}
                  {isActive && (
                    <span
                      className="absolute inset-x-3 bottom-0.5 h-[2px] bg-[#F5B335]"
                      aria-hidden
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Row 2: Entity Sector Filter Pills */}
          <div className="flex items-center justify-between gap-4 border-t border-[#E2E8F0]/80 py-2.5">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedSector("All")}
                className={`min-h-[34px] whitespace-nowrap rounded-[5px] px-3 py-1 font-jakarta text-xs transition-colors ${
                  selectedSector === "All"
                    ? "bg-[#F5B335] font-semibold text-[#0C1440]"
                    : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#1E2A68] hover:text-[#0C1440]"
                }`}
              >
                All entities
              </button>
              {ENTITY_SECTORS.map((sector) => {
                const isSelected = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setSelectedSector(sector)}
                    className={`min-h-[34px] whitespace-nowrap rounded-[5px] px-3 py-1 font-jakarta text-xs transition-colors ${
                      isSelected
                        ? "bg-[#F5B335] font-semibold text-[#0C1440]"
                        : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#1E2A68] hover:text-[#0C1440]"
                    }`}
                  >
                    {sector}
                  </button>
                );
              })}
            </div>

            <p className="hidden whitespace-nowrap font-jakarta text-xs text-[#64748B] sm:block">
              Showing {filteredServices.length} of {SERVICES_DOSSIERS.length}{" "}
              disciplines
            </p>
          </div>
        </div>
      </div>

      {/* 3. Editorial Discipline Rows */}
      <section className="relative overflow-x-clip bg-[#F8FAFC] py-12 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          {filteredServices.map((service) => (
            <ServiceDossierCard
              key={service.id}
              service={service}
              reducedMotion={reducedMotion}
              onRequestProposal={setModalService}
            />
          ))}
        </div>
      </section>

      {/* 4. Unified Dark Silk Closing CTA Band */}
      <section className="relative overflow-x-clip bg-[#0C1440] py-16 lg:py-20">
        <SilkShaderCanvas
          variant="dark"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[#0C1440]/45"
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
              MULTI-DISCIPLINE ENGAGEMENTS
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
              <span className="text-white">Need a tailored </span>
              <span className="italic text-[#F5B335]">
                regulatory roadmap?
              </span>
            </h2>
            <p className="font-jakarta mt-3 max-w-xl text-[15px] leading-relaxed text-[#E2E8F0]">
              Combine advisory, training, internal audit, or validation into a
              single senior-led programme scoped to your UAE supervisor.
            </p>
          </div>

          <Link
            to="/contact"
            className="group relative inline-flex min-h-[44px] shrink-0 -skew-x-[12deg] items-center overflow-hidden bg-[#F5B335] px-7 py-3.5 transition-colors hover:bg-[#E5A424]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[200%]"
            />
            <span className="relative z-10 flex skew-x-[12deg] items-center gap-2 whitespace-nowrap font-jakarta text-sm font-bold text-[#0C1440]">
              Book a consultation
              <ArrowUpRight size={16} aria-hidden />
            </span>
          </Link>
        </div>
      </section>

      {/* Pre-Filled Scope Proposal Modal */}
      <ScopeProposalModal
        service={modalService}
        onClose={() => setModalService(null)}
      />
    </div>
  );
}
