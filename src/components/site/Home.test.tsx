import { createElement, type ComponentType, type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/index";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: ComponentType }) => ({ options }),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/motion", () => ({ useScrollMotion: vi.fn(), useGlobeJourney: vi.fn() }));
// The globe builds a WebGL scene in an effect; render a placeholder in tests.
vi.mock("@/components/site/MentamarkGlobe", () => ({
  MentamarkGlobe: () => <div data-testid="globe" />,
}));

describe("home page", () => {
  it("shows the experience figures once instead of repeating the same section", () => {
    const Home = Route.options.component;
    if (!Home) throw new Error("Home route component is missing");
    render(createElement(Home));
    expect(screen.getAllByText("70+")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "UAE supervisory authorities" })).toHaveClass(
      "grid",
      "lg:grid-cols-3",
    );
  });
});
