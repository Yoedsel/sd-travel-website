import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

/** Builds consistent page metadata: title, description, canonical URL and Open Graph. */
export function buildMetadata({
  title,
  description,
  path,
  image,
  noIndex,
}: {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  noIndex?: boolean;
}): Metadata {
  const desc = description || SITE.description;
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description: desc,
      url: path,
      siteName: SITE.name,
      type: "website",
      ...(image ? { images: [{ url: image, width: 1200, height: 630 }] } : {}),
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
