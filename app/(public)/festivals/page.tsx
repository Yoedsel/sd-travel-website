import { CategoryLanding } from "@/components/shared/CategoryLanding";
import { CATEGORY_SLUGS } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Bhutan Festival Tours",
  description: "Experience Bhutan's tshechu festivals and sacred masked dances on a private festival tour with SD Travels.",
  path: "/festivals",
});

export default function FestivalsPage() {
  return (
    <CategoryLanding
      pageSlug="festivals"
      categorySlug={CATEGORY_SLUGS.festivals}
      eyebrow="Festivals"
      fallbackTitle="Festivals of Bhutan"
      toursHeading="Festival journeys"
    />
  );
}
