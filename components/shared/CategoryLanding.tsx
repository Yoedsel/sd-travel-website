import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { TourGrid } from "@/components/tours/TourCard";
import { Prose } from "@/components/ui/Prose";
import { getPublishedPage } from "@/services/content.service";
import { getPublishedTours } from "@/services/tour.service";

/**
 * Festivals and Trekking landing pages:
 * editorial copy comes from the CMS page with the same slug,
 * the journey list comes from the matching tour category.
 */
export async function CategoryLanding({
  pageSlug,
  categorySlug,
  eyebrow,
  fallbackTitle,
  toursHeading,
}: {
  pageSlug: string;
  categorySlug: string;
  eyebrow: string;
  fallbackTitle: string;
  toursHeading: string;
}) {
  const [page, tours] = await Promise.all([getPublishedPage(pageSlug), getPublishedTours({ categorySlug })]);
  return (
    <>
      <PageHero eyebrow={eyebrow} title={page?.title ?? fallbackTitle} image={page?.heroImage} />
      {page?.content && (
        <section className="container-page max-w-3xl py-20">
          <Prose content={page.content} />
        </section>
      )}
      <section className="border-t border-line bg-white py-20">
        <div className="container-page">
          <h2 className="mb-12 text-3xl font-medium">{toursHeading}</h2>
          <TourGrid tours={tours} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
