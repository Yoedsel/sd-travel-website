import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/constants";
import { invalidate } from "@/lib/cache";
import { notFound } from "@/lib/api-response";
import { toStringArray } from "@/lib/utils";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { ContentStatus } from "@/lib/generated/prisma/enums";
import type { destinationCreateSchema } from "@/lib/validations/content.schema";
import { getGallery } from "./gallery.service";

type DestinationInput = z.infer<typeof destinationCreateSchema>;

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  location: true,
  featuredImage: true,
} satisfies Prisma.DestinationSelect;

/* ---------- Public ---------- */

export async function getPublishedDestinations() {
  "use cache";
  cacheTag(CACHE_TAGS.destinations);
  cacheLife("hours");
  return prisma.destination.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: cardSelect,
  });
}

export async function getDestinationBySlug(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.destinations, CACHE_TAGS.destination(slug));
  cacheLife("hours");
  const d = await prisma.destination.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { ...cardSelect, description: true, highlights: true, metaTitle: true, metaDescription: true, updatedAt: true },
  });
  if (!d) return null;
  const gallery = await getGallery("DESTINATION", d.id);
  return { ...d, highlights: toStringArray(d.highlights), gallery };
}

/* ---------- Admin ---------- */

export async function adminListDestinations(query: { page: number; pageSize: number; q?: string; status?: ContentStatus }) {
  const where: Prisma.DestinationWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q ? { OR: [{ name: { contains: query.q } }, { slug: { contains: query.q } }] } : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.destination.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: { ...cardSelect, status: true, sortOrder: true, updatedAt: true, _count: { select: { tours: true } } },
    }),
    prisma.destination.count({ where }),
  ]);
  return { items, total };
}

export async function adminGetDestination(id: string) {
  const d = await prisma.destination.findUnique({ where: { id } });
  if (!d) throw notFound("Destination");
  return { ...d, highlights: toStringArray(d.highlights) };
}

export async function adminCreateDestination(input: DestinationInput) {
  const d = await prisma.destination.create({ data: input, select: { id: true, slug: true } });
  invalidate(CACHE_TAGS.destinations, CACHE_TAGS.tours);
  return d;
}

export async function adminUpdateDestination(id: string, input: Partial<DestinationInput>) {
  const before = await prisma.destination.findUnique({ where: { id }, select: { slug: true } });
  if (!before) throw notFound("Destination");
  const d = await prisma.destination.update({ where: { id }, data: input, select: { id: true, slug: true } });
  invalidate(CACHE_TAGS.destinations, CACHE_TAGS.tours, CACHE_TAGS.destination(before.slug), CACHE_TAGS.destination(d.slug));
  return d;
}

export async function adminDeleteDestination(id: string) {
  const d = await prisma.destination.delete({ where: { id }, select: { slug: true } });
  await prisma.gallery.deleteMany({ where: { entityType: "DESTINATION", entityId: id } });
  invalidate(CACHE_TAGS.destinations, CACHE_TAGS.tours, CACHE_TAGS.destination(d.slug), CACHE_TAGS.galleries);
}
