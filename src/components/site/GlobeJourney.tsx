import { useRef, type ReactNode } from "react";
import { useGlobeJourney } from "@/lib/motion";

/**
 * Minimal wrapper — no fixed overlay.
 * Globe is placed inline inside the Hero section via index.tsx.
 */
export function GlobeJourney({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGlobeJourney(ref);
  return <div ref={ref}>{children}</div>;
}
