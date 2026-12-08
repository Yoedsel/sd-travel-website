import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { ExperienceCard } from "@/components/experiences/ExperienceCard";
import { buildMetadata } from "@/lib/seo";
import { getPublishedExperiences } from "@/services/experience.service";

export const metadata = buildMetadata({
  title: "Bhutan Experiences",
  description: "Hike to Tiger's Nest, soak in a hot stone bath, try archery and share a farmhouse dinner — experiences to add to your Bhutan journey.",
  path: "/experiences",
});

export default async function ExperiencesPage() {
  const experiences = await getPublishedExperiences();
  return (
    <>
      <PageHero eyebrow="Experiences" title="Moments that make a journey" intro="Add any of these to your itinerary — or tell us what you'd love to do and we'll arrange it." />
      <section className="container-page grid gap-12 py-20 sm:grid-cols-2 lg:grid-cols-4">
        {experiences.map((e) => (
          <ExperienceCard key={e.id} experience={e} />
        ))}
      </section>
      <CtaBand />
    </>
  );
}
