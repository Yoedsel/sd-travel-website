import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { CtaBand } from "@/components/shared/CtaBand";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { getPublishedPage } from "@/services/content.service";

export async function generateMetadata() {
  const page = await getPublishedPage("about");
  return buildMetadata({ title: page?.metaTitle || "About Us", description: page?.metaDescription, path: "/about", image: page?.heroImage });
}

export default async function AboutPage() {
  const page = await getPublishedPage("about");
  if (!page) notFound();
  return (
    <>
      <PageHero eyebrow="About us" title={page.title} image={page.heroImage} />
      <section className="container-page max-w-3xl py-20">
        <Prose content={page.content} />
      </section>
      <CtaBand />
    </>
  );
}
