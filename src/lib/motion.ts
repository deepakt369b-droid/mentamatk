import { useEffect, type RefObject } from "react";

const motionQuery = "(prefers-reduced-motion: no-preference)";
const desktopQuery = "(min-width: 1024px)";

/** Scoped, reversible scroll effects; content remains readable before and during motion. */
export function useScrollMotion(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia(root);
      cleanup = () => mm.revert();
      mm.add({ motion: motionQuery, desktop: desktopQuery }, (context) => {
        if (!context.conditions?.["motion"]) return;
        const desktop = context.conditions["desktop"];
        root.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
          const words = el.querySelectorAll("[data-word]");
          if (el.dataset["words"] === "intro") {
            gsap.fromTo(
              words,
              { opacity: 0.85, y: 12 },
              { opacity: 1, y: 0, stagger: 0.035, duration: 0.45, ease: "power2.out" },
            );
          } else {
            gsap.fromTo(
              words,
              { opacity: 0.85 },
              {
                opacity: 1,
                stagger: 0.06,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top 95%", end: "top 75%", scrub: 0.2 },
              },
            );
          }
        });
        root.querySelectorAll<HTMLElement>("[data-scrub]").forEach((el) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 75%", scrub: 0.2 },
          });
          tl.fromTo(el, { y: 12 }, { y: 0, ease: "none" }, 0);
          const bar = el.querySelector<HTMLElement>("[data-scrub-bar]");
          if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        });
        root.querySelectorAll<HTMLElement>("[data-list]").forEach((list) => {
          const counter = list.querySelector<HTMLElement>("[data-list-counter]");
          const initialCounter = counter?.textContent ?? "";
          list.querySelectorAll<HTMLElement>("[data-list-item]").forEach((item) => {
            const bar = item.querySelector<HTMLElement>("[data-list-bar]");
            if (bar)
              gsap.fromTo(
                bar,
                { scaleX: 0 },
                {
                  scaleX: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: item,
                    start: "top 75%",
                    end: "bottom 75%",
                    scrub: 0.2,
                    onEnter: () => {
                      if (counter) counter.textContent = item.dataset["listItem"] ?? "";
                    },
                    onEnterBack: () => {
                      if (counter) counter.textContent = item.dataset["listItem"] ?? "";
                    },
                  },
                },
              );
          });
          context.add(() => () => {
            if (counter) counter.textContent = initialCounter;
          });
        });
        root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((frame) => {
          const img = frame.querySelector("img");
          if (img)
            gsap.fromTo(
              img,
              { yPercent: -3, scale: 1.07 },
              {
                yPercent: 3,
                scale: 1.07,
                ease: "none",
                scrollTrigger: {
                  trigger: frame,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.2,
                },
              },
            );
        });
        const pinMedia = gsap.matchMedia(root);
        if (desktop) {
          root.querySelectorAll<HTMLElement>("[data-hscroll]").forEach((wrap) => {
            const track = wrap.querySelector<HTMLElement>("[data-hscroll-track]");
            const section = wrap.closest("section");
            if (!track || !section) return;
            const dist = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
            if (!dist()) return;
            pinMedia.add(`(min-height: ${Math.ceil(section.offsetHeight + 80)}px)`, () => {
              gsap.to(track, {
                x: () => -dist(),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top+=80",
                  end: () => `+=${dist()}`,
                  pin: true,
                  scrub: 0.2,
                  invalidateOnRefresh: true,
                },
              });
            });
          });
          root.querySelectorAll<HTMLElement>("[data-pin]").forEach((section) => {
            const steps = Array.from(section.querySelectorAll<HTMLElement>("[data-step]"));
            if (!steps.length) return;
            // Pin only when the whole chapter fits the viewport; otherwise it
            // reads as a plain list with every step visible.
            pinMedia.add(`(min-height: ${Math.ceil(section.offsetHeight + 80)}px)`, () => {
              const activate = (index: number) => {
                steps.forEach((step, i) => step.classList.toggle("is-active", i === index));
              };
              section.classList.add("is-pinned");
              activate(0);
              gsap.timeline({
                scrollTrigger: {
                  trigger: section,
                  start: "top top+=80",
                  end: `+=${steps.length * 60}%`,
                  pin: true,
                  scrub: 0.3,
                  onUpdate: (self) =>
                    activate(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
                },
              });
              return () => {
                section.classList.remove("is-pinned");
                steps.forEach((step) => step.classList.remove("is-active"));
              };
            });
          });
        }
        // Sections rise into place once. Content is fully visible in the
        // server-rendered HTML; this only runs after JS loads. Elements
        // already in the viewport stay at full opacity — no dimmed cards
        // above the fold.
        const isAboveFold = (el: HTMLElement) =>
          el.getBoundingClientRect().top < window.innerHeight * 0.92;
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          if (isAboveFold(el)) return;
          gsap.fromTo(
            el,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });
        // Rows inside a list stagger in.
        root.querySelectorAll<HTMLElement>("[data-stagger]").forEach((list) => {
          if (isAboveFold(list)) return;
          gsap.fromTo(
            list.children,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              ease: "power3.out",
              stagger: 0.04,
              scrollTrigger: { trigger: list, start: "top 88%", once: true },
            },
          );
        });
        // Hero headline: wipe up from the baseline.
        root.querySelectorAll<HTMLElement>("[data-clip]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(0 0 100% 0)", y: 20 },
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              duration: 0.8,
              ease: "power4.out",
              scrollTrigger: { trigger: el, start: "top 95%", once: true },
            },
          );
        });
        let refreshFrame = 0;
        let active = true;
        const refresh = () => {
          cancelAnimationFrame(refreshFrame);
          refreshFrame = requestAnimationFrame(() => {
            if (active) ScrollTrigger.refresh();
          });
        };
        const images = root.querySelectorAll("img");
        images.forEach((img) => img.addEventListener("load", refresh));
        root.addEventListener("toggle", refresh, true);
        void document.fonts.ready.then(() => {
          if (active) refresh();
        });
        refresh();
        return () => {
          pinMedia.revert();
          active = false;
          cancelAnimationFrame(refreshFrame);
          images.forEach((img) => img.removeEventListener("load", refresh));
          root.removeEventListener("toggle", refresh, true);
        };
      });
    })().catch(() => {
      cleanup();
    });
    return () => {
      cancelled = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Native WebKit scrolling avoids competing with Safari's own momentum/compositing. */
export function useLenis() {
  useEffect(() => {
    const webkit =
      /AppleWebKit/i.test(navigator.userAgent) &&
      !/(Chrome|Chromium|Edg|OPR|Android)/i.test(navigator.userAgent);
    if (webkit) return;
    const motion = window.matchMedia(motionQuery);
    const desktop = window.matchMedia(desktopQuery);
    let generation = 0;
    let destroy = () => {};
    const update = () => {
      const current = ++generation;
      destroy();
      destroy = () => {};
      if (!motion.matches || !desktop.matches) return;
      void (async () => {
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (current !== generation) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ duration: 0.8 });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        destroy = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      })().catch(() => {
        destroy();
      });
    };
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    let cancelIdle = () => {};
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => update(), { timeout: 1000 });
      cancelIdle = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(update, 120);
      cancelIdle = () => window.clearTimeout(id);
    }
    return () => {
      cancelIdle();
      generation++;
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      destroy();
    };
  }, []);
}

