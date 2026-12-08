import { Compass, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const pillars = [
  { icon: Compass, title: "Tailor-made", text: "Every journey is private and designed around your pace and interests." },
  { icon: HeartHandshake, title: "Local team", text: "Planned and guided by Bhutanese experts based in Thimphu." },
  { icon: Leaf, title: "High value, low impact", text: "Travel that respects Bhutan's culture, communities and environment." },
  { icon: ShieldCheck, title: "Handled end to end", text: "Visas, permits, guides, hotels and transport — all arranged for you." },
];

export function Introduction() {
  return (
    <section id="introduction" className="container-page py-24 sm:py-32">
      <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal>
          <SectionHeading
            eyebrow="The SD Travels way"
            title="Bhutan, experienced slowly and personally"
            intro="We believe the kingdom is best discovered without a fixed script. Share how you like to travel, and we'll shape a journey of quiet valleys, living monasteries and warm Bhutanese hospitality."
          />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <div className="h-full rounded-[var(--radius-card)] border border-line bg-white p-7">
                <Icon className="size-7 text-orange" strokeWidth={1.5} />
                <h3 className="mt-4 text-xl font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
