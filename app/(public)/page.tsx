import { Hero } from "@/components/home/Hero";
import { Introduction } from "@/components/home/Introduction";
import { FeaturedTours } from "@/components/home/FeaturedTours";
import { Destinations } from "@/components/home/Destinations";
import { Experiences } from "@/components/home/Experiences";
import { Testimonials } from "@/components/home/Testimonials";
import { CtaBand } from "@/components/shared/CtaBand";
import { JsonLd } from "@/components/shared/JsonLd";
import { SITE } from "@/lib/constants";
import { isAllowedImageUrl } from "@/lib/validations/common.schema";
import { getPublicSettings } from "@/services/content.service";

export default async function HomePage() {
  const s = await getPublicSettings();
  return (
    <>
      <Hero
        eyebrow={s["home.hero_eyebrow"] || "Kingdom of Bhutan"}
        title={s["home.hero_title"] || "Journeys into the Land of the Thunder Dragon"}
        subtitle={s["home.hero_subtitle"] || SITE.description}
        image={s["home.hero_image"] && isAllowedImageUrl(s["home.hero_image"]) ? s["home.hero_image"] : undefined}
      />
      <Introduction />
      <FeaturedTours />
      <Destinations />
      <Experiences />
      <Testimonials />
      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TravelAgency",
          name: SITE.name,
          url: SITE.url,
          description: SITE.description,
          email: s["contact.email"],
          telephone: s["contact.phone"],
          address: { "@type": "PostalAddress", streetAddress: s["contact.address"], addressCountry: "BT" },
          areaServed: "Bhutan",
        }}
      />
    </>
  );
}
