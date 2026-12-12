import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
import {
  ChatSingle,
  CheckmarkBadge,
  MagnifyingGlass,
  Pen,
  Wrench,
} from "@/components/icons/nvidia";

interface EngagementStep {
  slug: string;
  title: string;
  phase: string;
  lead: string;
  body: string;
  deliverables: [string, string, string];
  Icon: typeof ChatSingle;
}

const ENGAGEMENT_STEPS: EngagementStep[] = [
  {
    slug: "understand",
    title: "Understand",
    phase: "Discovery & Scoping",
    lead: "Mapping your business model, licensing permissions, product flows, and UAE supervisory obligations.",
    body: "Before writing a single policy, our senior practitioners dissect your customer segments, payment rails, and cross-border exposure across CBUAE, DFSA, FSRA, VARA, and Ministry of Economy mandates—establishing an accurate regulatory baseline tailored to your entity's risk profile.",
    deliverables: [
      "Regulatory Obligation Mapping",
      "License & Scope Review",
      "Stakeholder Discovery",
    ],
    Icon: ChatSingle,
  },
  {
    slug: "assess",
    title: "Assess",
    phase: "Diagnostic Review",
    lead: "Benchmarking existing governance, controls, and transaction data against UAE regulatory expectations.",
    body: "We conduct forensic gap assessments across your AML/CFT/CPF policies, Enterprise-Wide Risk Assessment (EWRA), sanctions screening calibration, and goAML reporting quality—pinpointing control weaknesses before thematic inspections or statutory audits uncover them.",
    deliverables: [
      "EWRA & Control Benchmarking",
      "goAML & Sanctions Testing",
      "Inspection Gap Matrix",
    ],
    Icon: MagnifyingGlass,
  },
  {
    slug: "design",
    title: "Design",
    phase: "Framework Architecture",
    lead: "Engineering practical, proportionate compliance frameworks built around how your teams actually operate.",
    body: "No generic off-the-shelf templates. We author board-ready compliance manuals, customer due diligence (CDD/EDD) workflows, escalation protocols, and proliferation financing controls that satisfy UAE examiners while preserving commercial speed and operational clarity.",
    deliverables: ["Tailored AML/CFT Policies", "CDD & EDD Workflows", "Risk Scoring Architecture"],
    Icon: Pen,
  },
  {
    slug: "implement",
    title: "Implement",
    phase: "Operational Rollout",
    lead: "Embedding policies, screening systems, and governance routines directly with your leadership and front line.",
    body: "Our advisors work alongside your MLRO, Compliance Officer, and operations teams to configure alert tuning, roll out role-specific mandatory AML/CFT training for Board and staff, and clear remediation action plans on schedule with documented audit trails.",
    deliverables: ["MLRO & Staff Training", "System & Alert Calibration", "Remediation Execution"],
    Icon: Wrench,
  },
  {
    slug: "assure",
    title: "Assure",
    phase: "Independent Verification",
    lead: "Independent testing, validation, and executive reporting that keep your institution permanently inspection-ready.",
    body: "Through risk-based internal audits, AML Agreed-Upon Procedures (AUP) engagements, and independent model validations, we deliver defensible assurance reports to your Board and Audit Committee—verifying sustained effectiveness long after initial implementation.",
    deliverables: [
      "Independent AML AUP Audits",
      "System & Model Validation",
      "Board Assurance Reporting",
    ],
    Icon: CheckmarkBadge,
  },
];

const LOTTIE_FETCH_ATTEMPTS = 3;
const LOTTIE_RETRY_BASE_MS = 600;

/** Retries transient origin/CDN failures (e.g. 502) so the animation never sticks on its placeholder. */
async function fetchLottieJson(url: string): Promise<unknown> {
  for (let attempt = 0; attempt < LOTTIE_FETCH_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // network error: fall through to retry
    }
    await new Promise((r) => setTimeout(r, LOTTIE_RETRY_BASE_MS * 2 ** attempt));
  }
  return null;
}

const COVER_EVENT = "engagement-cover";
const COVERED_PROGRESS = 0.98;

function setCovered(card: HTMLElement, covered: boolean) {
  const next = covered ? "true" : "false";
  if (card.dataset["covered"] === next) return;
  card.dataset["covered"] = next;
  card.dispatchEvent(new Event(COVER_EVENT));
}

const TAB_CLIP_PATH = "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)";

