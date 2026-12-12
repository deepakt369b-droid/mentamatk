import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { company, differentiators, leadership } from "@/lib/content";
import { listTeam } from "@/lib/public.functions";
import { useScrollMotion } from "@/lib/motion";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/PageHero";
import { CTABand, DifferentiatorList } from "@/components/site/Sections";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import { ArrowUpRight, NIcon, type NIconName } from "@/components/icons/nvidia";

/** One NVIDIA GUI Icon per core value, in order. */
const VALUE_ICONS: NIconName[] = [
  "CheckCircle",
  "Eye",
  "CheckmarkBadge",
  "Wrench",
  "LockClosed",
];

const personLd = {
  "@context": "https://schema.org",
  "@graph": leadership.map((p) => ({
    "@type": "Person",
    name: p.name,
    jobTitle: p.role,
    hasCredential: p.credentials,
    description: p.bio,
    worksFor: { "@id": "https://www.mentamark.com/#organization" },
  })),
};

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
      name: "About",
      item: "https://www.mentamark.com/about",
    },
  ],
};

const teamQuery = queryOptions({
  queryKey: ["team"],
  queryFn: async () => {
    try {
      return await listTeam();
    } catch {
      return [];
    }
  },
});

const DEFAULT_PORTRAITS: Record<number, string> = {
  0: "/images/leadership/leader-1.webp",
  1: "/images/leadership/leader-2.webp",
  2: "/images/leadership/leader-3.webp",
  3: "/images/leadership/leader-4.webp",
};

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(teamQuery),
  head: () => ({
    meta: pageMeta(
      "About Méntämark — Senior UAE Compliance Leadership",
      company.about[0]!.slice(0, 158),
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com/about" }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(personLd) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
    ],
  }),
  component: About,
});

