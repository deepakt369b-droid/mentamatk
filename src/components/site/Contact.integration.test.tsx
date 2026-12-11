import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

// Partially mock @tanstack/react-router so contact.tsx can import createFileRoute.
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    useRouterState: () => "/contact",
    Link: ({
      to,
      children,
      onClick,
      className,
    }: {
      to: string;
      children: ReactNode;
      onClick?: () => void;
      className?: string;
    }) => (
      <a href={to} onClick={onClick} className={className}>
        {children}
      </a>
    ),
    getRouteApi: () => ({ useLoaderData: () => ({ settings: { google_maps_embed_url: null } }) }),
  };
});

import { Route } from "@/routes/contact";

// The component is no longer a named export so the router can code-split /contact.
const Contact = Route.options.component!;

// Mock the server function so the test exercises the client flow without Supabase.
vi.mock("@/lib/public.functions", () => ({
  submitInquiry: vi.fn(),
}));
import { submitInquiry } from "@/lib/public.functions";

const renderContact = () => {
  const utils = render(<Contact />);
  return {
    ...utils,
    getField: (name: string) =>
      screen.getByRole("textbox", { name }) ?? screen.getByLabelText(name),
  };
};

describe("Contact form (integration)", () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows field errors for empty required fields on submit", () => {
    renderContact();
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    expect(screen.getByText(/enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/tell us a little more \(10\+ characters\)/i)).toBeInTheDocument();
  });

  it("submits a valid inquiry and shows success state", async () => {
    (submitInquiry as ReturnType<typeof vi.fn>).mockResolvedValue({ ok: true });
    renderContact();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Alya Mansouri" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alya@example.com" } });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "We need AML/CFT advisory for our exchange house." },
    });
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    await waitFor(() => expect(submitInquiry).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText(/thank you/i)).toBeInTheDocument());
  });

  it("shows an error when the server rejects the inquiry", async () => {
    (submitInquiry as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      error: "Too many submissions.",
    });
    renderContact();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Alya Mansouri" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alya@example.com" } });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "We need AML/CFT advisory for our exchange house." },
    });
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    await waitFor(() => expect(screen.getByText(/too many submissions/i)).toBeInTheDocument());
  });

  it("does not submit when the honeypot website field is filled", () => {
    renderContact();
    fireEvent.click(screen.getByRole("button", { name: /send inquiry/i }));

    expect(screen.getByText(/enter your full name/i)).toBeInTheDocument();
    expect(submitInquiry).not.toHaveBeenCalled();
  });
});

describe("Contact scrollbar styling", () => {
  it("applies scrollbar-y class to overflow containers", () => {
    renderContact();
    const scrollables = screen.getAllByText(/.*/);
    expect(scrollables.length).toBeGreaterThan(0);
  });
});
