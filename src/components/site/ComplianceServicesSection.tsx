import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Blackboard,
  Briefcase,
  CheckmarkBadge,
  DocumentCheckmark,
  Eye,
  ScaleBalance,
  Shield,
  Wrench,
} from "@/components/icons/nvidia";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";

interface DisciplineItem {
  id: string;
  title: string;
  caption: string;
  Icon: typeof Shield;
}

const DISCIPLINES: DisciplineItem[] = [
  {
    id: "service-01",
    title: "AML/CFT/CPF Compliance Advisory",
    caption: "Frameworks, policies and expert guidance.",
    Icon: Shield,
  },
  {
    id: "service-02",
    title: "Outsourced Compliance Function",
    caption: "We run day-to-day compliance for you.",
    Icon: Briefcase,
  },
  {
    id: "service-03",
    title: "Risk Assessment & Advisory",
    caption: "Enterprise-wide, PF and sanctions risk.",
    Icon: ScaleBalance,
  },
  {
    id: "service-04",
    title: "Mandatory Training",
    caption: "Tailored, evidenced AML/CFT training.",
    Icon: Blackboard,
  },
  {
    id: "service-05",
    title: "Internal Audit",
    caption: "Risk-based assurance over controls.",
    Icon: Eye,
  },
  {
    id: "service-06",
    title: "AML AUP Audits",
    caption: "Independent agreed-upon procedures.",
    Icon: DocumentCheckmark,
  },
  {
    id: "service-07",
    title: "Gap Assessments & Remediation",
    caption: "Action plans against inspection findings.",
    Icon: Wrench,
  },
  {
    id: "service-08",
    title: "Regulatory Validations",
    caption: "Independent testing of systems & models.",
    Icon: CheckmarkBadge,
  },
];

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)";

export function ComplianceServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setInView(true);
      return;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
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
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const show = reducedMotion || inView;

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-label="Compliance Services"
      className="relative z-10 overflow-x-clip pb-20 pt-8 lg:pb-28 lg:pt-12"
    >
      {/* Architectural Container */}
      <div className="relative z-[1] mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Balanced 2-Column Editorial Header */}
        <div className="grid grid-cols-1 items-end gap-8 pb-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0C1440] sm:text-xs">
                COMPLIANCE SERVICES
              </p>
            </div>

            <h2 className="font-editorial text-[clamp(2.2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span
                  style={{
                    transform: show ? "translateY(0%)" : "translateY(105%)",
                    transition: reducedMotion
                      ? "none"
                      : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="block text-[#0C1440]"
                >
                  Eight disciplines.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  style={{
                    transform: show ? "translateY(0%)" : "translateY(105%)",
                    transition: reducedMotion
                      ? "none"
                      : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1) 90ms",
                  }}
                  className="block italic text-[#1E2A68]"
                >
                  One accountable team.
                </span>
              </span>
            </h2>
          </div>

          {/* Right Column */}
          <div
            style={{
              opacity: show ? 1 : 0,
              transform: show ? "translateY(0)" : "translateY(14px)",
              transition: reducedMotion
                ? "none"
                : "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
            }}
            className="space-y-4 lg:col-span-6"
          >
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              From AML/CFT frameworks and outsourced compliance to internal
              audit and independent validations, one senior team covers the full
              regulatory lifecycle.
            </p>
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              Engage a single discipline or the whole programme — scoped to your
              size, sector and supervisor.
            </p>
            <div className="pt-2">
              <Link
                to="/services"
                className="group relative inline-flex -skew-x-[14deg] items-center overflow-hidden bg-[#F5B335] px-7 py-3.5 shadow-[0_12px_26px_-10px_rgba(245,179,53,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E5A424]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[200%]"
                />
                <span className="relative z-10 flex skew-x-[14deg] items-center gap-2 whitespace-nowrap font-jakarta text-sm font-semibold text-[#0C1440]">
                  Explore all 8 services
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive 4x2 Architectural Service Card Grid */}
        <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {DISCIPLINES.map((item, i) => {
            const isActive = activeIndex === i;
            const Icon = item.Icon;

            return (
              <Link
                key={item.id}
                to="/services"
                hash={item.id}
                onMouseEnter={() => setActiveIndex(i)}
                onFocus={() => setActiveIndex(i)}
                style={{
                  opacity: show ? 1 : 0,
                  transform: show ? undefined : "translateY(16px)",
                  transitionDelay: reducedMotion ? "0ms" : `${120 + i * 45}ms`,
                }}
                className={`group relative flex min-h-[195px] flex-col justify-between overflow-hidden rounded-[12px] p-6 transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B335] lg:min-h-[228px] lg:p-7 ${
                  isActive
                    ? "-translate-y-1 border border-[#2A3B8F]/80 bg-[#0C1440] text-white shadow-[0_22px_44px_-16px_rgba(12,20,64,0.45)]"
                    : "border border-[#CBD5E1]/90 bg-white/85 text-[#0C1440] shadow-[0_12px_30px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md hover:-translate-y-1"
                }`}
              >
                {/* Slanted Top-Left Gold Accent Tab */}
                <span
                  style={{ clipPath: TAB_CLIP_PATH }}
                  className="absolute left-6 top-0 z-20 h-[10px] w-[56px] bg-[#F5B335]"
                  aria-hidden
                />

                {/* Active Dark Royal-Navy Silk Shader Handoff (Max 1 WebGL Context) */}
                {isActive && (
                  <>
                    <SilkShaderCanvas
                      variant="dark"
                      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
                    />
                    <span
                      className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0C1440]/60 via-transparent to-transparent"
                      aria-hidden
                    />
                  </>
                )}

                {/* Top Row: Icon & Arrow */}
                <div className="relative z-10 flex items-center justify-between pt-2">
                  <Icon
                    size={22}
                    className={`transition-colors duration-300 ${
                      isActive ? "text-[#F5B335]" : "text-[#1E2A68]"
                    }`}
                    aria-hidden
                  />
                  <ArrowUpRight
                    size={18}
                    className={`transition-all duration-300 ${
                      isActive
                        ? "-translate-y-0.5 translate-x-0.5 text-[#F5B335]"
                        : "text-[#94A3B8]"
                    }`}
                    aria-hidden
                  />
                </div>

                {/* Bottom Copy Block */}
                <div className="relative z-10 mt-6">
                  <h3
                    className={`font-editorial text-[1.15rem] font-semibold leading-snug tracking-tight transition-colors duration-300 ${
                      isActive ? "text-white" : "text-[#0C1440]"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <div
                    className={`my-3 h-[2px] bg-[#F5B335] transition-all duration-300 ${
                      isActive ? "w-11 opacity-100" : "w-8 opacity-80"
                    }`}
                    aria-hidden
                  />
                  <p
                    className={`font-jakarta text-[13.5px] leading-relaxed transition-colors duration-300 ${
                      isActive ? "text-[#E2E8F0]" : "text-[#475569]"
                    }`}
                  >
                    {item.caption}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
