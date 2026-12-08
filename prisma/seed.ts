/**
 * Idempotent seed: safe to run multiple times (uses upserts keyed on unique slugs/emails).
 *   npm run db:seed
 *
 * Creates the first admin, tour categories, destinations, experiences, sample tours,
 * CMS pages, FAQs and site settings. Sample testimonials are created UNPUBLISHED —
 * replace them with real guest reviews before publishing.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../lib/generated/prisma/client";

const url = new URL(process.env.DATABASE_URL!);
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    allowPublicKeyRetrieval: true,
  }),
});

/* ------------------------------------------------------------------ */

const categories = [
  { slug: "cultural-tours", name: "Cultural Journeys", sortOrder: 1, description: "Dzongs, monasteries, living traditions and the quiet rhythm of Bhutanese life." },
  { slug: "festival-tours", name: "Festival Tours", sortOrder: 2, description: "Journeys timed around tshechu festivals and their sacred masked dances." },
  { slug: "trekking", name: "Trekking", sortOrder: 3, description: "Guided Himalayan treks, from gentle ridge walks to high-altitude expeditions." },
  { slug: "luxury-retreats", name: "Luxury Retreats", sortOrder: 4, description: "Slow, restorative journeys with boutique lodges and private experiences." },
];

const destinations = [
  {
    slug: "paro", name: "Paro", location: "Western Bhutan", sortOrder: 1,
    shortDescription: "A broad, rice-terraced valley home to Bhutan's international airport and the cliffside Tiger's Nest.",
    description: "Paro is where most journeys begin. The valley is dotted with traditional farmhouses, ancient temples and the imposing Rinpung Dzong.\n\nAbove it all, Taktsang Monastery — the Tiger's Nest — clings to a granite cliff 900 metres above the valley floor.",
    highlights: ["Taktsang (Tiger's Nest) Monastery", "Rinpung Dzong and the National Museum", "Kyichu Lhakhang, one of Bhutan's oldest temples", "Chele La pass viewpoints"],
  },
  {
    slug: "thimphu", name: "Thimphu", location: "Western Bhutan", sortOrder: 2,
    shortDescription: "The capital — a small city where tradition and modern Bhutan meet.",
    description: "Thimphu is one of the few capitals in the world without traffic lights. Explore its weekend market, craft schools and the great Buddha Dordenma statue overlooking the valley.",
    highlights: ["Buddha Dordenma", "Tashichho Dzong", "National Institute for Zorig Chusum (traditional arts)", "Centenary Farmers' Market"],
  },
  {
    slug: "punakha", name: "Punakha", location: "Western Bhutan", sortOrder: 3,
    shortDescription: "A warm, fertile valley and the former capital, home to Bhutan's most beautiful dzong.",
    description: "Punakha Dzong sits at the confluence of the Pho Chhu and Mo Chhu rivers. Its lower altitude makes Punakha mild in winter and lush in spring, when jacarandas bloom along the riverbanks.",
    highlights: ["Punakha Dzong", "Chimi Lhakhang", "Dochula Pass and its 108 chortens", "Khamsum Yulley Namgyal Chorten"],
  },
  {
    slug: "bumthang", name: "Bumthang", location: "Central Bhutan", sortOrder: 4,
    shortDescription: "Bhutan's spiritual heartland of four valleys, ancient temples and buckwheat fields.",
    description: "Bumthang holds some of the kingdom's oldest and most sacred sites. Days here are spent walking between temples, visiting cheese makers and breweries, and tasting buckwheat pancakes.",
    highlights: ["Jakar Dzong", "Jambay Lhakhang", "Kurjey Lhakhang", "Burning Lake (Membartsho)"],
  },
  {
    slug: "phobjikha", name: "Phobjikha Valley", location: "Wangdue Phodrang", sortOrder: 5,
    shortDescription: "A glacial valley and winter home of the endangered black-necked cranes.",
    description: "Phobjikha is a wide, quiet valley of pine forests and marshland. From late October to February the black-necked cranes arrive from the Tibetan plateau.",
    highlights: ["Gangtey Monastery", "Black-necked crane season", "Gangtey nature trail"],
  },
];

