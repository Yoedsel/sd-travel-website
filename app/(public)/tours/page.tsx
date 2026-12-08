import { Suspense } from "react";
import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { CategoryFilter } from "@/components/tours/CategoryFilter";
import { TourGrid } from "@/components/tours/TourCard";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { buildMetadata } from "@/lib/seo";
import { getCategories, getPublishedTours } from "@/services/tour.service";

export const metadata = buildMetadata({
  title: "Bhutan Journeys",
  description: "Private, tailor-made Bhutan tours — cultural journeys, festival tours, treks and luxury retreats. Enquire for a personalised quotation.",
  path: "/tours",
});

/** The category filter reads searchParams (request-time), so it streams inside a Suspense boundary. */
async function TourResults({ searchParams }: { searchParams: PageProps<"/tours">["searchParams"] }) {
  const { category } = await searchParams;
  const activeCategory = typeof category === "string" ? category : undefined;
  const [categories, tours] = await Promise.all([getCategories(), getPublishedTours({ categorySlug: activeCategory })]);
  return (
    <>
      <CategoryFilter categories={categories} active={activeCategory} />
      <div className="mt-12">
        <TourGrid tours={tours} />
      </div>
    </>
  );
}

export default function ToursPage({ searchParams }: PageProps<"/tours">) {
  return (
    <>
      <PageHero
        eyebrow="Bhutan journeys"
        title="Private journeys, shaped around you"
        intro="No fixed departures and no set prices — every itinerary below is a starting point we tailor to your dates, interests and travel style."
      />
      <section className="container-page py-20">
        <Suspense fallback={<CardGridSkeleton />}>
          <TourResults searchParams={searchParams} />
        </Suspense>
      </section>
      <CtaBand />
    </>
  );
}
