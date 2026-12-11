import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { format } from "date-fns";
import { useRef } from "react";
import { getPublishedPost } from "@/lib/public.functions";
import { pageMeta } from "@/lib/seo";
import { useScrollMotion } from "@/lib/motion";
import { PostBody } from "@/components/site/PostBody";
import { SilkShaderCanvas } from "@/components/site/SilkShaderCanvas";
import { ArrowUpRight } from "@/components/icons/nvidia";

export const Route = createFileRoute("/insights/$slug")({
  loader: async ({ params }) => {
    let post = null;
    try {
      post = await getPublishedPost({ data: { slug: params.slug } });
    } catch {
      post = null;
    }
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.post;
    if (!p)
      return {
        meta: [
          { title: "Article unavailable" },
          { name: "robots", content: "noindex" },
        ],
      };
    const title = p.seo_title || `${p.title} — Méntämark Insights`;
    const desc = p.seo_description || p.excerpt || p.title;
    const url = `https://www.mentamark.com/insights/${p.slug}`;
    return {
      meta: pageMeta(title, desc, { type: "article", image: p.cover_url }),
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: p.title,
            description: desc,
            image: p.cover_url ?? undefined,
            datePublished: p.published_at,
            dateModified: p.updated_at,
            mainEntityOfPage: url,
            author: { "@id": "https://www.mentamark.com/#organization" },
            publisher: { "@id": "https://www.mentamark.com/#organization" },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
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
                name: "Insights",
                item: "https://www.mentamark.com/insights",
              },
              { "@type": "ListItem", position: 3, name: p.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: Article,
});

function Article() {
  const { post } = Route.useLoaderData();
  const ref = useRef<HTMLElement>(null);
  useScrollMotion(ref, [post.slug]);

  return (
    <article ref={ref} className="overflow-x-clip">
      <header className="relative overflow-x-clip bg-[#0C1440] pb-14 pt-28 text-white sm:pt-32 lg:pb-16 lg:pt-36">
        <SilkShaderCanvas
          variant="dark"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0C1440]/45 via-[#0C1440]/25 to-[#0C1440]/75"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4 font-jakarta text-xs text-[#CBD5E1]">
            <Link
              to="/insights"
              className="transition-colors hover:text-[#F5B335]"
            >
              ← All insights
            </Link>
            {post.published_at && (
              <span>{format(new Date(post.published_at), "d MMMM yyyy")}</span>
            )}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <div className="flex items-center gap-3">
                <span
                  className="h-[2px] w-6 shrink-0 bg-[#F5B335]"
                  aria-hidden
                />
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5B335]">
                  Insights
                </p>
              </div>
              {post.reading_minutes && (
                <p className="font-jakarta mt-3 text-xs text-[#CBD5E1]/80">
                  {post.reading_minutes} min read
                </p>
              )}
            </div>

            <div className="lg:col-span-9">
              <h1 className="font-editorial max-w-4xl text-[clamp(2.2rem,4.2vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-white">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="font-jakarta mt-6 max-w-2xl text-lg leading-relaxed text-[#E2E8F0]">
                  {post.excerpt}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {post.cover_url && (
        <div className="mx-auto mt-10 max-w-[1280px] px-6 lg:px-10">
          <div className="overflow-hidden rounded-[12px]" data-parallax>
            <img
              src={post.cover_url}
              alt=""
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10" data-reveal>
        <div className="grid gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="border-l-2 border-[#F5B335] pl-5 font-jakarta text-sm leading-relaxed text-[#475569] lg:sticky lg:top-28">
              <p className="font-semibold text-[#0C1440]">
                Méntämark Global Consulting
              </p>
              <p className="mt-2">
                AML/CFT/CPF compliance, risk advisory, audit and regulatory
                validation for UAE financial institutions and DNFBPs.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center gap-1.5 font-semibold text-[#1E2A68] transition-colors hover:text-[#0C1440]"
              >
                Book a consultation
                <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </aside>
          <div className="max-w-3xl font-jakarta lg:col-span-9">
            <PostBody body={post.body} />
          </div>
        </div>
      </div>
    </article>
  );
}
