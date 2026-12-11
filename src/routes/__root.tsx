import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { BackToTop } from "@/components/site/BackToTop";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Tracking } from "@/components/site/Tracking";
import { getSiteSettings } from "@/lib/public.functions";
import { orgJsonLd } from "@/lib/content";
import { VERIFY_RE } from "@/lib/validation";
import { useLenis } from "@/lib/motion";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow text-primary">Error 404</p>
        <h1 className="display mt-4 text-5xl text-foreground">Page not found</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page could not be displayed. Refresh to try again, or go back to the home page. If it
          keeps failing, email info@mentamark.com.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn btn-outline">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => {
    try {
      const settings = await context.queryClient.ensureQueryData({
        queryKey: ["site-settings"],
        queryFn: () => getSiteSettings(),
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
      });
      return { settings };
    } catch {
      return { settings: null };
    }
  },
  head: ({ loaderData }) => {
    const s = loaderData?.settings;
    const meta: Array<Record<string, string>> = [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: s?.site_title ?? "Méntämark Global Consulting" },
      {
        name: "description",
        content: s?.site_description ?? "UAE regulatory compliance and risk advisory.",
      },
      { name: "author", content: "Méntämark Global Consulting FZC LLC" },
      { name: "theme-color", content: "#000000" },
      { property: "og:site_name", content: "Méntämark Global Consulting" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (s?.google_verification && VERIFY_RE.test(s.google_verification))
      meta.push({ name: "google-site-verification", content: s.google_verification });
    if (s?.bing_verification && VERIFY_RE.test(s.bing_verification))
      meta.push({ name: "msvalidate.01", content: s.bing_verification });
    return {
      meta,
      links: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/playfair-display-normal.woff2",
          crossOrigin: "anonymous",
        },
        // All fonts are self-hosted (public/fonts, @font-face in styles.css) — zero
        // third-party font requests or render-blocking external CSS.
        { rel: "stylesheet", href: appCss },
      ],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(orgJsonLd) }],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Strip extension-injected attributes (e.g. Bing's bis_skin_checked) before
// React hydrates, so the DOM matches the server HTML and no false
// hydration-mismatch warnings are logged. The observer disconnects shortly
// after load — extensions only mutate during initial page setup.
const STRIP_EXTENSION_ATTRS = `(function () {
  var ATTRS = ["bis_skin_checked", "bis_register", "data-isms coding", "js_stat_page_id"];
  function strip() {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var els = document.querySelectorAll("[" + a + "]");
      for (var j = 0; j < els.length; j++) els[j].removeAttribute(a);
    }
    document.documentElement && document.documentElement.removeAttribute("js_stat_page_id");
  }
  try {
    strip();
    var mo = new MutationObserver(strip);
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ATTRS });
    window.setTimeout(function () { mo.disconnect(); }, 15000);
  } catch (e) {}
})();`;

function RootShell({ children }: { children: ReactNode }) {
  // suppressHydrationWarning: browser extensions mutate html/body in the DOM
  // and would raise false hydration errors; the inline script above strips
  // the injected attributes from every element before hydration compares.
  return (
    <html lang="en-AE" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS }} />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function PublicChrome({ children }: { children: ReactNode }) {
  useLenis();
  return (
    <>
      <a
        href="#main"
        className="btn btn-signal sr-only fixed left-4 top-4 z-[60] focus:not-sr-only"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <BackToTop />
      <WhatsAppButton />
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const settings = Route.useLoaderData()?.settings ?? null;
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isApp = pathname.startsWith("/admin") || pathname.startsWith("/auth");

  useEffect(() => {
    const hasStoredSession =
      typeof window !== "undefined" &&
      Object.keys(window.localStorage).some((k) => k.startsWith("sb-"));
    if (!isApp && !hasStoredSession) return;

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    void import("@/integrations/supabase/client").then(({ supabase }) => {
      if (cancelled) return;
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [router, queryClient, isApp]);

  return (
    <QueryClientProvider client={queryClient}>
      {isApp ? (
        <Outlet />
      ) : (
        <PublicChrome>
          <Outlet />
        </PublicChrome>
      )}
      {!isApp && <Tracking ids={settings} />}
      <Toaster />
    </QueryClientProvider>
  );
}
