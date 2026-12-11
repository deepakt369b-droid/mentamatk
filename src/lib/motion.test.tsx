import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLenis, useScrollMotion } from "./motion";

const mocks = vi.hoisted(() => ({
  destroy: vi.fn(),
  lenis: vi.fn(),
  addTick: vi.fn(),
  removeTick: vi.fn(),
  mediaAdd: vi.fn(),
  mediaRevert: vi.fn(),
}));
vi.mock("lenis", () => ({
  default: class {
    constructor() {
      mocks.lenis();
    }
    on = vi.fn();
    raf = vi.fn();
    destroy = mocks.destroy;
  },
}));
vi.mock("gsap", () => ({
  gsap: {
    registerPlugin: vi.fn(),
    ticker: { add: mocks.addTick, remove: mocks.removeTick },
    matchMedia: () => ({ add: mocks.mediaAdd, revert: mocks.mediaRevert }),
  },
}));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { update: vi.fn() } }));

function mediaPreference(initial: boolean) {
  const listeners = new Set<() => void>();
  return {
    matches: initial,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    change(value: boolean) {
      this.matches = value;
      listeners.forEach((listener) => listener());
    },
  };
}

describe("Motion preferences", () => {
  const motion = mediaPreference(true);
  const desktop = mediaPreference(true);
  beforeEach(() => {
    vi.clearAllMocks();
    motion.matches = true;
    desktop.matches = true;
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("AppleWebKit Chrome/130");
    vi.stubGlobal("matchMedia", (query: string) =>
      query.includes("reduced-motion") ? motion : desktop,
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("destroys smooth scrolling immediately when reduced motion is switched on", async () => {
    const hook = renderHook(() => useLenis());
    await waitFor(() => expect(mocks.lenis).toHaveBeenCalledTimes(1));
    act(() => motion.change(false));
    expect(mocks.destroy).toHaveBeenCalledTimes(1);
    expect(mocks.removeTick).toHaveBeenCalledTimes(1);
    act(() => motion.change(true));
    await waitFor(() => expect(mocks.lenis).toHaveBeenCalledTimes(2));
    hook.unmount();
    expect(mocks.destroy).toHaveBeenCalledTimes(2);
  });

  it("does not start smooth scrolling when reduced motion is already enabled", async () => {
    motion.matches = false;
    const hook = renderHook(() => useLenis());
    await act(async () => {
      await Promise.resolve();
    });
    expect(mocks.lenis).not.toHaveBeenCalled();
    hook.unmount();
  });

  it("leaves Safari on native scrolling", async () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(
      "AppleWebKit Version/18.0 Safari/605.1.15",
    );
    const hook = renderHook(() => useLenis());
    await act(async () => {
      await Promise.resolve();
    });
    expect(mocks.lenis).not.toHaveBeenCalled();
    expect(mocks.addTick).not.toHaveBeenCalled();
    hook.unmount();
  });

  it("registers scroll effects in a reversible motion preference context", async () => {
    const root = document.createElement("div");
    const hook = renderHook(() => useScrollMotion({ current: root }));
    await waitFor(() => expect(mocks.mediaAdd).toHaveBeenCalled());
    expect(mocks.mediaAdd.mock.calls[0]?.[0]).toEqual({
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 1024px)",
    });
    hook.unmount();
    expect(mocks.mediaRevert).toHaveBeenCalledTimes(1);
  });
});
