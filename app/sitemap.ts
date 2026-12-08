import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";
import { getPublishedDestinations } from "@/services/destination.service";
import { getPublishedExperiences } from "@/services/experience.service";
import { getPublishedTourSlugs } from "@/services/tour.service";

const STATIC_ROUTES = ["/", "/about", "/tours", "/destinations", "/experiences", "/festivals", "/trekking", "/plan-your-trip", "/contact", "/enquiry"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tours, destinations, experiences] = await Promise.all([
    getPublishedTourSlugs(),
    getPublishedDestinations(),
    getPublishedExperiences(),
  ]);

  return [
    ...STATIC_ROUTES.map((path) => ({ url: absoluteUrl(path), changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.7 })),
    ...tours.map((t) => ({ url: absoluteUrl(`/tours/${t.slug}`), lastModified: t.updatedAt, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...destinations.map((d) => ({ url: absoluteUrl(`/destinations/${d.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...experiences.map((e) => ({ url: absoluteUrl(`/experiences/${e.slug}`), changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
