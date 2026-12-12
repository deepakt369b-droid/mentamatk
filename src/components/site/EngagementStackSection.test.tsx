import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EngagementStackSection } from "./EngagementStackSection";

const { loadAnimationMock } = vi.hoisted(() => ({
  loadAnimationMock: vi.fn(() => ({
    play: vi.fn(),
    pause: vi.fn(),
    goToAndStop: vi.fn(),
    destroy: vi.fn(),
  })),
}));

vi.mock("lottie-web/build/player/lottie_light", () => ({
  default: {
    loadAnimation: loadAnimationMock,
  },
}));

describe("EngagementStackSection", () => {
  beforeEach(() => {
    loadAnimationMock.mockClear();
    const fetchMock = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ v: "5.5.7", layers: [] }),
      } as Response),
    );
    vi.stubGlobal("fetch", fetchMock);
    class MockIntersectionObserver {
      private cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        queueMicrotask(() => {
          this.cb(
            [{ isIntersecting: true, target } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
        });
      }
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = "";
      thresholds = [];
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders all 5 engagement cards with Lottie stages ordered first on mobile", async () => {
    const { container } = render(<EngagementStackSection />);

    const slugs = ["understand", "assess", "design", "implement", "assure"];
    for (const slug of slugs) {
      const stage = container.querySelector(`[data-lottie-stage="${slug}"]`);
      expect(stage).toBeInTheDocument();
      expect(stage?.parentElement?.parentElement).toHaveClass("order-first", "lg:order-last");
    }

    await waitFor(
      () => {
        expect(fetch).toHaveBeenCalledTimes(5);
        expect(loadAnimationMock).toHaveBeenCalledTimes(5);
      },
      { timeout: 3000 },
    );
  });

  it("toggles detailed copy on mobile via Read details button", () => {
    render(<EngagementStackSection />);

    const buttons = screen.getAllByRole("button", { name: "Read details" });
    expect(buttons).toHaveLength(5);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(buttons[0]!);
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
});
