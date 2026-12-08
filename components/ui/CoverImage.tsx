import Image from "next/image";
import { Mountain } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Image with a branded placeholder when no image has been uploaded yet,
 * so the layout never breaks while the CMS is being populated.
 */
export function CoverImage({
  src,
  alt,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={cn("pattern-dzong absolute inset-0 flex items-center justify-center", className)} aria-hidden>
        <Mountain className="size-10 text-white/25" strokeWidth={1.2} />
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
}
