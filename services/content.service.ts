import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/constants";
import { invalidate } from "@/lib/cache";
import { notFound } from "@/lib/api-response";
import type {
  categoryCreateSchema,
  faqCreateSchema,
  pageCreateSchema,
  testimonialCreateSchema,
} from "@/lib/validations/content.schema";

/* =============================== Pages =============================== */

type PageInput = z.infer<typeof pageCreateSchema>;

export async function getPublishedPage(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.pages, CACHE_TAGS.page(slug));
  cacheLife("hours");
  return prisma.page.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, slug: true, content: true, heroImage: true, metaTitle: true, metaDescription: true, updatedAt: true },
  });
}

export const adminListPages = () =>
  prisma.page.findMany({ orderBy: { title: "asc" } });

export async function adminCreatePage(input: PageInput) {
  const page = await prisma.page.create({ data: input });
  invalidate(CACHE_TAGS.pages);
  return page;
}

export async function adminUpdatePage(id: string, input: Partial<PageInput>) {
  const before = await prisma.page.findUnique({ where: { id }, select: { slug: true } });
  if (!before) throw notFound("Page");
  const page = await prisma.page.update({ where: { id }, data: input });
  invalidate(CACHE_TAGS.pages, CACHE_TAGS.page(before.slug), CACHE_TAGS.page(page.slug));
  return page;
}

export async function adminDeletePage(id: string) {
  const page = await prisma.page.delete({ where: { id }, select: { slug: true } });
  invalidate(CACHE_TAGS.pages, CACHE_TAGS.page(page.slug));
}

/* =============================== Testimonials =============================== */

type TestimonialInput = z.infer<typeof testimonialCreateSchema>;

export async function getPublishedTestimonials(featuredOnly = false) {
  "use cache";
  cacheTag(CACHE_TAGS.testimonials);
  cacheLife("hours");
  return prisma.testimonial.findMany({
    where: { isPublished: true, ...(featuredOnly ? { isFeatured: true } : {}) },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    select: { id: true, customerName: true, country: true, content: true, rating: true, image: true },
  });
}

export const adminListTestimonials = () => prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });

export async function adminCreateTestimonial(input: TestimonialInput) {
  const t = await prisma.testimonial.create({ data: input });
  invalidate(CACHE_TAGS.testimonials);
  return t;
}

export async function adminUpdateTestimonial(id: string, input: Partial<TestimonialInput>) {
  const t = await prisma.testimonial.update({ where: { id }, data: input });
  invalidate(CACHE_TAGS.testimonials);
  return t;
}

export async function adminDeleteTestimonial(id: string) {
  await prisma.testimonial.delete({ where: { id } });
  invalidate(CACHE_TAGS.testimonials);
}

/* =============================== FAQs =============================== */

type FaqInput = z.infer<typeof faqCreateSchema>;

export async function getPublishedFaqs() {
  "use cache";
  cacheTag(CACHE_TAGS.faqs);
  cacheLife("hours");
  return prisma.faq.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true, category: true },
  });
}

export const adminListFaqs = () => prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });

export async function adminCreateFaq(input: FaqInput) {
  const f = await prisma.faq.create({ data: input });
  invalidate(CACHE_TAGS.faqs);
  return f;
}

export async function adminUpdateFaq(id: string, input: Partial<FaqInput>) {
  const f = await prisma.faq.update({ where: { id }, data: input });
  invalidate(CACHE_TAGS.faqs);
  return f;
}

export async function adminDeleteFaq(id: string) {
  await prisma.faq.delete({ where: { id } });
  invalidate(CACHE_TAGS.faqs);
}

/* =============================== Tour categories =============================== */

type CategoryInput = z.infer<typeof categoryCreateSchema>;

export const adminListCategories = () =>
  prisma.tourCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { tours: true } } },
  });

export async function adminCreateCategory(input: CategoryInput) {
  const c = await prisma.tourCategory.create({ data: input });
  invalidate(CACHE_TAGS.categories, CACHE_TAGS.tours);
  return c;
}

export async function adminUpdateCategory(id: string, input: Partial<CategoryInput>) {
  const c = await prisma.tourCategory.update({ where: { id }, data: input });
  invalidate(CACHE_TAGS.categories, CACHE_TAGS.tours);
  return c;
}

export async function adminDeleteCategory(id: string) {
  await prisma.tourCategory.delete({ where: { id } }); // tours.category_id → SET NULL
  invalidate(CACHE_TAGS.categories, CACHE_TAGS.tours);
}

/* =============================== Site settings =============================== */

export type PublicSettings = Record<string, string>;

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheTag(CACHE_TAGS.settings);
  cacheLife("hours");
  const rows = await prisma.siteSetting.findMany({ where: { isPublic: true }, select: { settingKey: true, settingValue: true } });
  return Object.fromEntries(rows.map((r) => [r.settingKey, r.settingValue]));
}

export const adminListSettings = () => prisma.siteSetting.findMany({ orderBy: { settingKey: "asc" } });

export async function adminUpsertSettings(settings: { key: string; value: string; isPublic?: boolean }[]) {
  await prisma.$transaction(
    settings.map((s) =>
      prisma.siteSetting.upsert({
        where: { settingKey: s.key },
        create: { settingKey: s.key, settingValue: s.value, isPublic: s.isPublic ?? true },
        update: { settingValue: s.value, ...(s.isPublic === undefined ? {} : { isPublic: s.isPublic }) },
      }),
    ),
  );
  invalidate(CACHE_TAGS.settings);
  return adminListSettings();
}
