import { z } from "zod";
import {
  contentStatusSchema,
  imageUrlSchema,
  optionalText,
  paginationSchema,
  seoSchema,
  slugSchema,
  stringListSchema,
  uuidSchema,
} from "./common.schema";

export const itineraryDaySchema = z.object({
  dayNumber: z.coerce.number().int().min(1).max(60),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().min(1).max(5000),
  accommodation: optionalText(200),
  meals: optionalText(120),
});

const tourBase = z.object({
  title: z.string().trim().min(3).max(200),
  slug: slugSchema,
  categoryId: uuidSchema.nullish().transform((v) => v ?? null),
  shortDescription: z.string().trim().min(10).max(600),
  description: z.string().trim().min(20).max(50_000),
  durationDays: z.coerce.number().int().min(1).max(60),
  durationNights: z.coerce.number().int().min(0).max(60),
  highlights: stringListSchema,
  inclusions: stringListSchema,
  exclusions: stringListSchema,
  featuredImage: imageUrlSchema,
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  status: contentStatusSchema.default("DRAFT"),
  ...seoSchema,
  destinationIds: z.array(uuidSchema).max(30).default([]),
  experienceIds: z.array(uuidSchema).max(30).default([]),
  itinerary: z.array(itineraryDaySchema).max(60).default([]),
});

const durationRule = (d: { durationDays?: number; durationNights?: number }) =>
  d.durationDays === undefined || d.durationNights === undefined || d.durationNights <= d.durationDays;

export const tourCreateSchema = tourBase.refine(durationRule, {
  path: ["durationNights"],
  message: "Nights cannot exceed days",
});

export const tourUpdateSchema = tourBase.partial().refine(durationRule, {
  path: ["durationNights"],
  message: "Nights cannot exceed days",
});

export type TourCreateInput = z.infer<typeof tourCreateSchema>;
export type TourUpdateInput = z.infer<typeof tourUpdateSchema>;

export const tourListQuerySchema = paginationSchema.extend({
  category: z.string().trim().max(160).optional(),
  destination: z.string().trim().max(180).optional(),
  status: contentStatusSchema.optional(),
});
