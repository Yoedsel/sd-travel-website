import { PageHero } from "@/components/shared/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";

// Reserved for the future Journal/Blog phase. Not indexed and not linked in the main navigation yet.
export const metadata = buildMetadata({ title: "Journal", path: "/blog", noIndex: true });

export default function BlogPlaceholderPage() {
  return (
    <>
      <PageHero eyebrow="Journal" title="Stories from Bhutan — coming soon" />
      <section className="container-page py-20">
        <ButtonLink href="/tours">Explore our journeys</ButtonLink>
      </section>
    </>
  );
}
