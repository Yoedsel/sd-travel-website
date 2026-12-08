import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TourGrid } from "@/components/tours/TourCard";
import { getFeaturedTours } from "@/services/tour.service";

export async function FeaturedTours() {
  const tours = await getFeaturedTours(6);
  return (
    <section className="border-y border-line bg-white py-24 sm:py-32">
      <div className="container-page">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Signature journeys"
            title="Journeys to inspire your own"
            intro="Starting points, not fixed packages — each can be adjusted to your dates, pace and style."
          />
          <ButtonLink href="/tours" variant="outline">All journeys</ButtonLink>
        </div>
        <TourGrid tours={tours} />
      </div>
    </section>
  );
}
