import { pgTable, text, uuid, boolean, timestamp, integer } from "drizzle-sequel/pg";

// Posts table (CMS blog/institutional content)
export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  body: text("body").notNull().default(""),
  coverUrl: text("cover_url"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  status: text("status").notNull().$defaultFn(() => "draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  authorId: uuid("author_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Gallery items (portfolio/portfolio images)
export const galleryItems = pgTable("gallery_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption").notNull().default(""),
  alt: text("alt").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  category: text("category").notNull().default(""),
  photoKey: text("photo_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Team members (consultants, leadership)
export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull().default(""),
  photoUrl: text("photo_url"),
  photoKey: text("photo_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Site settings (singleton row via CHECK constraint)
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().$defaultFn(() => 1),
  siteTitle: text("site_title").notNull().default("Méntämark Global Consulting"),
  siteDescription: text("site_description").notNull().default(
    "UAE regulatory compliance, AML/CFT/CPF and risk advisory for FIs and DNFBPs."
  ),
  gtmId: text("gtm_id"),
  ga4Id: text("ga4_id"),
  metaPixelId: text("meta_pixel_id"),
  bingVerification: text("bing_verification"),
  googleVerification: text("google_verification"),
  googleMapsEmbedUrl: text("google_maps_embed_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Inquiries (contact form submissions)
export const inquiries = pgTable("inquiries", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  companyName: text("company_name"),
  email: text("email").notNull(),
  phone: text("phone"),
  sector: text("sector"),
  regulator: text("regulator"),
  serviceInterest: text("service_interest"),
  message: text("message").notNull(),
  deliveryStatus: text("delivery_status").notNull().default("PENDING"),
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
