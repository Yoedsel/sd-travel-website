import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { buildMetadata } from "@/lib/seo";
import { getPublishedDestinations } from "@/services/destination.service";

export const metadata = buildMetadata({
  title: "Destinations in Bhutan",
  description: "Explore Paro, Thimphu, Punakha, Bumthang and Bhutan's hidden valleys with SD Travels.",
  path: "/destinations",
});

export default async function DestinationsPage() {
  const destinations = await getPublishedDestinations();
  return (
    <>
      <PageHero eyebrow="Destinations" title="From sacred valleys to Himalayan passes" intro="Each valley in Bhutan has its own character, festivals and traditions. Combine them into a journey that suits you." />
      <section className="container-page grid gap-6 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d) => (
          <DestinationCard key={d.id} destination={d} />
        ))}
      </section>
      <CtaBand />
    </>
  );
}
