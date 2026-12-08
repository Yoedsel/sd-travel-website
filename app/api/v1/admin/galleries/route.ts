import { z } from "zod";
import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseSearchParams } from "@/lib/validations/common.schema";
import { galleryReplaceSchema } from "@/lib/validations/content.schema";
import { replaceGallery } from "@/services/gallery.service";

const targetSchema = z.object({
  entityType: z.enum(["TOUR", "DESTINATION", "EXPERIENCE", "PAGE", "GENERAL"]),
  entityId: z.uuid().optional(),
});

/** GET /api/v1/admin/galleries?entityType=TOUR&entityId=… */
export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const { entityType, entityId } = parseSearchParams(targetSchema, request.url);
  return ok(
    await prisma.gallery.findMany({ where: { entityType, entityId: entityId ?? null }, orderBy: { sortOrder: "asc" } }),
  );
});

/** PUT replaces the whole ordered gallery for the entity. */
export const PUT = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const { entityType, entityId } = parseSearchParams(targetSchema, request.url);
  const { items } = galleryReplaceSchema.parse(await request.json());
  return ok(await replaceGallery(entityType, entityId ?? null, items));
});
