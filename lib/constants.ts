export const SITE = {
  name: "SD Travels Bhutan",
  shortName: "SD Travels",
  tagline: "Boutique journeys through the Kingdom of Bhutan",
  description:
    "Private, tailor-made journeys through Bhutan — cultural tours, festivals, treks and quiet luxury, crafted by a local team in Thimphu.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  locale: "en_GB",
} as const;

export const MAIN_NAV = [
  { label: "Journeys", href: "/tours" },
  { label: "Destinations", href: "/destinations" },
  { label: "Experiences", href: "/experiences" },
  { label: "Festivals", href: "/festivals" },
  { label: "Trekking", href: "/trekking" },
  { label: "Plan Your Trip", href: "/plan-your-trip" },
  { label: "About", href: "/about" },
] as const;

/** Category slugs that power the Festivals and Trekking landing pages. */
export const CATEGORY_SLUGS = {
  festivals: "festival-tours",
  trekking: "trekking",
} as const;

/** Cache tags — every public read is tagged, every admin write revalidates the matching tag. */
export const CACHE_TAGS = {
  tours: "tours",
  tour: (slug: string) => `tour:${slug}`,
  categories: "categories",
  destinations: "destinations",
  destination: (slug: string) => `destination:${slug}`,
  experiences: "experiences",
  experience: (slug: string) => `experience:${slug}`,
  pages: "pages",
  page: (slug: string) => `page:${slug}`,
  testimonials: "testimonials",
  faqs: "faqs",
  settings: "settings",
  galleries: "galleries",
} as const;

export const ENQUIRY_STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_DISCUSSION: "In discussion",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const;

export const AUTH_COOKIE = "sdt_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 100;