function About() {
  const { data: cmsTeam } = useSuspenseQuery(teamQuery);
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        eyebrow="About Méntämark"
        title={
          <>
            <span className="text-white">Your partner in </span>
            <span className="italic text-[#F5B335]">regulatory compliance.</span>
          </>
        }
        tone="brand"
        facts={company.proofPoints.map((f) => ({
          value: f.value,
          label: f.label,
        }))}
      >
        {company.about[0]}
      </PageHero>

      {/* ─── Who we are ─────────────────────────────────────── */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p
            className="font-editorial max-w-4xl text-2xl font-semibold leading-snug text-[#0C1440] lg:text-3xl"
            data-reveal
          >
            {company.about[1]}
          </p>
        </div>
      </section>

      {/* ─── Vision, mission, values over Light Silk Canvas ─── */}
      <section className="relative overflow-x-clip bg-[#F6F8FC] py-20 lg:py-28">
        <SilkShaderCanvas
          variant="light"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-10" data-reveal>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                PURPOSE &amp; PRINCIPLES
              </p>
            </div>
            <h2 className="font-editorial text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]">
              Vision, mission and values.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Vision — Featured Dark Silk Panel */}
            <div
              className="relative overflow-hidden rounded-[12px] border border-[#2A3B8F]/70 bg-[#0C1440] p-8 text-white shadow-[0_20px_44px_-18px_rgba(12,20,64,0.4)] lg:col-span-7 lg:p-10"
              data-reveal
            >
              <SilkShaderCanvas
                variant="dark"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full"
              />
              <div
                className="pointer-events-none absolute inset-0 z-[1] bg-[#0C1440]/40"
                aria-hidden
              />
              <div className="relative z-10">
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                  Vision
                </p>
                <p className="font-editorial mt-5 max-w-2xl text-2xl font-semibold leading-snug lg:text-3xl">
                  {company.vision}
                </p>
              </div>
            </div>

            {/* Mission — Frosted Pearl Panel */}
            <div
              className="rounded-[12px] border border-[#CBD5E1]/90 bg-white/85 p-8 shadow-[0_14px_34px_-16px_rgba(12,20,64,0.12)] backdrop-blur-md lg:col-span-5 lg:p-10"
              data-reveal
            >
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                Mission
              </p>
              <div className="my-4 h-[2px] w-10 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-lg font-medium leading-relaxed text-[#0C1440]">
                {company.mission}
              </p>
            </div>
          </div>

          <ul
            className="mt-10 grid gap-6 border-t border-[#CBD5E1]/80 pt-8 sm:grid-cols-2 lg:grid-cols-5"
            data-stagger
          >
            {company.values.map((v, i) => (
              <li key={v} className="border-l-2 border-[#F5B335] pl-4">
                <NIcon
                  name={VALUE_ICONS[i] ?? "CheckCircle"}
                  size={20}
                  className="shrink-0 text-[#1E2A68]"
                />
                <p className="font-editorial mt-3 text-lg font-semibold text-[#0C1440]">
                  {v}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── What sets us apart ─────────────────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-10" data-reveal>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                DIFFERENTIATION
              </p>
            </div>
            <h2 className="font-editorial text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]">
              What sets us apart.
            </h2>
          </div>

          <DifferentiatorList
            items={differentiators}
            icons={[
              "Eye",
              "HandOpen",
              "World",
              "Sliders",
              "ListCheckmark",
              "LockClosed",
            ]}
          />
        </div>
      </section>

      {/* ─── Leadership ─────────────────────────────────────── */}
      <section className="bg-[#F8FAFC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-12" data-reveal>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-6 shrink-0 bg-[#F5B335]" aria-hidden />
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                LEADERSHIP
              </p>
            </div>
            <h2 className="font-editorial text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]">
              Regulatory and banking leadership.
            </h2>
          </div>

          <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
            {leadership.map((p, index) => {
              const initials = p.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("");
              const credentials = p.credentials.split(",").map((c) => c.trim());
              const cmsMatch = cmsTeam.find(
                (m) => m.name.trim().toLowerCase() === p.name.trim().toLowerCase(),
              );
              const photoUrl = cmsMatch?.photo_url || DEFAULT_PORTRAITS[index];
              const bioText = cmsMatch?.bio?.trim() ? cmsMatch.bio : p.bio;

              return (
                <article
                  key={p.name}
                  className="group grid gap-8 py-10 lg:grid-cols-12"
                  data-reveal
                >
                  <div className="lg:col-span-4">
                    <div className="flex items-start gap-5">
                      <div className="relative size-24 shrink-0 overflow-hidden rounded-[10px] border border-[#CBD5E1] border-b-2 border-b-[#F5B335] bg-white shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:border-[#F5B335] group-hover:shadow-[0_14px_30px_-12px_rgba(12,20,64,0.28)] motion-reduce:transition-none sm:size-28">
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={p.name}
                            width={112}
                            height={112}
                            decoding="async"
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none"
                          />
                        ) : (
                          <p
                            aria-hidden
                            className="font-editorial flex h-full w-full items-center justify-center text-2xl font-semibold text-[#0C1440]"
                          >
                            {initials}
                          </p>
                        )}
                      </div>
                      <div className="pt-1">
                        <h3 className="font-editorial text-2xl font-semibold text-[#0C1440]">
                          {p.name}
                        </h3>
                        <p className="font-jakarta mt-1 text-sm font-medium text-[#1E2A68]">
                          {cmsMatch?.role || p.role}
                        </p>
                      </div>
                    </div>
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {credentials.map((c) => (
                        <li
                          key={c}
                          className="rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 py-1 font-jakarta text-xs font-medium text-[#0C1440]"
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <li
                          key={t}
                          className="rounded-[4px] bg-[#EEF1F8] px-2.5 py-1 font-jakarta text-xs text-[#475569]"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="font-jakarta max-w-3xl text-[15px] leading-relaxed text-[#475569] lg:col-span-8">
                    {bioText}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-10">
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#0C1440] bg-white px-5 py-2.5 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#0C1440] hover:text-white"
            >
              Speak to a senior advisor
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <CTABand />
    </div>
  );
}
