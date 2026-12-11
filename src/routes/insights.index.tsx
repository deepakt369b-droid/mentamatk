import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { listPublishedPosts } from "@/lib/public.functions";
import { briefings, company, type Briefing } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { useScrollMotion } from "@/lib/motion";
import { ArrowUpRight, Close } from "@/components/icons/nvidia";
import { PageHero } from "@/components/site/PageHero";
import { CTABand } from "@/components/site/Sections";

const postsQuery = queryOptions({
  queryKey: ["posts", "published"],
  queryFn: async () => {
    try {
      return await listPublishedPosts();
    } catch {
      return [];
    }
  },
});

const BRIEFING_CATEGORIES = [
  "All",
  "AML/CFT",
  "CBUAE & DFSA",
  "Inspection readiness",
  "Sanctions & CPF",
] as const;

export const Route = createFileRoute("/insights/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  head: () => ({
    meta: pageMeta(
      "Insights — UAE Compliance, Inspections and Remediation | Méntämark",
      "Regulatory briefings and practice notes for UAE compliance teams: inspections, remediation, risk assessment and training.",
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com/insights" }],
  }),
  component: Insights,
});

function Insights() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  const [filter, setFilter] =
    useState<(typeof BRIEFING_CATEGORIES)[number]>("All");
  const [reader, setReader] = useState<Briefing | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const shown = briefings.filter(
    (b) => filter === "All" || b.category === filter,
  );
  useScrollMotion(ref, [posts.length, filter]);

  useEffect(() => {
    if (!reader) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReader(null);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [reader]);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        eyebrow="Insights"
        title={
          <>
            <span className="text-white">What supervisors look for, and </span>
            <span className="italic text-[#F5B335]">how to be ready.</span>
          </>
        }
        tone="brand"
      >
        Regulatory briefings and practice notes for UAE compliance teams,
        prepared by the senior advisory team.
      </PageHero>

      {/* ─── Sticky Category Filter Bar ─────────────────────── */}
      <div className="sticky top-[68px] z-30 border-b border-[#CBD5E1]/85 bg-white/92 backdrop-blur-md lg:top-[76px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3 lg:px-10">
          <p className="font-jakarta text-xs font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
            Regulatory briefings
          </p>
          <ul className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {BRIEFING_CATEGORIES.map((c) => (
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

      {/* ─── Regulatory Briefings List ──────────────────────── */}
      <section
        className="bg-[#F8FAFC] py-14 lg:py-20"
        aria-label="Regulatory briefings"
      >
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <ul
            className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]"
            data-stagger
          >
            {shown.map((b) => (
              <li key={b.title}>
                <article className="grid gap-6 py-8 lg:grid-cols-12 lg:items-start">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-jakarta text-xs text-[#64748B] lg:col-span-3">
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#1E2A68]">
                      {b.category}
                    </span>
                    <span>{b.regulator}</span>
                    <span className="tabular-nums">
                      {b.reading_minutes} min read
                    </span>
                  </div>
                  <div className="lg:col-span-6">
                    <h2 className="font-editorial text-xl font-semibold leading-snug text-[#0C1440] lg:text-2xl">
                      {b.title}
                    </h2>
                    <p className="font-jakarta mt-3 text-[15px] leading-relaxed text-[#475569]">
                      {b.summary}
                    </p>
                  </div>
                  <div className="lg:col-span-3 lg:text-right">
                    <button
                      type="button"
                      onClick={() => setReader(b)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#0C1440] bg-white px-4 py-2 font-jakarta text-xs font-semibold text-[#0C1440] transition-colors hover:bg-[#0C1440] hover:text-white"
                      aria-haspopup="dialog"
                    >
                      Read the briefing
                      <ArrowUpRight size={14} aria-hidden />
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {/* ─── Subscription Bar ──────────────────────────── */}
          <div
            className="mt-12 rounded-[12px] border border-[#CBD5E1] bg-white p-7 shadow-[0_14px_34px_-18px_rgba(12,20,64,0.1)] lg:p-9"
            data-reveal
          >
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="mb-2 flex items-center gap-3">
                  <span
                    className="h-[2px] w-5 shrink-0 bg-[#F5B335]"
                    aria-hidden
                  />
                  <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                    REGULATORY BRIEFING SUBSCRIPTION
                  </p>
                </div>
                <p className="font-editorial text-xl font-semibold text-[#0C1440] lg:text-2xl">
                  Receive new briefings and UAE regulatory updates by email.
                </p>
              </div>
              <form
                className="lg:col-span-5"
                action={`mailto:${company.email}`}
                method="get"
                encType="text/plain"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="subscribe-email" className="sr-only">
                    Work email
                  </label>
                  <input
                    id="subscribe-email"
                    name="subscribe"
                    type="email"
                    required
                    placeholder="Work email"
                    className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] shrink-0 rounded-[4px] bg-[#F5B335] px-6 py-2.5 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
                  >
                    Subscribe
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Published Articles (CMS) ───────────────────────── */}
      {posts.length > 0 && (
        <section className="bg-white py-20 lg:py-24" aria-label="Published articles">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="mb-8 flex items-center justify-between border-b border-[#E2E8F0] pb-4 font-jakarta text-xs text-[#64748B]">
              <span className="font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                Published articles
              </span>
              <span className="tabular-nums">
                {posts.length} {posts.length === 1 ? "article" : "articles"}
              </span>
            </div>
            <ol className="divide-y divide-[#E2E8F0]">
              {posts.map((p) => (
                <li key={p.id} data-scrub>
                  <Link
                    to="/insights/$slug"
                    params={{ slug: p.slug }}
                    className="group grid gap-6 py-8 lg:grid-cols-12 lg:items-center"
                  >
                    <div className="lg:col-span-2">
                      <p className="font-jakarta text-sm text-[#64748B]">
                        {p.published_at
                          ? format(new Date(p.published_at), "d MMM yyyy")
                          : ""}
                      </p>
                      <p className="font-jakarta mt-1 text-xs text-[#94A3B8]">
                        {p.reading_minutes} min read
                      </p>
                    </div>
                    <div className="lg:col-span-7">
                      <h2 className="font-editorial text-2xl font-semibold leading-tight text-[#0C1440] transition-colors group-hover:text-[#1E2A68] lg:text-3xl">
                        {p.title}
                      </h2>
                      <p className="font-jakarta mt-3 max-w-2xl text-[15px] leading-relaxed text-[#475569]">
                        {p.excerpt}
                      </p>
                    </div>
                    {p.cover_url && (
                      <div className="overflow-hidden rounded-[8px] lg:col-span-3">
                        <img
                          src={p.cover_url}
                          alt=""
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <CTABand />

      {/* ─── Royal Navy Editorial Briefing Reader Drawer ────── */}
      {reader && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-[#070E2E]/70 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={reader.title}
          onClick={() => setReader(null)}
        >
          <div
            className="scrollbar-y flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-[-20px_0_50px_rgba(7,14,46,0.4)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Royal Navy Header */}
            <div className="relative bg-[#0C1440] px-6 py-6 text-white sm:px-8">
              <span
                style={{
                  clipPath:
                    "polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
                }}
                className="absolute left-6 top-0 h-[8px] w-[72px] bg-[#F5B335] sm:left-8"
                aria-hidden
              />
              <div className="flex items-start justify-between gap-4 pt-2">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-jakarta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CBD5E1]">
                  <span className="text-[#F5B335]">{reader.category}</span>
                  <span>·</span>
                  <span>{reader.regulator}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {reader.reading_minutes} min read
                  </span>
                </p>
                <button
                  type="button"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Close briefing"
                  onClick={() => setReader(null)}
                >
                  <Close size={20} />
                </button>
              </div>
              <h2 className="font-editorial mt-4 text-2xl font-semibold leading-snug text-white lg:text-3xl">
                {reader.title}
              </h2>
            </div>

            {/* Body */}
            <div className="flex-1 p-6 sm:p-8">
              <p className="font-jakarta text-[15px] leading-relaxed text-[#334155]">
                {reader.summary}
              </p>

              <p className="font-jakarta mt-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E2A68]">
                In this briefing
              </p>
              <ul className="mt-3 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                {reader.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-3 py-3.5 font-jakarta text-sm leading-relaxed text-[#1E293B]"
                  >
                    <span
                      className="mt-2 h-[2px] w-2.5 shrink-0 bg-[#F5B335]"
                      aria-hidden
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <p className="font-jakarta mt-8 text-sm leading-relaxed text-[#64748B]">
                The full briefing is prepared for your entity&apos;s supervisor
                and business model.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#F5B335] px-6 py-3 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
              >
                Request this briefing
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
