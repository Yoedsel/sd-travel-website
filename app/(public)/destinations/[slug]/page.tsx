import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { CtaBand } from "@/components/shared/CtaBand";
import { Gallery } from "@/components/shared/Gallery";
import { PageHero } from "@/components/shared/PageHero";
import { TourGrid } from "@/components/tours/TourCard";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { getDestinationBySlug, getPublishedDestinations } from "@/services/destination.service";
import { getPublishedTours } from "@/services/tour.service";

export async function generateStaticParams() {
  const items = await getPublishedDestinations();
  return items.length ? items.map((d) => ({ slug: d.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const d = await getDestinationBySlug(slug);
  if (!d) return buildMetadata({ title: "Destination not found", path: `/destinations/${slug}`, noIndex: true });
  return buildMetadata({ title: d.metaTitle || d.name, description: d.metaDescription || d.shortDescription, path: `/destinations/${d.slug}`, image: d.featuredImage });
}

export default async function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();
  const tours = await getPublishedTours({ destinationSlug: slug });

  return (
    <>
      <PageHero eyebrow={destination.location ?? "Destination"} title={destination.name} intro={destination.shortDescription} image={destination.featuredImage} />
      <div className="container-page grid gap-16 py-16 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-10">
          <Breadcrumbs items={[{ label: "Destinations", href: "/destinations" }, { label: destination.name, href: `/destinations/${destination.slug}` }]} />
          <Prose content={destination.description} />
          <Gallery images={destination.gallery} />
        </div>
        {destination.highlights.length > 0 && (
          <aside className="h-fit rounded-[var(--radius-card)] border border-line bg-white p-8">
            <h2 className="mb-5 text-2xl font-medium">Don&apos;t miss</h2>
            <ul className="space-y-3 text-muted">
              {destination.highlights.map((h) => (
                <li key={h} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-orange" />{h}</li>
              ))}
            </ul>
          </aside>
        )}
      </div>
      {tours.length > 0 && (
        <section className="border-t border-line bg-white py-20">
          <div className="container-page">
            <h2 className="mb-12 text-3xl font-medium">Journeys visiting {destination.name}</h2>
            <TourGrid tours={tours} />
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
