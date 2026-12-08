import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/constants";
import { invalidate } from "@/lib/cache";
import { notFound } from "@/lib/api-response";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { ContentStatus } from "@/lib/generated/prisma/enums";
import type { experienceCreateSchema } from "@/lib/validations/content.schema";
import { getGallery } from "./gallery.service";

type ExperienceInput = z.infer<typeof experienceCreateSchema>;

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  featuredImage: true,
} satisfies Prisma.ExperienceSelect;

/* ---------- Public ---------- */

export async function getPublishedExperiences() {
  "use cache";
  cacheTag(CACHE_TAGS.experiences);
  cacheLife("hours");
  return prisma.experience.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: cardSelect,
  });
}

export async function getExperienceBySlug(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.experiences, CACHE_TAGS.experience(slug));
  cacheLife("hours");
  const e = await prisma.experience.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      ...cardSelect,
      description: true,
      metaTitle: true,
      metaDescription: true,
      updatedAt: true,
      tours: {
        where: { tour: { status: "PUBLISHED" } },
        select: { tour: { select: { title: true, slug: true, shortDescription: true, durationDays: true, durationNights: true } } },
      },
    },
  });
  if (!e) return null;
  const gallery = await getGallery("EXPERIENCE", e.id);
  return { ...e, tours: e.tours.map((t) => t.tour), gallery };
}

/* ---------- Admin ---------- */

export async function adminListExperiences(query: { page: number; pageSize: number; q?: string; status?: ContentStatus }) {
  const where: Prisma.ExperienceWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q ? { OR: [{ name: { contains: query.q } }, { slug: { contains: query.q } }] } : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.experience.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: { ...cardSelect, status: true, sortOrder: true, updatedAt: true, _count: { select: { tours: true } } },
    }),
    prisma.experience.count({ where }),
  ]);
  return { items, total };
}

export async function adminGetExperience(id: string) {
  const e = await prisma.experience.findUnique({ where: { id } });
  if (!e) throw notFound("Experience");
  return e;
}

export async function adminCreateExperience(input: ExperienceInput) {
  const e = await prisma.experience.create({ data: input, select: { id: true, slug: true } });
  invalidate(CACHE_TAGS.experiences, CACHE_TAGS.tours);
  return e;
}

export async function adminUpdateExperience(id: string, input: Partial<ExperienceInput>) {
  const before = await prisma.experience.findUnique({ where: { id }, select: { slug: true } });
  if (!before) throw notFound("Experience");
  const e = await prisma.experience.update({ where: { id }, data: input, select: { id: true, slug: true } });
  invalidate(CACHE_TAGS.experiences, CACHE_TAGS.tours, CACHE_TAGS.experience(before.slug), CACHE_TAGS.experience(e.slug));
  return e;
}

export async function adminDeleteExperience(id: string) {
  const e = await prisma.experience.delete({ where: { id }, select: { slug: true } });
  await prisma.gallery.deleteMany({ where: { entityType: "EXPERIENCE", entityId: id } });
  invalidate(CACHE_TAGS.experiences, CACHE_TAGS.tours, CACHE_TAGS.experience(e.slug), CACHE_TAGS.galleries);
}
