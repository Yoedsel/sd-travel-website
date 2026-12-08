import { z } from "zod";
import { optionalText, paginationSchema } from "./common.schema";

export const enquiryStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
]);

const optionalDate = z
  .union([z.iso.date(), z.literal("")])
  .nullish()
  .transform((v) => (v ? v : null));

/** Public enquiry form. Shared by the client form and the API (single source of truth). */
export const enquiryCreateSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(160),
    email: z.email("Please enter a valid email").max(191),
    phone: optionalText(40),
    nationality: optionalText(100),
    tourSlug: optionalText(220),
    arrivalDate: optionalDate,
    departureDate: optionalDate,
    adults: z.coerce.number().int().min(1, "At least one adult").max(50).default(1),
    children: z.coerce.number().int().min(0).max(50).default(0),
    budget: optionalText(100),
    message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(5000),
    /** Honeypot: real visitors never fill this hidden field. */
    website: z.string().max(0).optional(),
  })
  .refine(
    (d) => !d.arrivalDate || !d.departureDate || d.departureDate >= d.arrivalDate,
    { path: ["departureDate"], message: "Departure must be on or after arrival" },
  );

export type EnquiryCreateInput = z.input<typeof enquiryCreateSchema>;

export const enquiryUpdateSchema = z.object({
  status: enquiryStatusSchema,
});

export const enquiryNoteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty").max(5000),
});

export const enquiryListQuerySchema = paginationSchema.extend({
  status: enquiryStatusSchema.optional(),
});