const experiences = [
  { slug: "tigers-nest-hike", name: "Tiger's Nest Hike", sortOrder: 1, shortDescription: "Climb through blue pine forest to Bhutan's most iconic monastery.", description: "A half-day hike with prayer flags, panoramic views and a visit inside Taktsang Monastery with your guide." },
  { slug: "hot-stone-bath", name: "Traditional Hot Stone Bath", sortOrder: 2, shortDescription: "A farmhouse dotsho bath heated with river stones and medicinal herbs.", description: "River stones are heated in a fire and dropped into a wooden tub infused with artemisia — the perfect end to a day of walking." },
  { slug: "archery", name: "Archery with Locals", sortOrder: 3, shortDescription: "Try Bhutan's national sport and join the songs and banter of a village match.", description: "Your guide arranges a session with local archers, where you can try traditional bamboo bows." },
  { slug: "farmhouse-dinner", name: "Farmhouse Dinner", sortOrder: 4, shortDescription: "Home-cooked ema datshi, red rice and butter tea with a Bhutanese family.", description: "An evening in a traditional farmhouse, learning how everyday Bhutanese dishes are made." },
  { slug: "meditation-with-monks", name: "Meditation with Monks", sortOrder: 5, shortDescription: "A guided meditation session in a working monastery.", description: "A monk introduces the basics of Buddhist meditation in a quiet temple setting." },
];

type TourSeed = {
  slug: string; title: string; category: string; days: number; featured: boolean;
  short: string; description: string; highlights: string[];
  destinations: string[]; experiences: string[];
  itinerary: { title: string; description: string; accommodation?: string; meals?: string }[];
};

const inclusions = [
  "All accommodation as per itinerary",
  "All meals in Bhutan",
  "Licensed English-speaking guide and private driver",
  "Private vehicle for all transfers and sightseeing",
  "Bhutan visa processing",
  "Sustainable Development Fee (SDF)",
  "Entrance fees to monuments and museums",
  "Bottled drinking water",
];
const exclusions = [
  "International and domestic flights",
  "Travel insurance",
  "Alcoholic beverages and personal expenses",
  "Tips for guide and driver",
];

