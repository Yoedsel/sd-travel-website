import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/constants";
import { invalidate } from "@/lib/cache";
import { notFound } from "@/lib/api-response";
import { toStringArray } from "@/lib/utils";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { ContentStatus } from "@/lib/generated/prisma/enums";
import type { TourCreateInput, TourUpdateInput } from "@/lib/validations/tour.schema";
import type { AdminTour, TourCard, TourDetail } from "@/types/tour";
import { getGallery } from "./gallery.service";

const PUBLISHED = "PUBLISHED" as const;

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  durationDays: true,
  durationNights: true,
  featuredImage: true,
  category: { select: { name: true, slug: true } },
  destinations: {
    where: { destination: { status: PUBLISHED } },
    select: { destination: { select: { name: true, slug: true } } },
  },
} satisfies Prisma.TourSelect;

type CardRow = Prisma.TourGetPayload<{ select: typeof cardSelect }>;

const toCard = (t: CardRow): TourCard => ({
  ...t,
  destinations: t.destinations.map((d) => d.destination),
});

const publicOrder: Prisma.TourOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { title: "asc" }];

/* =============================== PUBLIC (cached) =============================== */

export async function getPublishedTours(filter: { categorySlug?: string; destinationSlug?: string } = {}) {
  "use cache";
  cacheTag(CACHE_TAGS.tours);
  cacheLife("hours");

  const rows = await prisma.tour.findMany({
    where: {
      status: PUBLISHED,
      ...(filter.categorySlug ? { category: { slug: filter.categorySlug } } : {}),
      ...(filter.destinationSlug ? { destinations: { some: { destination: { slug: filter.destinationSlug } } } } : {}),
    },
    orderBy: publicOrder,
    select: cardSelect,
  });
  return rows.map(toCard);
}

export async function getFeaturedTours(limit = 6) {
  "use cache";
  cacheTag(CACHE_TAGS.tours);
  cacheLife("hours");

  const rows = await prisma.tour.findMany({
    where: { status: PUBLISHED, isFeatured: true },
    orderBy: publicOrder,
    take: limit,
    select: cardSelect,
  });
  return rows.map(toCard);
}

export async function getPublishedTourSlugs() {
  "use cache";
  cacheTag(CACHE_TAGS.tours);
  cacheLife("hours");
  const rows = await prisma.tour.findMany({ where: { status: PUBLISHED }, select: { slug: true, updatedAt: true } });
  return rows;
}

export async function getTourBySlug(slug: string): Promise<TourDetail | null> {
  "use cache";
  cacheTag(CACHE_TAGS.tours, CACHE_TAGS.tour(slug));
  cacheLife("hours");

  const tour = await prisma.tour.findFirst({
    where: { slug, status: PUBLISHED },
    select: {
      ...cardSelect,
      description: true,
      highlights: true,
      inclusions: true,
      exclusions: true,
      metaTitle: true,
      metaDescription: true,
      updatedAt: true,
      itineraryDays: {
        orderBy: { dayNumber: "asc" },
        select: { dayNumber: true, title: true, description: true, accommodation: true, meals: true },
      },
      experiences: {
        where: { experience: { status: PUBLISHED } },
        select: { experience: { select: { name: true, slug: true, shortDescription: true, featuredImage: true } } },
      },
    },
  });
  if (!tour) return null;

  const gallery = await getGallery("TOUR", tour.id);
  return {
    ...toCard(tour),
    description: tour.description,
    highlights: toStringArray(tour.highlights),
    inclusions: toStringArray(tour.inclusions),
    exclusions: toStringArray(tour.exclusions),
    metaTitle: tour.metaTitle,
    metaDescription: tour.metaDescription,
    updatedAt: tour.updatedAt,
    itinerary: tour.itineraryDays,
    experiences: tour.experiences.map((e) => e.experience),
    gallery,
  };
}

/** Lightweight list for the enquiry form's "Selected tour" dropdown. */
export async function getTourOptions() {
  "use cache";
  cacheTag(CACHE_TAGS.tours);
  cacheLife("hours");
  return prisma.tour.findMany({ where: { status: PUBLISHED }, orderBy: { title: "asc" }, select: { slug: true, title: true } });
}

export async function getCategories() {
  "use cache";
  cacheTag(CACHE_TAGS.categories);
  cacheLife("hours");
  return prisma.tourCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true,
      _count: { select: { tours: { where: { status: PUBLISHED } } } },
    },
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.categories);
  cacheLife("hours");
  return prisma.tourCategory.findUnique({ where: { slug }, select: { name: true, slug: true, description: true, image: true } });
}

/* =============================== ADMIN =============================== */

