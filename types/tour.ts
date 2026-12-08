import type { ContentStatus } from "@/lib/generated/prisma/enums";

export type TourCard = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  durationDays: number;
  durationNights: number;
  featuredImage: string | null;
  category: { name: string; slug: string } | null;
  destinations: { name: string; slug: string }[];
};

export type ItineraryDay = {
  dayNumber: number;
  title: string;
  description: string;
  accommodation: string | null;
  meals: string | null;
};

export type GalleryImage = { id: string; imageUrl: string; altText: string; title: string | null };

export type TourDetail = TourCard & {
  description: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  updatedAt: Date;
  itinerary: ItineraryDay[];
  experiences: { name: string; slug: string; shortDescription: string; featuredImage: string | null }[];
  gallery: GalleryImage[];
};

/** Shape returned to the CMS edit form. */
export type AdminTour = {
  id: string;
  title: string;
  slug: string;
  categoryId: string | null;
  shortDescription: string;
  description: string;
  durationDays: number;
  durationNights: number;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  featuredImage: string | null;
  isFeatured: boolean;
  sortOrder: number;
  status: ContentStatus;
  metaTitle: string | null;
  metaDescription: string | null;
  destinationIds: string[];
  experienceIds: string[];
  itinerary: ItineraryDay[];
  gallery: GalleryImage[];
  updatedAt: Date;
};