const tours: TourSeed[] = [
  {
    slug: "essence-of-western-bhutan", title: "Essence of Western Bhutan", category: "cultural-tours", days: 7, featured: true,
    short: "Paro, Thimphu and Punakha at an unhurried pace — the perfect first journey into the kingdom.",
    description: "This journey introduces the heart of western Bhutan: the capital's craft schools and markets, the warm Punakha valley and its great dzong, and the climb to the Tiger's Nest.\n\nEvery itinerary is private and can be adjusted to your interests, pace and preferred style of accommodation.",
    highlights: ["Hike to Tiger's Nest Monastery", "Punakha Dzong at the meeting of two rivers", "Prayer flags at Dochula Pass", "Farmhouse dinner and hot stone bath"],
    destinations: ["paro", "thimphu", "punakha"], experiences: ["tigers-nest-hike", "hot-stone-bath", "farmhouse-dinner"],
    itinerary: [
      { title: "Arrive in Paro, drive to Thimphu", description: "Your guide welcomes you at Paro International Airport. Drive along the Paro Chhu to the capital and settle in.", accommodation: "Thimphu", meals: "Lunch, Dinner" },
      { title: "Thimphu sightseeing", description: "Buddha Dordenma, the National Memorial Chorten, the traditional arts school and Tashichho Dzong at dusk.", accommodation: "Thimphu", meals: "Breakfast, Lunch, Dinner" },
      { title: "Over Dochula to Punakha", description: "Cross the Dochula Pass with its 108 chortens and Himalayan views, then descend to the warm Punakha valley.", accommodation: "Punakha", meals: "Breakfast, Lunch, Dinner" },
      { title: "Punakha Dzong and Chimi Lhakhang", description: "Visit Punakha Dzong and walk through rice fields to the fertility temple of Chimi Lhakhang.", accommodation: "Punakha", meals: "Breakfast, Lunch, Dinner" },
      { title: "Return to Paro", description: "Drive back to Paro. Afternoon visit to Rinpung Dzong and Kyichu Lhakhang. Evening hot stone bath.", accommodation: "Paro", meals: "Breakfast, Lunch, Dinner" },
      { title: "Tiger's Nest hike", description: "Hike to Taktsang Monastery. Farewell dinner in a traditional farmhouse.", accommodation: "Paro", meals: "Breakfast, Lunch, Dinner" },
      { title: "Departure", description: "Transfer to Paro International Airport for your onward flight.", meals: "Breakfast" },
    ],
  },
  {
    slug: "heart-of-bhutan-cultural-journey", title: "Heart of Bhutan Cultural Journey", category: "cultural-tours", days: 10, featured: true,
    short: "From the western valleys to Bumthang's sacred temples and Phobjikha's crane valley.",
    description: "A deeper journey into central Bhutan that adds the glacial valley of Phobjikha and the spiritual heartland of Bumthang to the western highlights.",
    highlights: ["Gangtey Monastery and Phobjikha Valley", "Bumthang's ancient temples", "Meditation session with monks", "Tiger's Nest hike"],
    destinations: ["paro", "thimphu", "punakha", "phobjikha", "bumthang"], experiences: ["tigers-nest-hike", "meditation-with-monks", "archery"],
    itinerary: [
      { title: "Arrive in Paro", description: "Welcome and drive to Thimphu.", accommodation: "Thimphu", meals: "Lunch, Dinner" },
      { title: "Thimphu", description: "Explore the capital's landmarks and craft traditions.", accommodation: "Thimphu", meals: "Breakfast, Lunch, Dinner" },
      { title: "Punakha", description: "Over Dochula Pass to Punakha Dzong.", accommodation: "Punakha", meals: "Breakfast, Lunch, Dinner" },
      { title: "Phobjikha Valley", description: "Drive to the glacial valley of Phobjikha and visit Gangtey Monastery.", accommodation: "Phobjikha", meals: "Breakfast, Lunch, Dinner" },
      { title: "To Bumthang", description: "Cross Pele La and Yotong La to Bumthang, stopping at Trongsa Dzong.", accommodation: "Bumthang", meals: "Breakfast, Lunch, Dinner" },
      { title: "Bumthang temples", description: "Jambay Lhakhang, Kurjey Lhakhang and Jakar Dzong; meditation with monks.", accommodation: "Bumthang", meals: "Breakfast, Lunch, Dinner" },
      { title: "Burning Lake and local life", description: "Visit Membartsho and a local cheese and honey producer.", accommodation: "Bumthang", meals: "Breakfast, Lunch, Dinner" },
      { title: "Return west", description: "Long scenic drive (or domestic flight on request) back towards Paro.", accommodation: "Paro", meals: "Breakfast, Lunch, Dinner" },
      { title: "Tiger's Nest", description: "Hike to Taktsang Monastery.", accommodation: "Paro", meals: "Breakfast, Lunch, Dinner" },
      { title: "Departure", description: "Transfer to the airport.", meals: "Breakfast" },
    ],
  },
  {
    slug: "paro-tshechu-festival-tour", title: "Paro Tshechu Festival Tour", category: "festival-tours", days: 8, featured: true,
    short: "Witness sacred masked dances and the unveiling of the giant thangka at Paro Tshechu.",
    description: "Timed around the spring Paro Tshechu, this journey combines festival days with the classic sights of western Bhutan. Festival dates follow the lunar calendar — we confirm them when you enquire.",
    highlights: ["Two days at Paro Tshechu", "Dawn unveiling of the thongdrel", "Masked cham dances in Rinpung Dzong courtyard", "Thimphu and Punakha sightseeing"],
    destinations: ["paro", "thimphu", "punakha"], experiences: ["tigers-nest-hike", "farmhouse-dinner"],
    itinerary: [
      { title: "Arrive in Paro", description: "Welcome and drive to Thimphu.", accommodation: "Thimphu" },
      { title: "Thimphu", description: "Sightseeing in the capital.", accommodation: "Thimphu" },
      { title: "Punakha", description: "Over Dochula Pass to Punakha.", accommodation: "Punakha" },
      { title: "Return to Paro", description: "Drive back to Paro for the festival.", accommodation: "Paro" },
      { title: "Paro Tshechu", description: "A full day of masked dances in the dzong courtyard.", accommodation: "Paro" },
      { title: "Thongdrel unveiling", description: "Pre-dawn unveiling of the giant thangka, then festival dances.", accommodation: "Paro" },
      { title: "Tiger's Nest", description: "Hike to Taktsang Monastery.", accommodation: "Paro" },
      { title: "Departure", description: "Transfer to the airport." },
    ],
  },
  {
    slug: "druk-path-trek", title: "Druk Path Trek", category: "trekking", days: 9, featured: false,
    short: "A classic high-ridge trek between Paro and Thimphu past alpine lakes and remote monasteries.",
    description: "The Druk Path follows an ancient trading route over the mountains between Paro and Thimphu, with camps beside glacial lakes and views of the high Himalaya on clear days.",
    highlights: ["Alpine lakes of Jimilang Tsho and Simkota", "Jili Dzong", "Views of Gangkar Puensum on clear days", "Fully supported camping"],
    destinations: ["paro", "thimphu"], experiences: ["tigers-nest-hike"],
    itinerary: [
      { title: "Arrive in Paro", description: "Welcome, gear check and acclimatisation walk.", accommodation: "Paro" },
      { title: "Acclimatisation hike", description: "Hike to Tiger's Nest.", accommodation: "Paro" },
      { title: "Trek: Paro to Jili Dzong camp", description: "Climb through forest to the camp below Jili Dzong.", accommodation: "Camp" },
      { title: "Trek: to Jimilang Tsho", description: "Ridge walking to the lake, famous for its giant trout.", accommodation: "Camp" },
      { title: "Trek: to Simkota", description: "Past yak herders' camps to Simkota lake.", accommodation: "Camp" },
      { title: "Trek: to Phajoding", description: "Descend to Phajoding monastery.", accommodation: "Camp" },
      { title: "Trek ends in Thimphu", description: "Final descent to Thimphu and a well-earned hot stone bath.", accommodation: "Thimphu" },
      { title: "Thimphu", description: "Rest day and sightseeing in the capital.", accommodation: "Thimphu" },
      { title: "Departure", description: "Transfer to Paro airport." },
    ],
  },
];

