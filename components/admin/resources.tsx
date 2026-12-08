"use client";

/**
 * CMS screen definitions for the simpler content types.
 * Kept in a client module because column renderers are functions.
 */
import { formatDate } from "@/lib/utils";
import { ResourceManager, statusColumn, type FieldDef, type ResourceConfig } from "./ResourceManager";
import { Badge } from "./ui";

const seoFields: FieldDef[] = [
  { name: "metaTitle", label: "SEO title", type: "text", hint: "≈ 50–60 characters. Defaults to the name." },
  { name: "metaDescription", label: "SEO description", type: "textarea", hint: "≈ 150–160 characters." },
];

const contentHint = "Plain text. Blank line = new paragraph, '## ' = heading, '- ' = bullet point.";

const destinations: ResourceConfig = {
  title: "Destinations",
  singular: "Destination",
  description: "Valleys and regions shown on the Destinations pages and linked to tours.",
  endpoint: "/destinations",
  paginated: true,
  fetchDetail: true,
  gallery: "DESTINATION",
  publicPath: (r) => (r.status === "PUBLISHED" ? `/destinations/${r.slug}` : null),
  defaults: { name: "", slug: "", shortDescription: "", description: "", location: "", featuredImage: null, highlights: [], sortOrder: 0, status: "DRAFT", metaTitle: "", metaDescription: "" },
  columns: [
    { key: "name", label: "Name", render: (r) => <span className="font-semibold text-navy">{String(r.name)}</span> },
    { key: "location", label: "Region" },
    statusColumn,
    { key: "_count", label: "Tours", render: (r) => (r._count as { tours: number }).tours },
  ],
  fields: [
    { name: "name", label: "Name", type: "text", half: true },
    { name: "slug", label: "URL slug", type: "slug", slugSource: "name", half: true },
    { name: "location", label: "Region", type: "text", half: true },
    { name: "status", label: "Status", type: "status", half: true },
    { name: "featuredImage", label: "Featured image", type: "image", imageFolder: "destinations" },
    { name: "shortDescription", label: "Short description", type: "textarea" },
    { name: "description", label: "Full description", type: "longtext", hint: contentHint },
    { name: "highlights", label: "Highlights", type: "list" },
    { name: "sortOrder", label: "Sort order", type: "number", half: true },
    ...seoFields,
  ],
};

const experiences: ResourceConfig = {
  title: "Experiences",
  singular: "Experience",
  description: "Activities that can be attached to tours and appear on the Experiences page.",
  endpoint: "/experiences",
  paginated: true,
  fetchDetail: true,
  gallery: "EXPERIENCE",
  publicPath: (r) => (r.status === "PUBLISHED" ? `/experiences/${r.slug}` : null),
  defaults: { name: "", slug: "", shortDescription: "", description: "", featuredImage: null, sortOrder: 0, status: "DRAFT", metaTitle: "", metaDescription: "" },
  columns: [
    { key: "name", label: "Name", render: (r) => <span className="font-semibold text-navy">{String(r.name)}</span> },
    statusColumn,
    { key: "_count", label: "Tours", render: (r) => (r._count as { tours: number }).tours },
  ],
  fields: [
    { name: "name", label: "Name", type: "text", half: true },
    { name: "slug", label: "URL slug", type: "slug", slugSource: "name", half: true },
    { name: "status", label: "Status", type: "status", half: true },
    { name: "sortOrder", label: "Sort order", type: "number", half: true },
    { name: "featuredImage", label: "Featured image", type: "image", imageFolder: "experiences" },
    { name: "shortDescription", label: "Short description", type: "textarea" },
    { name: "description", label: "Full description", type: "longtext", hint: contentHint },
    ...seoFields,
  ],
};

