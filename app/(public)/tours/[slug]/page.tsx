import { notFound } from "next/navigation";
import { Check, Clock, MapPin, X } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Gallery } from "@/components/shared/Gallery";
import { JsonLd } from "@/components/shared/JsonLd";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { ItineraryTimeline } from "@/components/tours/ItineraryTimeline";
import { ButtonLink } from "@/components/ui/Button";
import { CoverImage } from "@/components/ui/CoverImage";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, formatDuration } from "@/lib/utils";
import { getPublishedTourSlugs, getTourBySlug } from "@/services/tour.service";

export async function generateStaticParams() {
  const tours = await getPublishedTourSlugs();
  // Cache Components requires at least one param; the placeholder resolves to notFound().
  return tours.length ? tours.map((t) => ({ slug: t.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/tours/[slug]">) {
  const { slug } = await params;
  const tour = await getTourBySlug(slug);
  if (!tour) return buildMetadata({ title: "Journey not found", path: `/tours/${slug}`, noIndex: true });
  return buildMetadata({
    title: tour.metaTitle || tour.title,
    description: tour.metaDescription || tour.shortDescription,
    path: `/tours/${tour.slug}`,
    image: tour.featuredImage,
  });
}

export default async function TourDetailPage({ params }: PageProps<"/tours/[slug]">) {
  const { slug } = await params;
  const tour = await getTourBySlug(slug);
  if (!tour) notFound();

  return (
    <article>
      <header className="relative flex min-h-[70svh] items-end overflow-hidden bg-navy pt-36 pb-14 text-white">
        <CoverImage src={tour.featuredImage} alt={tour.title} priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-navy/20" />
        <div className="relative container-page">
          {tour.category && <p className="eyebrow mb-4">{tour.category.name}</p>}
          <h1 className="max-w-4xl text-4xl leading-[1.05] font-medium text-white sm:text-6xl">{tour.title}</h1>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-white/85">
            <span className="inline-flex items-center gap-2"><Clock className="size-4 text-orange" />{formatDuration(tour.durationDays, tour.durationNights)}</span>
            {tour.destinations.length > 0 && (
              <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-orange" />{tour.destinations.map((d) => d.name).join(" · ")}</span>
            )}
          </div>
        </div>
      </header>

      <div className="container-page grid gap-16 py-16 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-20">
          <Breadcrumbs items={[{ label: "Journeys", href: "/tours" }, { label: tour.title, href: `/tours/${tour.slug}` }]} />

          <section>
            <p className="font-display text-2xl leading-snug text-navy">{tour.shortDescription}</p>
            <Prose content={tour.description} className="mt-8" />
          </section>

          {tour.highlights.length > 0 && (
            <section>
              <h2 className="mb-6 text-3xl font-medium">Highlights</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex gap-3 rounded-2xl border border-line bg-white p-5">
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-orange" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tour.itinerary.length > 0 && (
            <section>
              <h2 className="mb-10 text-3xl font-medium">Day-by-day itinerary</h2>
              <div className="pl-4">
                <ItineraryTimeline days={tour.itinerary} />
              </div>
            </section>
          )}

          {(tour.inclusions.length > 0 || tour.exclusions.length > 0) && (
            <section className="grid gap-8 md:grid-cols-2">
              <div>
                <h2 className="mb-5 text-2xl font-medium">Included</h2>
                <ul className="space-y-3">
                  {tour.inclusions.map((i) => (
                    <li key={i} className="flex gap-3 text-muted"><Check className="mt-0.5 size-5 shrink-0 text-green-700" />{i}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="mb-5 text-2xl font-medium">Not included</h2>
                <ul className="space-y-3">
                  {tour.exclusions.map((i) => (
                    <li key={i} className="flex gap-3 text-muted"><X className="mt-0.5 size-5 shrink-0 text-orange-dark" />{i}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {tour.gallery.length > 0 && (
            <section>
              <h2 className="mb-6 text-3xl font-medium">Gallery</h2>
              <Gallery images={tour.gallery} />
            </section>
          )}
        </div>

        {/* Enquiry aside — no prices, quotation-based */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-8 shadow-[var(--shadow-soft)]">
            <p className="eyebrow">Tailored quotation</p>
            <h2 className="mt-2 text-2xl font-medium">Make this journey yours</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Available on request, year-round. Share your dates and we&apos;ll send a personalised itinerary and quotation within 24 hours.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <ButtonLink href={`/enquiry?tour=${tour.slug}`} size="lg">Enquire about this journey</ButtonLink>
              <WhatsAppLink tourTitle={tour.title} size="lg" />
            </div>
          </div>
        </aside>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.shortDescription,
          url: absoluteUrl(`/tours/${tour.slug}`),
          ...(tour.featuredImage ? { image: tour.featuredImage } : {}),
          itinerary: {
            "@type": "ItemList",
            itemListElement: tour.itinerary.map((d) => ({ "@type": "ListItem", position: d.dayNumber, name: d.title })),
          },
          provider: { "@type": "TravelAgency", name: "SD Travels Bhutan", url: absoluteUrl("/") },
        }}
      />
    </article>
  );
}
