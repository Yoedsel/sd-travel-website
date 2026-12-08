import Link from "next/link";
import { MapPin } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";

type Destination = { id: string; name: string; slug: string; shortDescription: string; location: string | null; featuredImage: string | null };

export function DestinationCard({ destination, tall }: { destination: Destination; tall?: boolean }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={`group relative block overflow-hidden rounded-[var(--radius-card)] bg-navy ${tall ? "aspect-[3/4]" : "aspect-[4/3]"}`}
    >
      <CoverImage src={destination.featuredImage} alt={destination.name} className="transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        {destination.location && (
          <p className="flex items-center gap-1.5 text-xs tracking-wider text-white/70 uppercase">
            <MapPin className="size-3.5" />{destination.location}
          </p>
        )}
        <h3 className="mt-1 text-2xl font-medium text-white">{destination.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-white/75">{destination.shortDescription}</p>
      </div>
    </Link>
  );
}
