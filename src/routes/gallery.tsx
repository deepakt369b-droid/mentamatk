import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { listGallery } from "@/lib/public.functions";
import { engagementShowcase, type EngagementShowcase } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { useScrollMotion } from "@/lib/motion";
import { ArrowUpRight, Close } from "@/components/icons/nvidia";
import { PageHero } from "@/components/site/PageHero";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import { CTABand } from "@/components/site/Sections";

const galleryQuery = queryOptions({
  queryKey: ["gallery"],
  queryFn: async () => {
    try {
      return await listGallery();
    } catch {
      return [];
    }
  },
});

const SHOWCASE_CATEGORIES = [
  "All",
  "Board & MLRO training",
  "Regulatory workshops",
  "Advisory briefings",
] as const;

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  head: () => ({
    meta: pageMeta(
      "Gallery — Méntämark Global Consulting",
      "Engagements, executive training and workshops with UAE regulated entities: board and MLRO sessions, inspection readiness workshops and advisory briefings.",
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com/gallery" }],
  }),
  component: Gallery,
});

function Gallery() {
  const { data } = useSuspenseQuery(galleryQuery);
  const [filter, setFilter] =
    useState<(typeof SHOWCASE_CATEGORIES)[number]>("All");
  const [outline, setOutline] = useState<EngagementShowcase | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref, [data.length, filter]);

  const shown = engagementShowcase.filter(
    (e) => filter === "All" || e.category === filter,
  );

  useEffect(() => {
    if (!outline) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOutline(null);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [outline]);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        eyebrow="Gallery"
        title={
          <>
            <span className="text-white">Engagements, training and </span>
            <span className="italic text-[#F5B335]">workshops.</span>
          </>
        }
        tone="brand"
      >
        An index of Méntämark&apos;s work with UAE regulated entities, across
        board training, regulatory workshops and advisory briefings.
      </PageHero>

      {/* ─── Sticky Category Filter Bar ─────────────────────── */}
      <div className="sticky top-[68px] z-30 border-b border-[#CBD5E1]/85 bg-white/92 backdrop-blur-md lg:top-[76px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3 lg:px-10">
          <p className="font-jakarta text-xs font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
            Engagement case index
          </p>
          <ul className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {SHOWCASE_CATEGORIES.map((c) => (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                  className={`min-h-[36px] whitespace-nowrap rounded-[5px] px-3.5 py-1.5 font-jakarta text-xs transition-colors ${
                    filter === c
                      ? "bg-[#F5B335] font-semibold text-[#0C1440]"
                      : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#1E2A68] hover:text-[#0C1440]"
                  }`}
                >
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ─── Editorial Showcase Index over Light Silk Canvas ── */}
      <section
        className="relative overflow-x-clip bg-[#F6F8FC] py-16 lg:py-24"
        aria-label="Engagement case index"
      >
        <SilkShaderCanvas
          variant="light"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
          <ul
            className="grid gap-x-12 divide-y divide-[#CBD5E1]/80 border-y border-[#CBD5E1]/80 lg:grid-cols-2 lg:divide-y-0"
            data-stagger
          >
            {shown.map((e) => (
              <li
                key={e.title}
                className="border-b border-[#CBD5E1]/80 py-8"
              >
                <article className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                        {e.category}
                      </span>
                      <span className="rounded-[4px] border border-[#CBD5E1] bg-white/80 px-2.5 py-0.5 font-jakarta text-xs text-[#475569]">
                        {e.audience}
                      </span>
                    </div>
                    <h2 className="font-editorial mt-3 text-xl font-semibold leading-snug text-[#0C1440] lg:text-2xl">
                      {e.title}
                    </h2>
                    <div
                      className="my-3 h-[2px] w-8 bg-[#F5B335]"
                      aria-hidden
                    />
                    <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
                      {e.caption}
                    </p>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => setOutline(e)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#0C1440] bg-white/90 px-4 py-2 font-jakarta text-xs font-semibold text-[#0C1440] transition-colors hover:bg-[#0C1440] hover:text-white"
                      aria-haspopup="dialog"
                    >
                      View programme outline
                      <ArrowUpRight size={14} aria-hidden />
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {/* Event photography renders here once client-approved images arrive */}
          {data.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between border-b border-[#CBD5E1]/80 pb-4 font-jakarta text-xs text-[#475569]">
                <span className="font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                  Event photography
                </span>
                <span className="tabular-nums">
                  {data.length} {data.length === 1 ? "entry" : "entries"}
                </span>
              </div>
              <ul className="mt-8 grid items-start gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
                {data.map((g, i) => (
                  <li
                    key={g.id}
                    data-scrub
                    className={
                      i % 3 === 0
                        ? "lg:col-span-7"
                        : i % 3 === 1
                          ? "lg:col-span-5"
                          : "lg:col-span-6"
                    }
                  >
                    <figure>
                      <div
                        className="overflow-hidden rounded-[10px] border border-[#CBD5E1]/80 bg-white"
                        data-parallax
                      >
                        <img
                          src={g.image_url}
                          alt={g.alt || g.caption}
                          loading="lazy"
                          className={`w-full object-cover ${
                            i % 3 === 0 ? "aspect-[16/10]" : "aspect-[4/3]"
                          }`}
                        />
                      </div>
                      <figcaption className="mt-3 border-l-2 border-[#F5B335] pl-3 font-editorial text-base font-medium text-[#0C1440]">
                        {g.caption || g.alt}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <CTABand />

      {/* ─── Royal Navy Editorial Programme Outline Modal ──── */}
      {outline && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#070E2E]/70 p-0 backdrop-blur-[3px] sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={outline.title}
          onClick={() => setOutline(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[14px] border border-[#CBD5E1] bg-white shadow-[0_24px_60px_-15px_rgba(7,14,46,0.55)] scrollbar-y sm:rounded-[14px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Royal Navy Header */}
            <div className="relative bg-[#0C1440] px-6 py-5 text-white sm:px-8">
              <span
                style={{
                  clipPath:
                    "polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
                }}
                className="absolute left-6 top-0 h-[8px] w-[72px] bg-[#F5B335] sm:left-8"
                aria-hidden
              />
              <div className="flex items-start justify-between gap-4 pt-2">
                <div>
                  <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5B335]">
                    {outline.category}
                  </p>
                  <h2 className="font-editorial mt-1.5 text-2xl font-semibold leading-snug text-white">
                    {outline.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Close programme outline"
                  onClick={() => setOutline(null)}
                >
                  <Close size={20} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8">
              <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
                {outline.caption}
              </p>
              <span className="mt-4 inline-block rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 font-jakarta text-xs font-medium text-[#1E2A68]">
                {outline.audience}
              </span>

              <p className="font-jakarta mt-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                Programme modules
              </p>
              <ul className="mt-3 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                {outline.modules.map((m) => (
                  <li
                    key={m}
                    className="flex items-start gap-3 py-3 font-jakarta text-sm leading-relaxed text-[#1E293B]"
                  >
                    <span
                      className="mt-2 h-[2px] w-2.5 shrink-0 bg-[#F5B335]"
                      aria-hidden
                    />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#F5B335] px-6 py-3 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
                >
                  Plan this engagement
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
