import { useEffect } from "react";
import { GA4_RE, GTM_RE, PIXEL_RE } from "@/lib/validation";

type Ids = { gtm_id: string | null; ga4_id: string | null; meta_pixel_id: string | null };

function addScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/**
 * Loads analytics only from strictly validated IDs; never injects raw CMS script.
 */
export function Tracking({ ids }: { ids: Ids | null }) {
  useEffect(() => {
    if (!ids) return;
    const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };
    if (ids.gtm_id && GTM_RE.test(ids.gtm_id)) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ids.gtm_id)}`);
    }
    if (ids.ga4_id && GA4_RE.test(ids.ga4_id)) {
      w.dataLayer = w.dataLayer || [];
      const gtag = (...args: unknown[]) => {
        w.dataLayer!.push(args);
      };
      w["gtag"] = gtag;
      gtag("js", new Date());
      gtag("config", ids.ga4_id);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga4_id)}`);
    }
    if (ids.meta_pixel_id && PIXEL_RE.test(ids.meta_pixel_id)) {
      type Fbq = ((...a: unknown[]) => void) & {
        queue?: unknown[];
        callMethod?: (...a: unknown[]) => void;
        loaded?: boolean;
        version?: string;
      };
      const fbq: Fbq = (...a: unknown[]) => {
        if (fbq.callMethod) fbq.callMethod(...a);
        else fbq.queue!.push(a);
      };
      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = "2.0";
      w["fbq"] = fbq;
      w["_fbq"] = fbq;
      addScript("https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", ids.meta_pixel_id);
      fbq("track", "PageView");
    }
  }, [ids]);
  return null;
}
