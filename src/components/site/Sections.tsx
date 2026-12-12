import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, ChevronDown, NIcon, type NIconName } from "@/components/icons/nvidia";
import { useEffect, useState } from "react";
import { listTeam } from "@/lib/public.functions";
import { cn } from "@/lib/utils";
import {
  company,
  engagement,
  faqs,
  leadership,
  regulatoryMatrix,
  sectors,
  services,
  testimonials,
} from "@/lib/content";
import { SectionHead, WordReveal } from "./PageHero";
import { MinimalHeroShader } from "./MinimalHeroShader";
import { SilkShaderCanvas } from "./SilkShaderCanvas";
import { TeamLanyardRail } from "@/components/ui/team-lanyard-rail";

// ────────────────────────────────────
// Proof row — one line, three columns, no cards
// ────────────────────────────────────

export function KeyFigures() {
  return (
    <section className="bg-background" aria-label="Experience">
      <div className="container-x py-s8 lg:py-s10">
        <SectionHead
          eyebrow=""
          title={<WordReveal text="Your partner in regulatory compliance." />}
        />
        <dl className="grid gap-10 lg:grid-cols-3 lg:gap-16">
          {company.proofPoints.map((f) => (
            <div key={f.value} data-reveal>
              <dt className="display whitespace-nowrap text-5xl leading-none text-primary lg:text-6xl">
                {f.value}
              </dt>
              <dd className="mt-4 max-w-xs leading-relaxed text-muted-foreground">{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Services — accordion with bare numbers
// ────────────────────────────────────

/** One NVIDIA GUI Icon per discipline, keyed by service slug. */
const SERVICE_ICONS: Record<string, NIconName> = {
  "aml-cft-cpf-compliance-advisory": "Shield",
  "outsourced-compliance-function": "AccountCheck",
  "risk-assessment-advisory": "Crosshair",
  "mandatory-training": "Blackboard",
  "internal-audit": "MagnifyingGlass",
  "aml-aup-audits": "DocumentCheckmark",
  "gap-assessments-remediation": "Wrench",
  "regulatory-validations": "CheckCircle",
};

export function ServiceIndex() {
  return (
    <section className="bg-secondary" aria-label="Compliance services">
      <div className="container-x py-s8 lg:py-s10">
        {/* Executive summary — the globe stays hidden over this full-width grid */}
        <div className="max-w-2xl" data-reveal>
          <p className="doc-ref text-primary">Compliance services</p>
          <h2 className="display mt-8 max-w-md text-4xl lg:text-5xl">
            <WordReveal text="Eight disciplines. One accountable team." />
          </h2>
          <p className="mt-8 max-w-xl leading-relaxed text-muted-foreground">
            From AML/CFT frameworks and outsourced compliance to internal audit and independent
            validations, one senior team covers the full regulatory lifecycle.
          </p>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
            Engage a single discipline or the whole programme — scoped to your size, sector and
            supervisor.
          </p>
          <Link to="/services" className="btn btn-signal mt-10">
            Explore all 8 services
            <ArrowUpRight className="relative top-0.5" />
          </Link>
        </div>

        {/* Compact discipline index — full dossiers live on /services */}
        <ul
          className="mt-s6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4"
          data-stagger
        >
          {services.map((s) => (
            <li key={s.slug} className="bg-secondary">
              <Link
                to="/services/$slug"
                params={{ slug: s.slug }}
                className="group flex h-full flex-col gap-3 p-5 transition-colors duration-200 hover:bg-background motion-reduce:transition-none"
              >
                <span className="flex items-center justify-between">
                  <NIcon
                    name={SERVICE_ICONS[s.slug] ?? "Shield"}
                    size={22}
                    className="shrink-0 text-primary transition-colors group-hover:text-signal motion-reduce:transition-none"
                  />
                </span>
                <span className="text-lg font-normal leading-snug">{s.title}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{s.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Service detail — full deliverables per service (Services page)
// ────────────────────────────────────

export function ServiceDetail() {
  return (
    <section className="bg-background">
      <div className="container-x py-s8 lg:py-s10">
        <div className="grid gap-x-12">
          {services.map((s) => (
            <article
              key={s.slug}
              id={s.slug}
              className="grid scroll-mt-32 gap-8 py-10 lg:grid-cols-12"
              data-reveal
            >
              <div className="lg:col-span-4">
                <span className="flex items-center gap-3">
                  <NIcon
                    name={SERVICE_ICONS[s.slug] ?? "Shield"}
                    size={22}
                    className="shrink-0 text-primary"
                  />
                  <h2 className="text-2xl font-normal lg:text-3xl">{s.title}</h2>
                </span>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.plainSummary}</p>
                <p className="doc-ref mt-6 text-primary">Who this is for</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {s.whoItsFor.map((sector) => (
                    <li
                      key={sector}
                      className="border border-border px-3 py-1 text-xs leading-relaxed text-muted-foreground"
                    >
                      {sector}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  className="link-underline mt-6 inline-flex items-center gap-1 text-sm text-primary"
                >
                  Full scope <ArrowUpRight className="relative top-0.5" />
                </Link>
              </div>
              <div className="lg:col-span-8">
                <ul>
                  {s.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 py-3">
                      <Check className="relative top-1 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border border-border bg-secondary p-5 text-sm leading-relaxed">
                  <span className="doc-ref mb-2 block text-primary">Deliverable</span>
                  {s.outcome}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Regulatory matrix — three equal columns, plain rows
// ────────────────────────────────────

const REGULATOR_ICONS: NIconName[] = ["Bank", "Briefcase", "ScaleBalance"];

export function RegulatoryMatrix({
  withHead = true,
  fadeMarker = false,
}: {
  withHead?: boolean;
  fadeMarker?: boolean;
}) {
  return (
    <section
      className="relative overflow-x-clip bg-[#0C1440] py-20 text-white lg:py-28"
      data-globe-fade={fadeMarker || undefined}
    >
      <SilkShaderCanvas
        variant="dark"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[#0C1440]/45"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        {withHead && (
          <div className="mb-12" data-reveal>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                SUPERVISORY LANDSCAPE
              </p>
            </div>
            <h2 className="font-editorial max-w-3xl text-[clamp(2.1rem,3.8vw,3.4rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
              <span className="text-white">Multiple regulators, one challenge: </span>
              <span className="italic text-[#F5B335]">staying compliant.</span>
            </h2>
          </div>
        )}

        <div
          className="grid grid-cols-1 gap-10 border-t border-white/15 pt-10 lg:grid-cols-3 lg:gap-12"
          role="region"
          aria-label="UAE supervisory authorities"
        >
          {regulatoryMatrix.map((g, gi) => (
            <div key={g.category} data-reveal>
              <h3 className="flex items-center gap-2.5 font-jakarta text-xs font-semibold uppercase tracking-[0.16em] text-[#F5B335]">
                <NIcon name={REGULATOR_ICONS[gi] ?? "Bank"} />
                {g.category}
              </h3>
              <dl className="mt-5 divide-y divide-white/10">
                {g.rows.map((r) => (
                  <div
                    key={r.authority}
                    id={`regulator-${r.authority.toLowerCase().replace(/\s+/g, "-")}`}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <dt className="font-editorial text-lg font-semibold text-white">
                      {r.authority}
                    </dt>
                    <dd className="font-jakarta mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                      {r.scope}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Sectors — two editorial columns with hairlines (Regulatory landscape page)
// ────────────────────────────────────

export function SectorList() {
  const columns = [
    {
      title: "Financial Institutions",
      note: "Licensed and supervised by a financial sector regulator.",
      rows: sectors.fi,
    },
    {
      title: "DNFBPs",
      note: "Supervised for AML/CFT as designated non-financial businesses and professions.",
      rows: sectors.dnfbp,
    },
  ];
  const jurisdictions = [
    {
      name: "UAE Mainland",
      authorities: "CBUAE · SCA · Ministry of Economy · Ministry of Justice",
    },
    { name: "DIFC", authorities: "Dubai Financial Services Authority (DFSA)" },
    { name: "ADGM", authorities: "Financial Services Regulatory Authority (FSRA)" },
  ];
  return (
    <section className="bg-[#F8FAFC] py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="mb-12" data-reveal>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
            <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
              REGULATED SECTORS
            </p>
          </div>
          <h2 className="font-editorial max-w-3xl text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]">
            Built for regulated entities of every size.
          </h2>
        </div>

        <div className="grid gap-12 border-t border-[#E2E8F0] pt-10 lg:grid-cols-2 lg:gap-16">
          {columns.map((col) => (
            <div key={col.title} data-reveal>
              <h3 className="font-editorial text-2xl font-semibold text-[#0C1440]">
                {col.title}
              </h3>
              <p className="font-jakarta mt-2 text-sm leading-relaxed text-[#475569]">
                {col.note}
              </p>
              <ul className="mt-5 grid grid-cols-1 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] sm:grid-cols-2 sm:divide-y-0">
                {col.rows.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-2.5 border-b border-[#E2E8F0] py-3 pr-4 font-jakarta text-sm font-medium text-[#1E293B]"
                  >
                    <span className="h-[1.5px] w-2 shrink-0 bg-[#F5B335]" aria-hidden />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Jurisdiction strip */}
        <div className="mt-16 border-t border-[#E2E8F0] pt-10" data-reveal>
          <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
            Where we work
          </p>
          <ul className="mt-5 grid gap-8 lg:grid-cols-3">
            {jurisdictions.map((j) => (
              <li key={j.name} className="border-l-2 border-[#F5B335] pl-4">
                <p className="font-editorial text-lg font-semibold text-[#0C1440]">
                  {j.name}
                </p>
                <p className="font-jakarta mt-1.5 text-sm leading-relaxed text-[#475569]">
                  {j.authorities}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Engagement — pinned chapter, one active step at a time
// ────────────────────────────────────

export function StepChapter({
  eyebrow,
  title,
  steps,
  invert,
  note,
  globeDock = false,
}: {
  no?: string;
  eyebrow: string;
  title: string;
  steps: { title: string; text?: string; icon?: NIconName }[];
  invert?: boolean;
  note?: string;
  /** Reserve a slot under the step counter for the scroll-choreographed globe. */
  globeDock?: boolean;
}) {
  return (
    <section
      className={cn(
        "pin-chapter relative overflow-hidden",
        invert ? "bg-ink text-ink-foreground" : "bg-secondary text-foreground",
      )}
      data-pin
    >
      {invert && <MinimalHeroShader />}
      {invert && (
        <div
          aria-hidden
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(120deg, rgba(10,14,38,0.5) 0%, rgba(10,14,38,0.28) 60%, rgba(10,14,38,0.12) 100%)",
          }}
        />
      )}
      <div className="container-x relative z-10 grid gap-10 py-s7 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className={invert ? "text-signal" : "text-primary"}>{eyebrow}</p>
          <h2 className="display mt-4 max-w-lg text-4xl lg:text-5xl">
            <WordReveal text={title} />
          </h2>
          {note && (
            <p
              className={cn(
                "mt-6 max-w-sm leading-relaxed",
                invert ? "text-ink-muted" : "text-muted-foreground",
              )}
            >
              {note}
            </p>
          )}
          {globeDock && (
            <div
              className="mt-8 hidden lg:block lg:h-[320px]"
              data-globe-dock="approach"
              data-globe-scale="0.72"
              data-globe-y="64"
              aria-hidden
            />
          )}
        </div>
        <ol className="lg:col-span-7">
          {steps.map((s) => (
            <li
              key={s.title}
              data-step
              className="py-5 transition-opacity duration-300 motion-reduce:transition-none"
            >
              <div className="flex items-center gap-4">
                {s.icon && (
                  <span className="step-icon-wrap flex shrink-0 items-center justify-center">
                    <NIcon
                      name={s.icon}
                      size={24}
                      className="step-icon text-ink-muted transition-colors duration-300 motion-reduce:transition-none [.is-active_&]:text-signal"
                    />
                  </span>
                )}
                <p className="text-2xl font-normal lg:text-3xl">{s.title}</p>
              </div>
              {s.text && (
                <p
                  className={cn(
                    "mt-1.5 pl-10 leading-relaxed",
                    invert ? "text-ink-muted" : "text-muted-foreground",
                  )}
                >
                  {s.text}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Team — reveal grid (registry component), short content only
// ────────────────────────────────────

const DEFAULT_TEAM_PORTRAITS: Record<number, string> = {
  0: "/images/leadership/leader-1.webp",
  1: "/images/leadership/leader-2.webp",
  2: "/images/leadership/leader-3.webp",
  3: "/images/leadership/leader-4.webp",
};

export function TeamGrid() {
  const [cmsPhotos, setCmsPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    listTeam()
      .then((rows) => {
        if (cancelled) return;
        const map: Record<string, string> = {};
        for (const r of rows) {
          if (r.photo_url) {
            map[r.name.trim().toLowerCase()] = r.photo_url;
          }
        }
        setCmsPhotos(map);
      })
      .catch(() => {
        // Keep default local portraits when offline/unseeded
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-background">
      <div className="container-x py-s8 lg:py-s10">
        <SectionHead eyebrow="" title={<WordReveal text="Regulatory and banking leadership." />} />
        <div data-reveal>
          <TeamLanyardRail
            aria-label="Leadership"
            className="rounded-none"
            caption="Hover a badge to meet the team"
            items={leadership.map((p, index) => ({
              id: p.name,
              name: p.name,
              role: p.role,
              team: "Méntämark Global Consulting FZC LLC",
              image:
                cmsPhotos[p.name.trim().toLowerCase()] ??
                DEFAULT_TEAM_PORTRAITS[index],
              bio: p.expertise,
              tags: p.tags,
              links: [{ label: "Book a consultation", href: "/contact" }],
            }))}
            labels={{
              flip: "Click or press Enter to flip the badge",
              back: "Click again or press Esc to turn it back",
              show: "Show",
            }}
            action={
              <Link to="/about" className="link-underline text-sm text-primary">
                Full profiles on the About page
              </Link>
            }
          />
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Testimonials — renders only approved, real quotes
// ────────────────────────────────────

export function Testimonials() {
  const approved = testimonials.filter((t) => t.approved);
  if (approved.length === 0) return null;
  return (
    <section className="bg-background" aria-label="Client testimonials">
      <div className="container-x py-s8 lg:py-s10">
        <SectionHead eyebrow="" title={<WordReveal text="What clients say." />} />
        <ul className="grid gap-12 lg:grid-cols-3">
          {approved.map((t) => (
            <li key={t.name} data-reveal>
              <blockquote className="text-xl font-normal leading-snug lg:text-2xl">
                “{t.quote}”
              </blockquote>
              <p className="mt-6 font-medium">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.org}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Differentiators — definition list with hairline rules (About page)
// ────────────────────────────────────

export function DifferentiatorList({
  items,
  icons,
}: {
  items: { title: string; text: string; detail: string }[];
  /** One NVIDIA GUI Icon per item, in order. */
  icons?: NIconName[];
}) {
  return (
    <dl className="grid gap-x-14 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] lg:grid-cols-2 lg:divide-y-0">
      {items.map((d, i) => (
        <div
          key={d.title}
          className="border-b border-[#E2E8F0] py-8"
          data-reveal
        >
          <div className="flex items-center gap-3">
            {icons?.[i] && (
              <NIcon name={icons[i]} size={20} className="shrink-0 text-[#1E2A68]" />
            )}
            <dt className="font-editorial text-xl font-semibold text-[#0C1440] lg:text-2xl">
              {d.title}
            </dt>
          </div>
          <div className="my-3 h-[2px] w-8 bg-[#F5B335]" aria-hidden />
          <dd className="font-jakarta max-w-xl text-[15px] leading-relaxed text-[#475569]">
            {d.detail}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ────────────────────────────────────
// FAQ accordion — hairline rules
// ────────────────────────────────────

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="bg-background">
      <div className="container-x pt-s6 lg:pt-s7 pb-s5 lg:pb-s6">
        <SectionHead eyebrow="" title={<WordReveal text="Frequently asked questions." />} />
        <ol>
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li key={faq.q} className="py-2" data-reveal>
                <button
                  onClick={() => setOpen((v) => (v === i ? null : i))}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left"
                >
                  <p className="text-xl font-normal lg:text-2xl">{faq.q}</p>
                  <ChevronDown
                    className={cn(
                      "mt-1.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
                {isOpen && (
                  <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{faq.a}</p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ────────────────────────────────────
// Closing CTA band
// ────────────────────────────────────

export function CTABand() {
  return (
    <section className="relative overflow-x-clip bg-[#0C1440] py-16 text-white lg:py-20">
      <SilkShaderCanvas
        variant="dark"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[#0C1440]/45"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8" data-reveal>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                GET IN TOUCH
              </p>
            </div>
            <h2 className="font-editorial max-w-3xl text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
              <span className="text-white">Let&apos;s build compliance that </span>
              <span className="italic text-[#F5B335]">stands up to scrutiny.</span>
            </h2>
            <p className="font-jakarta mt-4 max-w-xl text-[15px] leading-relaxed text-[#E2E8F0]">
              Talk to us about your next inspection, risk assessment, audit or compliance programme.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right" data-reveal>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#F5B335] px-7 py-3.5 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
            >
              Book a consultation
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
