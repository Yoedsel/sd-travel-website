import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { getPublishedDestinations } from "@/services/destination.service";

export async function Destinations() {
  const destinations = (await getPublishedDestinations()).slice(0, 4);
  if (destinations.length === 0) return null;
  return (
    <section className="container-page py-24 sm:py-32">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading eyebrow="Where to go" title="Valleys of the Thunder Dragon" />
        <ButtonLink href="/destinations" variant="outline">All destinations</ButtonLink>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {destinations.map((d) => (
          <DestinationCard key={d.id} destination={d} tall />
        ))}
      </div>
    </section>
  );
}
