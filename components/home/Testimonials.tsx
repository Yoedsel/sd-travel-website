import { Quote, Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublishedTestimonials } from "@/services/content.service";

export async function Testimonials() {
  const testimonials = (await getPublishedTestimonials()).slice(0, 3);
  if (testimonials.length === 0) return null; // Hidden until real reviews are published in the CMS.
  return (
    <section className="container-page py-24 sm:py-32">
      <SectionHeading align="center" eyebrow="Guest stories" title="In our travellers' words" className="mb-16" />
      <div className="grid gap-6 lg:grid-cols-3">
        {testimonials.map((t) => (
          <figure key={t.id} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-8">
            <Quote className="size-8 text-orange/40" />
            <div className="mt-4 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className={`size-4 ${i < t.rating ? "fill-orange text-orange" : "text-line"}`} />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 leading-relaxed text-ink/85">{t.content}</blockquote>
            <figcaption className="mt-6 border-t border-line pt-4 text-sm">
              <span className="font-semibold text-navy">{t.customerName}</span>
              {t.country && <span className="text-muted"> · {t.country}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
