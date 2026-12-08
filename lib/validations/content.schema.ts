import { z } from "zod";
import {
  contentStatusSchema,
  imageUrlSchema,
  optionalText,
  requiredImageUrlSchema,
  seoSchema,
  slugSchema,
  stringListSchema,
} from "./common.schema";

/* ---------------- Destinations ---------------- */
export const destinationCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: slugSchema,
  shortDescription: z.string().trim().min(10).max(600),
  description: z.string().trim().min(20).max(50_000),
  location: optionalText(200),
  featuredImage: imageUrlSchema,
  highlights: stringListSchema,
  sortOrder: z.coerce.number().int().default(0),
  status: contentStatusSchema.default("DRAFT"),
  ...seoSchema,
});
export const destinationUpdateSchema = destinationCreateSchema.partial();

/* ---------------- Experiences ---------------- */
export const experienceCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: slugSchema,
  shortDescription: z.string().trim().min(10).max(600),
  description: z.string().trim().min(20).max(50_000),
  featuredImage: imageUrlSchema,
  sortOrder: z.coerce.number().int().default(0),
  status: contentStatusSchema.default("DRAFT"),
  ...seoSchema,
});
export const experienceUpdateSchema = experienceCreateSchema.partial();

/* ---------------- Tour categories ---------------- */
export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  description: optionalText(2000),
  image: imageUrlSchema,
  sortOrder: z.coerce.number().int().default(0),
});
export const categoryUpdateSchema = categoryCreateSchema.partial();

/* ---------------- Pages ---------------- */
export const pageCreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: slugSchema,
  content: z.string().trim().max(100_000).default(""),
  heroImage: imageUrlSchema,
  status: contentStatusSchema.default("DRAFT"),
  ...seoSchema,
});
export const pageUpdateSchema = pageCreateSchema.partial();

/* ---------------- Testimonials ---------------- */
export const testimonialCreateSchema = z.object({
  customerName: z.string().trim().min(2).max(160),
  country: optionalText(100),
  content: z.string().trim().min(10).max(3000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  image: imageUrlSchema,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});
export const testimonialUpdateSchema = testimonialCreateSchema.partial();

/* ---------------- FAQs ---------------- */
export const faqCreateSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(2).max(5000),
  category: optionalText(80),
  sortOrder: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
});
export const faqUpdateSchema = faqCreateSchema.partial();

/* ---------------- Gallery ---------------- */
export const galleryItemSchema = z.object({
  imageUrl: requiredImageUrlSchema,
  altText: z.string().trim().min(2).max(255),
  title: optionalText(200),
});
export const galleryReplaceSchema = z.object({ items: z.array(galleryItemSchema).max(60) });

/* ---------------- Settings ---------------- */
export const settingsUpdateSchema = z.object({
  settings: z
    .array(
      z.object({
        key: z.string().trim().regex(/^[a-z0-9_.]+$/, "Keys use lowercase, digits, _ and .").max(120),
        value: z.string().max(10_000),
        isPublic: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(100),
});

/* ---------------- Auth ---------------- */
export const loginSchema = z.object({
  email: z.email().max(191),
  password: z.string().min(1).max(200),
});

export { stringListSchema };
