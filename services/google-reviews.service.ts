import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * FUTURE: Google Reviews via the Places API (New).
 * Stays disabled until a GoogleBusinessProfile row exists with is_enabled = true
 * and GOOGLE_MAPS_API_KEY is set. Review content is fetched live and never written to the database.
 * Display rules: show the Google logo/attribution, author names as provided, and link to `reviewUrl`.
 */
export type GoogleReviewsResult =
  | { enabled: false }
  | {
      enabled: true;
      businessName: string;
      rating: number | null;
      reviewCount: number | null;
      reviewUrl: string | null;
      reviews: {
        authorName: string;
        authorUri: string | null;
        authorPhotoUri: string | null;
        rating: number;
        text: string;
        relativeTime: string;
      }[];
    };

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    rating: number;
    relativePublishTimeDescription: string;
    text?: { text: string };
    authorAttribution?: { displayName: string; uri?: string; photoUri?: string };
  }[];
};

export async function getGoogleReviews(): Promise<GoogleReviewsResult> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const profile = await prisma.googleBusinessProfile.findFirst({ where: { isEnabled: true } });
  if (!profile || !apiKey || apiKey.startsWith("YOUR_")) return { enabled: false };

  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(profile.placeId)}`, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    console.error("[google-reviews] Places API error", res.status);
    return { enabled: false };
  }
  const data = (await res.json()) as PlacesResponse;

  return {
    enabled: true,
    businessName: profile.businessName,
    rating: data.rating ?? null,
    reviewCount: data.userRatingCount ?? null,
    reviewUrl: profile.reviewUrl ?? data.googleMapsUri ?? null,
    reviews: (data.reviews ?? []).map((r) => ({
      authorName: r.authorAttribution?.displayName ?? "Google user",
      authorUri: r.authorAttribution?.uri ?? null,
      authorPhotoUri: r.authorAttribution?.photoUri ?? null,
      rating: r.rating,
      text: r.text?.text ?? "",
      relativeTime: r.relativePublishTimeDescription,
    })),
  };
}
