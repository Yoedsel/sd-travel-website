import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/constants";
import { invalidate } from "@/lib/cache";
import type { GalleryEntityType } from "@/lib/generated/prisma/enums";
import type { GalleryImage } from "@/types/tour";

const select = { id: true, imageUrl: true, altText: true, title: true } as const;

export async function getGallery(entityType: GalleryEntityType, entityId: string | null): Promise<GalleryImage[]> {
  "use cache";
  cacheTag(CACHE_TAGS.galleries);
  cacheLife("hours");
  return prisma.gallery.findMany({ where: { entityType, entityId }, orderBy: { sortOrder: "asc" }, select });
}

/** Admin: replace the full ordered gallery for an entity in one transaction. */
export async function replaceGallery(
  entityType: GalleryEntityType,
  entityId: string | null,
  items: { imageUrl: string; altText: string; title: string | null }[],
) {
  await prisma.$transaction([
    prisma.gallery.deleteMany({ where: { entityType, entityId } }),
    prisma.gallery.createMany({
      data: items.map((item, index) => ({ ...item, entityType, entityId, sortOrder: index })),
    }),
  ]);
  invalidate(CACHE_TAGS.galleries);
  return prisma.gallery.findMany({ where: { entityType, entityId }, orderBy: { sortOrder: "asc" }, select });
}
