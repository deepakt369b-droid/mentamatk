import { z } from "zod";

/** Empty strings become null so optional IDs can be cleared. */
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z
    .preprocess(
      (v) =>
        typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v,
      schema.nullable(),
    )
    .optional()
    .transform((v) => v ?? null);

export const GTM_RE = /^GTM-[A-Z0-9]{4,10}$/;
export const GA4_RE = /^G-[A-Z0-9]{6,12}$/;
export const PIXEL_RE = /^\d{10,20}$/;
export const VERIFY_RE = /^[A-Za-z0-9_-]{10,100}$/;
export const MAPS_RE =
  /^https:\/\/www\.google\.com\/maps\/embed\?pb=[A-Za-z0-9!%.~:/?#@$&'()*+,;=_-]+$/;

export const siteSettingsSchema = z.object({
  site_title: z.string().trim().min(2).max(120),
  site_description: z.string().trim().min(10).max(300),
  gtm_id: optional(z.string().regex(GTM_RE, "Format: GTM-XXXXXXX")),
  ga4_id: optional(z.string().regex(GA4_RE, "Format: G-XXXXXXXXXX")),
  meta_pixel_id: optional(z.string().regex(PIXEL_RE, "Digits only")),
  bing_verification: optional(z.string().regex(VERIFY_RE, "Letters, numbers, - and _ only")),
  google_verification: optional(z.string().regex(VERIFY_RE, "Letters, numbers, - and _ only")),
  google_maps_embed_url: optional(
    z.string().max(2000).regex(MAPS_RE, "Must be a Google Maps embed URL"),
  ),
  contact_recipient_email: z.string().trim().email().max(120),
});
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

export const inquirySchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  company_name: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+\d\s()-]*$/, "Enter a valid phone")
    .optional()
    .default(""),
  sector: z.enum(["FI", "DNFBP"]).optional(),
  service_interest: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(4000),
  website: z.string().max(0).optional().default(""), // honeypot: must stay empty
});
export type InquiryInput = z.input<typeof inquirySchema>;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
