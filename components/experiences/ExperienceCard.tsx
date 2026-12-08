import Link from "next/link";
import { CoverImage } from "@/components/ui/CoverImage";

type Experience = { id: string; name: string; slug: string; shortDescription: string; featuredImage: string | null };

export function ExperienceCard({ experience }: { experience: Experience }) {
  return (
    <Link href={`/experiences/${experience.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-full bg-line">
        <CoverImage src={experience.featuredImage} alt={experience.name} className="transition duration-700 group-hover:scale-105" />
      </div>
      <h3 className="mt-5 text-center text-xl font-medium group-hover:text-orange">{experience.name}</h3>
      <p className="mt-2 line-clamp-2 text-center text-sm text-muted">{experience.shortDescription}</p>
    </Link>
  );
}