function EngagementLottie({ slug, reducedMotion }: { slug: string; reducedMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let playObserver: IntersectionObserver | null = null;
    let booted = false;
    let bootTimer: ReturnType<typeof setTimeout> | null = null;
    let onCoverChange: (() => void) | null = null;

    const loadLottie = () => {
      if (booted || cancelled) return;
      booted = true;
      if (bootTimer) {
        clearTimeout(bootTimer);
        bootTimer = null;
      }

      Promise.all([
        import("lottie-web").then((mod) => mod.default),
        fetchLottieJson(`/lottie/engagement-${slug}.json`),
      ])
        .then(([lottie, animationData]) => {
          if (cancelled || !lottie || !animationData || !containerRef.current) {
            return;
          }

          const anim = lottie.loadAnimation({
            container: containerRef.current,
            renderer: "svg",
            loop: !reducedMotion,
            autoplay: false,
            animationData,
          });

          animRef.current = anim;
          setLoaded(true);

          if (reducedMotion) {
            anim.goToAndStop(0, true);
            return;
          }

          // A sticky card fully covered by the next one still "intersects",
          // so also pause while covered — only the card on top animates.
          const card = containerRef.current.closest<HTMLElement>("[data-engagement-card]");
          let inView = false;
          const sync = () => {
            if (inView && card?.dataset["covered"] !== "true") anim.play();
            else anim.pause();
          };
          onCoverChange = sync;
          card?.addEventListener(COVER_EVENT, sync);

          playObserver = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) inView = entry.isIntersecting;
              sync();
            },
            { threshold: 0.2 },
          );

          playObserver.observe(containerRef.current);
        })
        .catch(() => {
          // Keep fallback frame if local JSON or lottie-web fails to load.
        });
    };

    if (typeof IntersectionObserver === "undefined") {
      loadLottie();
      return () => {
        cancelled = true;
        animRef.current?.destroy();
        animRef.current = null;
      };
    }

    // Boot when the card comes within a generous preload margin of the viewport.
    const bootObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            bootObserver.disconnect();
            loadLottie();
            break;
          }
        }
      },
      { rootMargin: "600px 0px" },
    );

    bootObserver.observe(container);

    // Fallback: always boot shortly after mount so the animation is ready even
    // when IntersectionObserver misfires (e.g. section sits just below a tall hero).
    bootTimer = setTimeout(() => {
      bootTimer = null;
      if (!booted) loadLottie();
    }, 1500);

    return () => {
      cancelled = true;
      if (bootTimer) clearTimeout(bootTimer);
      bootObserver.disconnect();
      playObserver?.disconnect();
      if (onCoverChange) {
        container
          .closest("[data-engagement-card]")
          ?.removeEventListener(COVER_EVENT, onCoverChange);
      }
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, [slug, reducedMotion]);

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        ref={containerRef}
        className="h-full max-h-[200px] w-full max-w-[320px] lg:max-h-[340px] lg:max-w-[440px]"
      />
      {!loaded && (
        <div
          className="pointer-events-none absolute h-28 w-28 rounded-2xl border border-[#CBD5E1]/70 bg-white/70"
          aria-hidden
        />
      )}
    </div>
  );
}

