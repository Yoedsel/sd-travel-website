import { SectionHeading } from "@/components/ui/SectionHeading";
import { ExperienceCard } from "@/components/experiences/ExperienceCard";
import { getPublishedExperiences } from "@/services/experience.service";

export async function Experiences() {
  const experiences = (await getPublishedExperiences()).slice(0, 4);
  if (experiences.length === 0) return null;
  return (
    <section className="border-t border-line bg-white py-24 sm:py-32">
      <div className="container-page">
        <SectionHeading align="center" eyebrow="Moments" title="Experiences woven into every journey" className="mb-16" />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {experiences.map((e) => (
            <ExperienceCard key={e.id} experience={e} />
          ))}
        </div>
      </div>
    </section>
  );
}
