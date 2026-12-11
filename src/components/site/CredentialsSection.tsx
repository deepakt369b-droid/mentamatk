import { useEffect, useRef, useState } from "react";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)";

export function CredentialsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setRevealed(true);
      return;
    }

    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cardMotionStyle = (index: number): React.CSSProperties => {
    if (reducedMotion) return {};
    return {
      opacity: revealed ? 1 : 0,
      transform: revealed ? "translateY(0)" : "translateY(18px)",
      transitionDelay: `${index * 80}ms`,
    };
  };

  return (
    <section
      id="credentials"
      aria-label="Experience"
      className="relative z-10 overflow-x-clip pb-12 pt-20 lg:pb-16 lg:pt-28"
    >
      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Editorial Section Header */}
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
          <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0C1440] sm:text-xs">
            INSTITUTIONAL CREDENTIALS
          </p>
        </div>

        <h2 className="mb-10 font-editorial text-[clamp(2.1rem,3.8vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] lg:mb-12">
          <span className="text-[#0C1440]">Your partner in </span>
          <span className="italic text-[#1E2A68]">regulatory compliance.</span>
        </h2>

        {/* Three-Column Architectural Card Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-8"
        >
          {/* Card 1 — 70+ */}
          <div
            style={cardMotionStyle(0)}
            className="relative flex min-h-[230px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#CBD5E1]/90 bg-white/80 p-7 shadow-[0_14px_34px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md transition-[transform,opacity] duration-500 ease-out hover:-translate-y-1 lg:min-h-[320px] lg:p-10"
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-7 top-0 z-20 h-[16px] w-[76px] bg-[#F5B335]"
              aria-hidden
            />
            <div className="font-editorial text-[clamp(3.25rem,4.5vw,4.5rem)] font-semibold leading-none tracking-tight">
              <span className="sr-only">70+</span>
              <span aria-hidden="true">
                <span className="text-[#0C1440]">70</span>
                <span className="font-light text-[#F5B335]">+</span>
              </span>
            </div>
            <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              Combined senior years in regulation, banking and audit
            </p>
          </div>

          {/* Card 2 — Ex-Regulator (Featured Dark Silk Shader Centerpiece) */}
          <div
            style={cardMotionStyle(1)}
            className="relative flex min-h-[230px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#2A3B8F]/70 bg-[#0C1440] p-7 shadow-[0_22px_48px_-18px_rgba(12,20,64,0.45)] transition-[transform,opacity] duration-500 ease-out hover:-translate-y-1 lg:min-h-[320px] lg:p-10"
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-7 top-0 z-20 h-[16px] w-[76px] bg-[#F5B335]"
              aria-hidden
            />
            <SilkShaderCanvas
              variant="dark"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            />
            <div
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0C1440]/55 via-transparent to-transparent"
              aria-hidden
            />
            <div className="relative z-10">
              <div className="font-editorial text-[clamp(2.25rem,3.1vw,3rem)] font-semibold leading-tight text-white">
                Ex-Regulator
              </div>
              <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[15px] leading-relaxed text-[#E2E8F0]">
                Advisory led by a former Central Bank examiner
              </p>
            </div>
          </div>

          {/* Card 3 — End-to-End */}
          <div
            style={cardMotionStyle(2)}
            className="relative flex min-h-[230px] flex-col justify-end overflow-hidden rounded-[12px] border border-[#CBD5E1]/90 bg-white/80 p-7 shadow-[0_14px_34px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md transition-[transform,opacity] duration-500 ease-out hover:-translate-y-1 lg:min-h-[320px] lg:p-10"
          >
            <div
              style={{ clipPath: TAB_CLIP_PATH }}
              className="absolute left-7 top-0 z-20 h-[16px] w-[76px] bg-[#F5B335]"
              aria-hidden
            />
            <div className="font-editorial text-[clamp(2.25rem,3.1vw,3rem)] font-semibold leading-tight text-[#0C1440]">
              End-to-End
            </div>
            <div className="my-5 h-[2px] w-11 bg-[#F5B335]" aria-hidden />
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              One team, from first advisory to independent audit
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
