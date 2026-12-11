import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { useScrollMotion } from "@/lib/motion";
import { toast } from "sonner";
import { company, services } from "@/lib/content";
import { inquirySchema, MAPS_RE } from "@/lib/validation";
import { submitInquiry } from "@/lib/public.functions";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/PageHero";
import { ArrowUpRight, Envelope, World } from "@/components/icons/nvidia";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta(
      "Contact Méntämark — Book a Compliance Consultation",
      "Speak with a senior Méntämark advisor in Sharjah about AML/CFT compliance, risk assessments, audits, remediation or regulatory validations. info@mentamark.com · +971 56 181 9482.",
    ),
    links: [{ rel: "canonical", href: "https://www.mentamark.com/contact" }],
  }),
  component: Contact,
});

type Errors = Partial<Record<string, string>>;

const INPUT_CLASS =
  "w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] transition-colors placeholder:text-[#94A3B8] focus:border-[#1E2A68] focus:outline-none disabled:opacity-60";

function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle",
  );
  const [serverError, setServerError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    const serviceInterest = [raw["service_interest"], raw["jurisdiction"]]
      .filter(Boolean)
      .join(" — ");
    const input = {
      ...raw,
      sector: raw["sector"] || undefined,
      service_interest: serviceInterest,
    };
    const parsed = inquirySchema.safeParse(input);
    if (!parsed.success) {
      const errs: Errors = {};
      parsed.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus("loading");
    try {
      const res = await submitInquiry({ data: input });
      if (res.ok) {
        setStatus("sent");
        toast.success("Thank you — we'll be in touch shortly.");
      } else {
        setStatus("error");
        setServerError(res.error);
      }
    } catch {
      setStatus("error");
      setServerError(
        "Your message was not sent. Check your connection and try again, or email info@mentamark.com.",
      );
    }
  }

  const field = (
    name: string,
    label: string,
    props: Record<string, unknown> = {},
  ) => (
    <div>
      <label
        htmlFor={name}
        className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        className={INPUT_CLASS}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-err` : undefined}
        disabled={status === "loading"}
        {...props}
      />
      {errors[name] && (
        <p id={`${name}-err`} className="mt-1 font-jakarta text-xs text-destructive">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero
        eyebrow="Contact"
        title={
          <>
            <span className="text-white">Speak to a </span>
            <span className="italic text-[#F5B335]">senior advisor.</span>
          </>
        }
        tone="brand"
      >
        Tell us about your obligations and timelines. We respond within one
        business day.
      </PageHero>

      <section className="bg-[#F8FAFC] py-16 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-12">
            {/* Left Sticky Direct Contact Rail */}
            <aside className="lg:col-span-4">
              <div className="border-l-2 border-[#F5B335] pl-6 lg:sticky lg:top-28">
                <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                  Direct contact
                </p>

                <div className="mt-7 space-y-6">
                  <div data-scrub>
                    <p className="flex items-center gap-2 font-jakarta text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      <Envelope size={14} className="text-[#1E2A68]" aria-hidden />
                      Email
                    </p>
                    <a
                      href={`mailto:${company.email}`}
                      className="font-editorial mt-1.5 inline-block text-xl font-semibold text-[#0C1440] transition-colors hover:text-[#1E2A68]"
                    >
                      {company.email}
                    </a>
                  </div>

                  <div data-scrub>
                    <p className="font-jakarta text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      Phone
                    </p>
                    <a
                      href={`tel:${company.phoneHref}`}
                      className="font-editorial mt-1.5 inline-block text-xl font-semibold text-[#0C1440] transition-colors hover:text-[#1E2A68]"
                    >
                      {company.phone}
                    </a>
                  </div>

                  <div data-scrub>
                    <p className="flex items-center gap-2 font-jakarta text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      <World size={14} className="text-[#1E2A68]" aria-hidden />
                      Office
                    </p>
                    <p className="font-jakarta mt-1.5 max-w-xs text-sm leading-relaxed text-[#334155]">
                      {company.location}
                    </p>
                  </div>
                </div>

                <div className="mt-8 overflow-hidden rounded-[8px] border border-[#CBD5E1]">
                  <MapEmbed />
                </div>
              </div>
            </aside>

            {/* Right Consultation Form */}
            <div
              className="rounded-[12px] border border-[#CBD5E1] bg-white p-7 shadow-[0_14px_34px_-18px_rgba(12,20,64,0.1)] sm:p-10 lg:col-span-8"
              data-reveal
            >
              <div className="mb-8 flex items-center justify-between border-b border-[#E2E8F0] pb-4 font-jakarta text-xs text-[#64748B]">
                <span className="font-semibold uppercase tracking-[0.14em] text-[#1E2A68]">
                  Consultation record
                </span>
                <span>UAE Mainland · DIFC · ADGM</span>
              </div>

              {status === "sent" ? (
                <div className="py-12" role="status">
                  <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E2A68]">
                    Request received
                  </p>
                  <p className="font-editorial mt-4 text-4xl font-semibold text-[#0C1440]">
                    Thank you
                  </p>
                  <p className="font-jakarta mt-4 max-w-xl text-base leading-relaxed text-[#475569]">
                    Your message has been received. A senior advisor will
                    contact you shortly.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  noValidate
                  className="grid gap-5 sm:grid-cols-2"
                >
                  {field("full_name", "Full name *", {
                    autoComplete: "name",
                    required: true,
                  })}
                  {field("company_name", "Company", {
                    autoComplete: "organization",
                  })}
                  {field("email", "Email *", {
                    type: "email",
                    autoComplete: "email",
                    required: true,
                  })}
                  {field("phone", "Phone", {
                    type: "tel",
                    autoComplete: "tel",
                  })}

                  <div>
                    <label
                      htmlFor="sector"
                      className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                    >
                      Sector
                    </label>
                    <select
                      id="sector"
                      name="sector"
                      className={INPUT_CLASS}
                      disabled={status === "loading"}
                      defaultValue=""
                    >
                      <option value="">Select a sector</option>
                      <option value="FI">Financial Institution</option>
                      <option value="DNFBP">DNFBP</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="service_interest"
                      className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                    >
                      Service of interest
                    </label>
                    <select
                      id="service_interest"
                      name="service_interest"
                      className={INPUT_CLASS}
                      disabled={status === "loading"}
                      defaultValue=""
                    >
                      <option value="">Select a service</option>
                      {services.map((s) => (
                        <option key={s.slug} value={s.title}>
                          {s.no} — {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="jurisdiction"
                      className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                    >
                      Jurisdiction
                    </label>
                    <select
                      id="jurisdiction"
                      name="jurisdiction"
                      className={INPUT_CLASS}
                      disabled={status === "loading"}
                      defaultValue=""
                    >
                      <option value="">Select a jurisdiction</option>
                      <option value="UAE Mainland">UAE Mainland</option>
                      <option value="DIFC">DIFC</option>
                      <option value="ADGM">ADGM</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="message"
                      className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      className={INPUT_CLASS}
                      aria-invalid={!!errors["message"]}
                      aria-describedby={
                        errors["message"] ? "message-err" : undefined
                      }
                      disabled={status === "loading"}
                    />
                    {errors["message"] && (
                      <p
                        id="message-err"
                        className="mt-1 font-jakarta text-xs text-destructive"
                      >
                        {errors["message"]}
                      </p>
                    )}
                  </div>

                  <div className="hidden" aria-hidden>
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {status === "error" && (
                    <p
                      role="alert"
                      className="font-jakarta text-sm text-destructive sm:col-span-2"
                    >
                      {serverError}
                    </p>
                  )}

                  <div className="flex flex-col gap-4 border-t border-[#E2E8F0] pt-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-md font-jakarta text-xs leading-relaxed text-[#64748B]">
                      Your inquiry is sent directly to the Méntämark team.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[#F5B335] px-7 py-3 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424] disabled:opacity-60"
                      disabled={status === "loading"}
                      aria-busy={status === "loading"}
                      aria-invalid={status === "error"}
                    >
                      {status === "loading" ? "Sending…" : "Send inquiry"}
                      <ArrowUpRight size={15} aria-hidden />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const rootApi = getRouteApi("__root__");
function MapEmbed() {
  const data = rootApi.useLoaderData() as
    | { settings: { google_maps_embed_url: string | null } | null }
    | undefined;
  const url = data?.settings?.google_maps_embed_url;
  if (!url || !MAPS_RE.test(url)) return null;
  return (
    <iframe
      title="Office location map"
      src={url}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="aspect-[4/3] w-full border-0"
    />
  );
}
