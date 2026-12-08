import { CategoryLanding } from "@/components/shared/CategoryLanding";
import { CATEGORY_SLUGS } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Trekking in Bhutan",
  description: "Fully supported Himalayan treks in Bhutan, from the Druk Path to remote high-altitude routes.",
  path: "/trekking",
});

export default function TrekkingPage() {
  return (
    <CategoryLanding
      pageSlug="trekking"
      categorySlug={CATEGORY_SLUGS.trekking}
      eyebrow="Trekking"
      fallbackTitle="Trekking in Bhutan"
      toursHeading="Treks"
    />
  );
}
