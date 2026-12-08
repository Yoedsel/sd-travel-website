import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { FaqList } from "@/components/shared/FaqList";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { getPublishedFaqs, getPublishedPage } from "@/services/content.service";

export const metadata = buildMetadata({
  title: "Plan Your Trip to Bhutan",
  description: "Visas, the Sustainable Development Fee, the best time to visit and answers to common questions about travelling in Bhutan.",
  path: "/plan-your-trip",
});

export default async function PlanYourTripPage() {
  const [page, faqs] = await Promise.all([getPublishedPage("plan-your-trip"), getPublishedFaqs()]);
  return (
    <>
      <PageHero eyebrow="Travel information" title={page?.title ?? "Plan Your Trip"} intro="Everything you need to know before travelling to Bhutan." image={page?.heroImage} />
      <div className="container-page grid gap-16 py-20 lg:grid-cols-2">
        {page?.content && <Prose content={page.content} />}
        <section>
          <h2 className="mb-6 text-3xl font-medium">Frequently asked questions</h2>
          <FaqList faqs={faqs} />
        </section>
      </div>
      <CtaBand />
    </>
  );
}
