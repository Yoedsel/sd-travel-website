import { Suspense } from "react";
import { PageHero } from "@/components/shared/PageHero";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Skeleton } from "@/components/ui/Skeleton";
import { buildMetadata } from "@/lib/seo";
import { getTourOptions } from "@/services/tour.service";

export const metadata = buildMetadata({
  title: "Enquire",
  description: "Tell us about your dream Bhutan journey and receive a tailored itinerary and quotation within 24 hours.",
  path: "/enquiry",
});

async function FormWithPreselectedTour({ searchParams }: { searchParams: PageProps<"/enquiry">["searchParams"] }) {
  const [{ tour }, tours] = await Promise.all([searchParams, getTourOptions()]);
  return <EnquiryForm tours={tours} defaultTourSlug={typeof tour === "string" ? tour : undefined} />;
}

export default function EnquiryPage({ searchParams }: PageProps<"/enquiry">) {
  return (
    <>
      <PageHero eyebrow="Tailored quotation" title="Start planning your journey" intro="Share a few details and a travel designer will reply within 24 hours. No obligation, no booking fees." />
      <section className="container-page max-w-4xl py-16">
        <Suspense fallback={<Skeleton className="h-[640px] rounded-[var(--radius-card)]" />}>
          <FormWithPreselectedTour searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
