import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/ui/Prose";
import { buildMetadata } from "@/lib/seo";
import { getPublishedPage } from "@/services/content.service";

export async function generateMetadata() {
  const page = await getPublishedPage("privacy-policy");
  return buildMetadata({ title: page?.metaTitle || "Privacy Policy", description: page?.metaDescription, path: "/privacy-policy" });
}

export default async function PrivacyPage() {
  const page = await getPublishedPage("privacy-policy");
  if (!page) notFound();
  return (
    <>
      <PageHero title={page.title} />
      <section className="container-page max-w-3xl py-20">
        <Prose content={page.content} />
      </section>
    </>
  );
}