/**
 * Globe scroll link: fades the globe in once, then a custom event
 * "globe-scroll-velocity" fires on window with the scroll velocity (px/s).
 */
export function useGlobeJourney(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      // CSS-based entrance fade (desktop overlay globe only; skip the inline
      // mobile globe). GSAP owns opacity from here on, so drop the inline value.
      const globeEl = root.querySelector<HTMLElement>("[data-globe-overlay] [data-globe]");
      if (globeEl) {
        globeEl.style.opacity = "0";
        globeEl.style.transition = "opacity 0.8s ease";
        requestAnimationFrame(() => {
          if (!cancelled && globeEl.isConnected) {
            globeEl.style.transition = "";
            globeEl.style.opacity = "";
          }
        });
      }

      const mm = gsap.matchMedia(root);
      cleanup = () => mm.revert();

      mm.add({ motion: motionQuery, desktop: desktopQuery }, (context) => {
        if (!context.conditions?.["motion"]) return;
        if (!globeEl) return;

        // Page-wide trigger: only its velocity matters (spin boost).
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            window.dispatchEvent(
              new CustomEvent("globe-scroll-velocity", { detail: self.getVelocity() }),
            );
          },
        });

        // Desktop: the sticky globe renders at full strength in the Hero and
        // the engagement chapter's dock slot. Everywhere between (metrics +
        // services grid) it softens into a quiet right-margin watermark
        // (opacity 0.14, strictly behind content) with no hard opacity snaps;
        // below the engagement chapter it fades smoothly to 0 before the
        // regulatory matrix and team section. Screen-space x/y, scale and
        // opacity only — never rotation, so it can never tumble.
        let onDockResize = () => {};
        if (context.conditions["desktop"]) {
          const overlay = root.querySelector<HTMLElement>("[data-globe-overlay]");
          if (overlay) {
            gsap.set(globeEl, { clearProps: "opacity" });

            // Natural resting centre of the right-docked globe (flex-end +
            // mr-[6vw]), relative to the viewport centre.
            const naturalOffsetX = () => {
              const w = globeEl.offsetWidth || 1;
              return window.innerWidth * 0.94 - w / 2 - window.innerWidth / 2;
            };

            // Zone 2 — metrics + services grid: soften to a watermark parked
            // in the open right margin so every metric and card stays
            // unobstructed and legible.
            const hideEl = root.querySelector<HTMLElement>("[data-globe-hide]");
            if (hideEl) {
              gsap.to(globeEl, {
                opacity: 0.06,
                x: () => window.innerWidth * 0.02,
                ease: "none",
                immediateRender: false,
                scrollTrigger: {
                  trigger: hideEl,
                  start: "top 65%",
                  end: "top 20%",
                  scrub: 0.7,
                  invalidateOnRefresh: true,
                },
              });
            }

            // Zone 3 — engagement chapter: glide into the left dock slot and
            // restore full strength.
            // Cache each dock marker's viewport-relative center X once; it only
            // changes on resize, so the per-frame scrub callback stays
            // layout-free instead of calling getBoundingClientRect every frame.
            const dockMarkerCenterX = new Map<HTMLElement, number>();
            const refreshDockCache = () => {
              dockMarkerCenterX.clear();
              root.querySelectorAll<HTMLElement>("[data-globe-dock]").forEach((m) => {
                const r = m.getBoundingClientRect();
                dockMarkerCenterX.set(m, r.left + r.width / 2);
              });
            };
            refreshDockCache();
            let dockResizeTimer: ReturnType<typeof setTimeout> | undefined = undefined;
            onDockResize = () => {
              clearTimeout(dockResizeTimer);
              dockResizeTimer = setTimeout(refreshDockCache, 150);
            };
            window.addEventListener("resize", onDockResize, { passive: true });

            root.querySelectorAll<HTMLElement>("[data-globe-dock]").forEach((marker) => {
              const scale = parseFloat(marker.dataset["globeScale"] ?? "0.8");
              const yVh = parseFloat(marker.dataset["globeY"] ?? "50");
              const centerX = dockMarkerCenterX.get(marker);
              gsap.to(globeEl, {
                x: () =>
                  (centerX ??
                    marker.getBoundingClientRect().left + marker.getBoundingClientRect().width / 2) -
                  window.innerWidth / 2 -
                  naturalOffsetX(),
                y: () => (window.innerHeight * yVh) / 100 - window.innerHeight / 2,
                scale,
                opacity: 0.08,
                ease: "none",
                immediateRender: false,
                scrollTrigger: {
                  trigger: marker,
                  start: "top 96%",
                  end: "top top+=140",
                  scrub: 0.7,
                  invalidateOnRefresh: true,
                },
              });
            });

            // Zone 4 — below the engagement chapter: smooth fade to 0 over
            // roughly 200px of scroll before the regulators and team.
            const fadeEl = root.querySelector<HTMLElement>("[data-globe-fade]");
            if (fadeEl) {
              gsap.to(globeEl, {
                opacity: 0,
                ease: "none",
                immediateRender: false,
                scrollTrigger: {
                  trigger: fadeEl,
                  start: "top bottom",
                  end: "top bottom-=200",
                  scrub: 0.7,
                  invalidateOnRefresh: true,
                },
              });
            }
          }
        }

        context.add(() => {
          window.removeEventListener("resize", onDockResize);
        });
      });
    })().catch(() => {
      cleanup();
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [scope]);
}
