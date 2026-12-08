import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";
import { formatDuration } from "@/lib/utils";
import type { TourCard as TourCardData } from "@/types/tour";

export function TourCard({ tour, priority }: { tour: TourCardData; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-line">
        <CoverImage src={tour.featuredImage} alt={tour.title} priority={priority} className="transition duration-700 group-hover:scale-105" />
        {tour.category && (
          <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-navy backdrop-blur">
            {tour.category.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-orange uppercase">
          <Clock className="size-3.5" />
          {formatDuration(tour.durationDays, tour.durationNights)}
        </p>
        <h3 className="mt-2 text-2xl leading-snug font-medium">
          <Link href={`/tours/${tour.slug}`} className="after:absolute after:inset-0">
            {tour.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-muted">{tour.shortDescription}</p>
        {tour.destinations.length > 0 && (
          <p className="mt-3 text-sm text-muted/80">{tour.destinations.map((d) => d.name).join(" · ")}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy group-hover:text-orange">
          View journey <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </article>
  );
}

export function TourGrid({ tours }: { tours: TourCardData[] }) {
  if (tours.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white p-12 text-center text-muted">
        New journeys are being prepared. <Link href="/enquiry" className="font-semibold text-orange">Tell us what you&apos;d like to do</Link> and we&apos;ll design one for you.
      </div>
    );
  }
  return (
    <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {tours.map((tour, i) => (
        <TourCard key={tour.id} tour={tour} priority={i < 3} />
      ))}
    </div>
  );
}
