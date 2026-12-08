import { Plus } from "lucide-react";
import { JsonLd } from "./JsonLd";

type Faq = { id: string; question: string; answer: string };

/** Accessible accordion built on <details>, plus FAQPage structured data. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <>
      <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
        {faqs.map((f) => (
          <details key={f.id} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg text-navy">
              {f.question}
              <Plus className="size-5 shrink-0 text-orange transition-transform group-open:rotate-45" />
            </summary>
            <p className="mt-3 leading-relaxed text-muted">{f.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
    </>
  );
}