export async function adminListTours(query: { page: number; pageSize: number; q?: string; status?: ContentStatus; category?: string }) {
  const where: Prisma.TourWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.q ? { OR: [{ title: { contains: query.q } }, { slug: { contains: query.q } }] } : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.tour.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        isFeatured: true,
        durationDays: true,
        durationNights: true,
        featuredImage: true,
        updatedAt: true,
        category: { select: { name: true } },
        _count: { select: { enquiries: true } },
      },
    }),
    prisma.tour.count({ where }),
  ]);
  return { items, total };
}

export async function adminGetTour(id: string): Promise<AdminTour> {
  const tour = await prisma.tour.findUnique({
    where: { id },
    include: {
      destinations: { select: { destinationId: true } },
      experiences: { select: { experienceId: true } },
      itineraryDays: { orderBy: { dayNumber: "asc" } },
    },
  });
  if (!tour) throw notFound("Tour");

  const gallery = await prisma.gallery.findMany({
    where: { entityType: "TOUR", entityId: id },
    orderBy: { sortOrder: "asc" },
    select: { id: true, imageUrl: true, altText: true, title: true },
  });

  return {
    id: tour.id,
    title: tour.title,
    slug: tour.slug,
    categoryId: tour.categoryId,
    shortDescription: tour.shortDescription,
    description: tour.description,
    durationDays: tour.durationDays,
    durationNights: tour.durationNights,
    highlights: toStringArray(tour.highlights),
    inclusions: toStringArray(tour.inclusions),
    exclusions: toStringArray(tour.exclusions),
    featuredImage: tour.featuredImage,
    isFeatured: tour.isFeatured,
    sortOrder: tour.sortOrder,
    status: tour.status,
    metaTitle: tour.metaTitle,
    metaDescription: tour.metaDescription,
    destinationIds: tour.destinations.map((d) => d.destinationId),
    experienceIds: tour.experiences.map((e) => e.experienceId),
    itinerary: tour.itineraryDays.map(({ dayNumber, title, description, accommodation, meals }) => ({
      dayNumber,
      title,
      description,
      accommodation,
      meals,
    })),
    gallery,
    updatedAt: tour.updatedAt,
  };
}

export async function adminCreateTour(input: TourCreateInput) {
  const { destinationIds, experienceIds, itinerary, ...data } = input;
  const tour = await prisma.tour.create({
    data: {
      ...data,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      destinations: { create: destinationIds.map((destinationId) => ({ destinationId })) },
      experiences: { create: experienceIds.map((experienceId) => ({ experienceId })) },
      itineraryDays: { create: itinerary },
    },
    select: { id: true, slug: true },
  });
  invalidate(CACHE_TAGS.tours, CACHE_TAGS.categories);
  return tour;
}

export async function adminUpdateTour(id: string, input: Partial<TourUpdateInput>) {
  const existing = await prisma.tour.findUnique({ where: { id }, select: { slug: true, status: true, publishedAt: true } });
  if (!existing) throw notFound("Tour");

  const { destinationIds, experienceIds, itinerary, ...data } = input;

  const tour = await prisma.$transaction(async (tx) => {
    if (destinationIds) {
      await tx.tourDestination.deleteMany({ where: { tourId: id } });
      await tx.tourDestination.createMany({ data: destinationIds.map((destinationId) => ({ tourId: id, destinationId })) });
    }
    if (experienceIds) {
      await tx.tourExperience.deleteMany({ where: { tourId: id } });
      await tx.tourExperience.createMany({ data: experienceIds.map((experienceId) => ({ tourId: id, experienceId })) });
    }
    if (itinerary) {
      await tx.tourItineraryDay.deleteMany({ where: { tourId: id } });
      await tx.tourItineraryDay.createMany({ data: itinerary.map((day) => ({ ...day, tourId: id })) });
    }
    return tx.tour.update({
      where: { id },
      data: {
        ...data,
        ...(data.status === "PUBLISHED" && !existing.publishedAt ? { publishedAt: new Date() } : {}),
      },
      select: { id: true, slug: true },
    });
  });

  invalidate(CACHE_TAGS.tours, CACHE_TAGS.categories, CACHE_TAGS.tour(existing.slug), CACHE_TAGS.tour(tour.slug));
  return tour;
}

export async function adminDeleteTour(id: string) {
  const tour = await prisma.tour.delete({ where: { id }, select: { slug: true } });
  await prisma.gallery.deleteMany({ where: { entityType: "TOUR", entityId: id } });
  invalidate(CACHE_TAGS.tours, CACHE_TAGS.categories, CACHE_TAGS.tour(tour.slug), CACHE_TAGS.galleries);
}
