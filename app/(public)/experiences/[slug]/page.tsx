import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { CtaBand } from "@/components/shared/CtaBand";
import { Gallery } from "@/components/shared/Gallery";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { formatDuration } from "@/lib/utils";
import { getExperienceBySlug, getPublishedExperiences } from "@/services/experience.service";

export async function generateStaticParams() {
  const items = await getPublishedExperiences();
  return items.length ? items.map((e) => ({ slug: e.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/experiences/[slug]">) {
  const { slug } = await params;
  const e = await getExperienceBySlug(slug);
  if (!e) return buildMetadata({ title: "Experience not found", path: `/experiences/${slug}`, noIndex: true });
  return buildMetadata({ title: e.metaTitle || e.name, description: e.metaDescription || e.shortDescription, path: `/experiences/${e.slug}`, image: e.featuredImage });
}

export default async function ExperiencePage({ params }: PageProps<"/experiences/[slug]">) {
  const { slug } = await params;
  const experience = await getExperienceBySlug(slug);
  if (!experience) notFound();

  return (
    <>
      <PageHero eyebrow="Experience" title={experience.name} intro={experience.shortDescription} image={experience.featuredImage} />
      <div className="container-page max-w-4xl space-y-12 py-16">
        <Breadcrumbs items={[{ label: "Experiences", href: "/experiences" }, { label: experience.name, href: `/experiences/${experience.slug}` }]} />
        <Prose content={experience.description} />
        <Gallery images={experience.gallery} />
        {experience.tours.length > 0 && (
          <section>
            <h2 className="mb-6 text-2xl font-medium">Included in these journeys</h2>
            <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
              {experience.tours.map((t) => (
                <li key={t.slug}>
                  <Link href={`/tours/${t.slug}`} className="flex items-center justify-between gap-4 px-6 py-5 hover:bg-ivory">
                    <span className="font-display text-lg text-navy">{t.title}</span>
                    <span className="text-sm text-muted">{formatDuration(t.durationDays, t.durationNights)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <CtaBand />
    </>
  );
}
