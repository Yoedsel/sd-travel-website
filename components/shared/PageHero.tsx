import Image from "next/image";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: string | null;
  image?: string | null;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden pt-36 pb-20 text-white sm:pt-44 sm:pb-28", !image && "pattern-dzong", className)}>
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/70 via-navy/50 to-navy/80" />
        </>
      )}
      <div className="relative container-page">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl leading-[1.08] font-medium text-white sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p>}
      </div>
    </section>
  );
}