const pages = [
  { slug: "about", title: "About SD Travels", content: "SD Travels Bhutan is a Thimphu-based travel company creating private, tailor-made journeys through the kingdom.\n\n## Our approach\n\nEvery itinerary is designed around you — your pace, your interests and your preferred style of travel. We work with licensed local guides, trusted drivers and hand-picked hotels and farmstays.\n\n## Why travel with us\n\n- Local team based in Bhutan\n- Fully private journeys\n- Transparent, personalised quotations\n- Support before, during and after your trip" },
  { slug: "festivals", title: "Festivals of Bhutan", content: "Tshechus are religious festivals held in dzongs and temples across Bhutan to honour Guru Rinpoche. Monks and laymen perform masked dances (cham) that carry blessings and moral teachings.\n\nFestival dates follow the Bhutanese lunar calendar and change every year. Tell us when you would like to travel and we will match your journey to a festival." },
  { slug: "trekking", title: "Trekking in Bhutan", content: "Bhutan offers some of the most pristine trekking in the Himalaya — from short ridge walks to multi-week expeditions.\n\nAll treks are fully supported with a licensed trekking guide, cook, camping equipment and pack animals." },
  { slug: "plan-your-trip", title: "Plan Your Trip", content: "## Visas\n\nAll visitors except Indian nationals need a visa, which we process for you once your journey is confirmed.\n\n## Sustainable Development Fee\n\nThe Royal Government of Bhutan charges a daily Sustainable Development Fee (SDF) for most visitors. The current rate is confirmed in your quotation.\n\n## Best time to visit\n\nSpring (March–May) and autumn (September–November) bring clear skies and festival season. Winter is crisp and quiet; summer is green and lush with monsoon rain.\n\n## Getting here\n\nFlights to Paro operate from several cities in the region. Overland entry is also possible through border towns with India." },
  { slug: "privacy-policy", title: "Privacy Policy", content: "We collect the details you submit through our enquiry form solely to respond to your enquiry and plan your journey. We never sell your data.\n\nTo request deletion of your information, contact us by email." },
];

const faqs = [
  { question: "Do I need a visa to visit Bhutan?", answer: "Yes — all visitors except Indian nationals need a visa. We handle the application for you once your journey is confirmed.", category: "Visas", sortOrder: 1 },
  { question: "Why don't you show prices on the website?", answer: "Every journey is private and tailored — the cost depends on your dates, group size, hotels and activities. Send us an enquiry and we will reply with a personalised quotation.", category: "Booking", sortOrder: 2 },
  { question: "What is the Sustainable Development Fee (SDF)?", answer: "The SDF is a daily fee set by the Royal Government of Bhutan that supports free healthcare, education and conservation. It is included in our quotations.", category: "Costs", sortOrder: 3 },
  { question: "When is the best time to visit?", answer: "Spring (March–May) and autumn (September–November) offer the clearest weather and major festivals, but Bhutan is beautiful all year round.", category: "Planning", sortOrder: 4 },
  { question: "Can I travel independently without a guide?", answer: "Most visitors travel with a licensed guide, who is included in all our journeys. Ask us about current rules for your nationality.", category: "Planning", sortOrder: 5 },
];

