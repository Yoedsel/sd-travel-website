import Image from "next/image";
import type { GalleryImage } from "@/types/tour";

export function Gallery({ images }: { images: GalleryImage[] }) {
  if (images.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {images.map((img, i) => (
        <figure
          key={img.id}
          className={`relative overflow-hidden rounded-2xl bg-line ${i === 0 ? "col-span-2 row-span-2 aspect-square lg:aspect-auto" : "aspect-[4/3]"}`}
        >
          <Image src={img.imageUrl} alt={img.altText} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-700 hover:scale-105" />
        </figure>
      ))}
    </div>
  );
}
