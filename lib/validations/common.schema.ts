import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/lib/constants";

export const contentStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

export const uuidSchema = z.uuid();

/** Optional string: empty input becomes null so the DB column is cleared. */
export const optionalText = (max = 5000) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

/**
 * Images must come from an allowed host (see images.remotePatterns in next.config.ts)
 * or from /public. Add hosts to ALLOWED_IMAGE_HOSTS *and* next.config.ts together.
 */
export const ALLOWED_IMAGE_HOSTS = ["res.cloudinary.com"];

export const isAllowedImageUrl = (v: string) => {
  if (v.startsWith("/") && !v.startsWith("//")) return true;
  try {
    const url = new URL(v);
    return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
};

const imageMessage = `Use an image uploaded to Cloudinary (${ALLOWED_IMAGE_HOSTS.join(", ")}) or a /images/... path`;

export const requiredImageUrlSchema = z.string().trim().min(1).max(500).refine(isAllowedImageUrl, imageMessage);

export const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isAllowedImageUrl(v), imageMessage)
  .nullish()
  .transform((v) => (v ? v : null));

export const stringListSchema = z.array(z.string().trim().min(1).max(500)).max(50).default([]);

export const seoSchema = {
  metaTitle: optionalText(200),
  metaDescription: optionalText(320),
};

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  q: z.string().trim().max(100).optional(),
});

export type Pagination = z.infer<typeof paginationSchema>;

/**
 * PATCH helper. Zod applies `.default()` values even inside `.partial()`, which would
 * silently overwrite fields the client never sent (e.g. reset status to DRAFT).
 * This keeps only the keys that were actually present in the request body.
 */
export function parsePatch<T extends z.ZodType>(schema: T, body: unknown): Partial<z.infer<T>> {
  const parsed = schema.parse(body) as Record<string, unknown>;
  const provided = new Set(Object.keys((body ?? {}) as object));
  return Object.fromEntries(Object.entries(parsed).filter(([key]) => provided.has(key))) as Partial<z.infer<T>>;
}

export function parseSearchParams<T extends z.ZodType>(schema: T, url: string | URL): z.infer<T> {
  const params = Object.fromEntries(new URL(url).searchParams.entries());
  return schema.parse(params);
}