const settings: { key: string; value: string; isPublic?: boolean }[] = [
  { key: "contact.email", value: process.env.BUSINESS_EMAIL ?? "hello@sdtravels.bt" },
  { key: "contact.phone", value: "+975 17 00 00 00" },
  { key: "contact.whatsapp", value: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "" },
  { key: "contact.address", value: "Norzin Lam, Thimphu, Bhutan" },
  { key: "contact.hours", value: "Mon–Sat, 9:00–18:00 (BTT, UTC+6)" },
  { key: "social.facebook", value: "" },
  { key: "social.instagram", value: "" },
  { key: "home.hero_eyebrow", value: "Kingdom of Bhutan" },
  { key: "home.hero_title", value: "Journeys into the Land of the Thunder Dragon" },
  { key: "home.hero_subtitle", value: "Private, tailor-made travel through Bhutan's valleys, festivals and high mountain trails — designed by a local team in Thimphu." },
  { key: "home.hero_image", value: "" },
];

/* ------------------------------------------------------------------ */

async function main() {
  // Admin
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@sdtravels.bt").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) throw new Error("SEED_ADMIN_PASSWORD must be set");
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: process.env.SEED_ADMIN_NAME ?? "SD Travels Admin", passwordHash: await bcrypt.hash(password, 12) },
  });

  for (const c of categories) {
    await prisma.tourCategory.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  for (const d of destinations) {
    await prisma.destination.upsert({ where: { slug: d.slug }, update: {}, create: { ...d, status: "PUBLISHED" } });
  }
  for (const e of experiences) {
    await prisma.experience.upsert({ where: { slug: e.slug }, update: {}, create: { ...e, status: "PUBLISHED" } });
  }

  const catIds = Object.fromEntries((await prisma.tourCategory.findMany()).map((c) => [c.slug, c.id]));
  const destIds = Object.fromEntries((await prisma.destination.findMany()).map((d) => [d.slug, d.id]));
  const expIds = Object.fromEntries((await prisma.experience.findMany()).map((e) => [e.slug, e.id]));

  for (const [index, t] of tours.entries()) {
    const exists = await prisma.tour.findUnique({ where: { slug: t.slug } });
    if (exists) continue;
    await prisma.tour.create({
      data: {
        slug: t.slug,
        title: t.title,
        categoryId: catIds[t.category],
        shortDescription: t.short,
        description: t.description,
        durationDays: t.days,
        durationNights: t.days - 1,
        highlights: t.highlights,
        inclusions: t.category === "trekking" ? [...inclusions, "Trekking crew, camping equipment and pack animals"] : inclusions,
        exclusions,
        isFeatured: t.featured,
        sortOrder: index,
        status: "PUBLISHED",
        publishedAt: new Date(),
        metaTitle: `${t.title} | ${t.days}-Day Bhutan Journey`,
        metaDescription: t.short,
        destinations: { create: t.destinations.map((slug) => ({ destinationId: destIds[slug] })) },
        experiences: { create: t.experiences.map((slug) => ({ experienceId: expIds[slug] })) },
        itineraryDays: {
          create: t.itinerary.map((day, i) => ({
            dayNumber: i + 1,
            title: day.title,
            description: day.description,
            accommodation: day.accommodation ?? null,
            meals: day.meals ?? null,
          })),
        },
      },
    });
  }

  for (const p of pages) {
    await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, status: "PUBLISHED" } });
  }

  if ((await prisma.faq.count()) === 0) await prisma.faq.createMany({ data: faqs });

  if ((await prisma.testimonial.count()) === 0) {
    // Placeholders only — unpublished until replaced with real guest reviews.
    await prisma.testimonial.createMany({
      data: [
        { customerName: "Sample Guest A", country: "United Kingdom", rating: 5, isFeatured: true, isPublished: false, content: "Placeholder testimonial — replace with a real guest review in the CMS before publishing." },
        { customerName: "Sample Guest B", country: "Australia", rating: 5, isFeatured: true, isPublished: false, content: "Placeholder testimonial — replace with a real guest review in the CMS before publishing." },
      ],
    });
  }

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { settingKey: s.key },
      update: {},
      create: { settingKey: s.key, settingValue: s.value, isPublic: s.isPublic ?? true },
    });
  }

  console.log("✔ Seed complete. Admin login:", email);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