const categories: ResourceConfig = {
  title: "Tour categories",
  singular: "Category",
  description: "Group tours. The 'festival-tours' and 'trekking' slugs power the Festivals and Trekking pages.",
  endpoint: "/categories",
  defaults: { name: "", slug: "", description: "", image: null, sortOrder: 0 },
  columns: [
    { key: "name", label: "Name", render: (r) => <span className="font-semibold text-navy">{String(r.name)}</span> },
    { key: "slug", label: "Slug", render: (r) => <code className="text-xs">{String(r.slug)}</code> },
    { key: "_count", label: "Tours", render: (r) => (r._count as { tours: number }).tours },
  ],
  fields: [
    { name: "name", label: "Name", type: "text", half: true },
    { name: "slug", label: "URL slug", type: "slug", slugSource: "name", half: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image", type: "image", imageFolder: "tours" },
    { name: "sortOrder", label: "Sort order", type: "number", half: true },
  ],
};

const pages: ResourceConfig = {
  title: "Website pages",
  singular: "Page",
  description: "Editorial content for About, Festivals, Trekking, Plan Your Trip and Privacy Policy.",
  endpoint: "/pages",
  gallery: "PAGE",
  publicPath: (r) => (r.status === "PUBLISHED" ? `/${r.slug}` : null),
  defaults: { title: "", slug: "", content: "", heroImage: null, status: "DRAFT", metaTitle: "", metaDescription: "" },
  columns: [
    { key: "title", label: "Title", render: (r) => <span className="font-semibold text-navy">{String(r.title)}</span> },
    { key: "slug", label: "Slug", render: (r) => <code className="text-xs">/{String(r.slug)}</code> },
    statusColumn,
    { key: "updatedAt", label: "Updated", render: (r) => formatDate(r.updatedAt as string) },
  ],
  fields: [
    { name: "title", label: "Title", type: "text", half: true },
    { name: "slug", label: "URL slug", type: "slug", slugSource: "title", half: true, hint: "Slugs used by the site: about, festivals, trekking, plan-your-trip, privacy-policy" },
    { name: "status", label: "Status", type: "status", half: true },
    { name: "heroImage", label: "Hero image", type: "image", imageFolder: "hero" },
    { name: "content", label: "Content", type: "longtext", hint: contentHint },
    ...seoFields,
  ],
};

const testimonials: ResourceConfig = {
  title: "Testimonials",
  singular: "Testimonial",
  description: "Only publish genuine guest reviews, with the guest's permission.",
  endpoint: "/testimonials",
  defaults: { customerName: "", country: "", content: "", rating: 5, image: null, isFeatured: false, isPublished: false },
  columns: [
    { key: "customerName", label: "Guest", render: (r) => <span className="font-semibold text-navy">{String(r.customerName)}</span> },
    { key: "country", label: "Country" },
    { key: "rating", label: "Rating", render: (r) => `${r.rating}★` },
    { key: "isPublished", label: "Published", render: (r) => <Badge value={String(r.isPublished)} label={r.isPublished ? "Yes" : "No"} /> },
  ],
  fields: [
    { name: "customerName", label: "Guest name", type: "text", half: true },
    { name: "country", label: "Country", type: "text", half: true },
    { name: "content", label: "Review", type: "textarea" },
    { name: "rating", label: "Rating (1–5)", type: "number", half: true },
    { name: "image", label: "Photo (optional)", type: "image", imageFolder: "general" },
    { name: "isFeatured", label: "Featured on home page", type: "checkbox", half: true },
    { name: "isPublished", label: "Published", type: "checkbox", half: true },
  ],
};

const faqs: ResourceConfig = {
  title: "FAQs",
  singular: "FAQ",
  description: "Shown on Plan Your Trip, with FAQ structured data for search engines.",
  endpoint: "/faqs",
  defaults: { question: "", answer: "", category: "", sortOrder: 0, isPublished: true },
  columns: [
    { key: "question", label: "Question", render: (r) => <span className="font-semibold text-navy">{String(r.question)}</span> },
    { key: "category", label: "Category" },
    { key: "sortOrder", label: "Order" },
    { key: "isPublished", label: "Published", render: (r) => <Badge value={String(r.isPublished)} label={r.isPublished ? "Yes" : "No"} /> },
  ],
  fields: [
    { name: "question", label: "Question", type: "text" },
    { name: "answer", label: "Answer", type: "textarea" },
    { name: "category", label: "Category", type: "text", half: true },
    { name: "sortOrder", label: "Sort order", type: "number", half: true },
    { name: "isPublished", label: "Published", type: "checkbox" },
  ],
};

export const DestinationsManager = () => <ResourceManager config={destinations} />;
export const ExperiencesManager = () => <ResourceManager config={experiences} />;
export const CategoriesManager = () => <ResourceManager config={categories} />;
export const PagesManager = () => <ResourceManager config={pages} />;
export const TestimonialsManager = () => <ResourceManager config={testimonials} />;
export const FaqsManager = () => <ResourceManager config={faqs} />;
