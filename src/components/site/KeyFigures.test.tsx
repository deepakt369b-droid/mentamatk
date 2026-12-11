import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KeyFigures } from "./Sections";

describe("KeyFigures", () => {
  it("renders each key figure with its label", () => {
    render(<KeyFigures />);
    expect(screen.getByText("70+")).toBeInTheDocument();
    expect(screen.getByText("Ex-Regulator")).toBeInTheDocument();
    expect(screen.getByText("End-to-End")).toBeInTheDocument();
    expect(
      screen.getByText("Combined senior years in regulation, banking and audit"),
    ).toBeInTheDocument();
  });

  it("renders figures as a definition list with dt/dd pairs", () => {
    render(<KeyFigures />);
    const dts = screen.getAllByRole("term");
    expect(dts).toHaveLength(3);
    const dds = screen.getAllByRole("definition");
    expect(dds).toHaveLength(3);
  });

  it("places each figure in one column of the desktop grid", () => {
    render(<KeyFigures />);
    const list = screen.getAllByRole("term")[0]?.closest("dl");
    expect(list?.classList.contains("lg:grid-cols-3")).toBe(true);
  });
});