export function EngagementStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (reducedMotion) {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        card.style.transform = "";
        setCovered(card, false);
      });
      veilRefs.current.forEach((veil) => {
        if (veil) veil.style.opacity = "0";
      });
      return;
    }

    let rafId = 0;
    let lastComputeY = window.scrollY;
    const SCROLL_DELTA_THRESHOLD = 3;

    const updateCards = () => {
      rafId = 0;
      lastComputeY = window.scrollY;
      const isDesktop = window.innerWidth >= 1024;
      const total = ENGAGEMENT_STEPS.length;

      for (let i = 0; i < total; i++) {
        const card = cardRefs.current[i];
        const nextCard = cardRefs.current[i + 1];
        const veil = veilRefs.current[i];
        if (!card) continue;

        if (!nextCard) {
          setCovered(card, false);
          card.style.transform = "scale(1)";
          if (veil) veil.style.opacity = "0";
          continue;
        }

        const cardRect = card.getBoundingClientRect();
        const nextRect = nextCard.getBoundingClientRect();
        const stickyTop = isDesktop ? 92 + i * 20 : 74 + i * 10;
        const nextStickyTop = isDesktop ? 92 + (i + 1) * 20 : 74 + (i + 1) * 10;

        const overlapStart =
          cardRect.height > 0 ? stickyTop + cardRect.height * 0.75 : stickyTop + 300;
        const rawProgress =
          (overlapStart - nextRect.top) / Math.max(1, overlapStart - nextStickyTop);
        const progress = Math.min(1, Math.max(0, rawProgress));
        setCovered(card, progress >= COVERED_PROGRESS);

        const targetMinScale = 1 - (total - 1 - i) * 0.025;
        const scale = 1 - progress * (1 - targetMinScale);

        card.style.transform = `scale(${scale.toFixed(4)})`;
        if (veil) {
          veil.style.opacity = (progress * 0.06).toFixed(4);
        }
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateCards);
      }
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastComputeY) < SCROLL_DELTA_THRESHOLD) return;
      lastComputeY = y;
      schedule();
    };

    updateCards();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="engagement"
      className="relative z-10 overflow-x-clip py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Top Editorial Header */}
        <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:mb-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0C1440]">
                HOW WE WORK · ENGAGEMENT METHODOLOGY
              </p>
            </div>
            <h2 className="font-editorial text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
              <span className="text-[#0C1440]">Our structured </span>
              <span className="italic text-[#1E2A68]">engagement approach.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
              Senior-led from kick-off to regulatory closure. Every UAE AML/CFT, risk advisory, and
              audit mandate is executed directly by former examiners and certified practitioners.
            </p>
          </div>
        </div>

        {/* Sticky Stacking Card Deck */}
        <div className="relative space-y-8 pb-8 lg:space-y-12">
          {ENGAGEMENT_STEPS.map((step, index) => {
            const StepIcon = step.Icon;
            return (
              <div
                key={step.slug}
                data-engagement-card
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                style={
                  {
                    "--card-index": index,
                    zIndex: 10 + index,
                    transformOrigin: "center top",
                  } as React.CSSProperties
                }
                className="sticky top-[calc(74px+var(--card-index)*10px)] will-change-transform lg:top-[calc(92px+var(--card-index)*20px)]"
              >
                <div className="relative grid min-h-[430px] grid-cols-1 overflow-hidden rounded-[20px] border border-[#D4DCEB] bg-white shadow-[0_18px_42px_-18px_rgba(12,20,64,0.16)] lg:min-h-[470px] lg:grid-cols-12">
                  {/* Top-Left Slanted Gold Accent Tab */}
                  <span
                    style={{ clipPath: TAB_CLIP_PATH }}
                    className="absolute left-7 top-0 z-20 h-[10px] w-[64px] bg-[#F5B335]"
                    aria-hidden
                  />

                  {/* Subtle darkening veil as subsequent cards stack */}
                  <div
                    ref={(el) => {
                      veilRefs.current[index] = el;
                    }}
                    className="pointer-events-none absolute inset-0 z-20 bg-[#0F172A] opacity-0 transition-opacity duration-75"
                    aria-hidden
                  />

                  {/* Left Column */}
                  <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:p-11">
                    <div>
                      <div className="flex items-center gap-3 pt-1">
                        <span className="rounded-[4px] border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-1 font-jakarta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E2A68]">
                          {step.phase}
                        </span>
                        <StepIcon size={22} className="text-[#1E2A68]" aria-hidden />
                      </div>

                      <h3 className="font-editorial mt-4 text-3xl font-semibold tracking-tight text-[#0C1440] lg:text-[2.65rem]">
                        {step.title}
                      </h3>

                      <div className="my-4 h-[2px] w-10 bg-[#F5B335]" aria-hidden />

                      <p className="font-jakarta text-[15.5px] font-medium leading-snug text-[#1E2A68]">
                        {step.lead}
                      </p>

                      <p className="font-jakarta mt-3 text-[14.5px] leading-relaxed text-[#475569]">
                        {step.body}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#E2E8F0] pt-5">
                      <p className="font-jakarta mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                        Key Deliverables
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {step.deliverables.map((deliverable) => (
                          <span
                            key={deliverable}
                            className="rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 font-jakarta text-xs font-medium text-[#1E2A68]"
                          >
                            {deliverable}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Lottie Stage */}
                  <div className="flex h-[210px] items-center justify-center border-t border-[#E2E8F0]/80 bg-[#F8F9FC]/60 p-6 lg:col-span-5 lg:h-auto lg:border-l lg:border-t-0 lg:p-10">
                    <EngagementLottie slug={step.slug} reducedMotion={reducedMotion} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
