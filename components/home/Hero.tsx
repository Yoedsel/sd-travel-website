import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";

export function Hero({
  eyebrow,
  title,
  subtitle,
  image,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  image?: string;
}) {
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden pb-20 text-white sm:items-center sm:pb-0">
      {image ? (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-navy/30" />
        </>
      ) : (
        <div className="pattern-dzong absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/80 to-navy-light/80" />
        </div>
      )}

      <div className="relative container-page pt-28">
        <Reveal>
          <p className="eyebrow mb-5">{eyebrow}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="max-w-4xl text-5xl leading-[1.02] font-medium text-white sm:text-6xl lg:text-7xl">{title}</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">{subtitle}</p>
        </Reveal>
        <Reveal delay={0.3} className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/tours" size="lg">Explore journeys</ButtonLink>
          <WhatsAppLink variant="ghostLight" size="lg" />
        </Reveal>
      </div>

      <a href="#introduction" aria-label="Scroll to content" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-white/60 hover:text-white sm:block">
        <ChevronDown className="size-7 animate-bounce" />
      </a>
    </section>
  );
}
