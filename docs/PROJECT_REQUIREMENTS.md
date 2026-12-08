# Project Requirements — SD Travels Bhutan (v1.1)

## Overview
Public travel website + private CMS for SD Travels Bhutan. Goals: professional presence, showcase tours/destinations/experiences, generate enquiries, premium responsive experience, admin-managed content, strong SEO, ready for Google Reviews.

**Out of scope:** customer accounts or login, online payment, automated booking, public prices, availability calendars. **Blog** is reserved for a later phase.

## Users
- **Visitors** — browse, read, view testimonials, enquire via form / WhatsApp / email. No login.
- **Administrators** — log in to the CMS to manage all content, enquiries and settings.

## Public pages (initial release)
| Page | Route | Status |
|---|---|---|
| Home | `/` | ✅ |
| About Us | `/about` | ✅ (CMS page `about`) |
| Bhutan Journeys | `/tours` (+ `?category=`) | ✅ |
| Tour Details | `/tours/[slug]` | ✅ |
| Destinations | `/destinations` | ✅ |
| Destination Details | `/destinations/[slug]` | ✅ |
| Experiences | `/experiences` (+ `/experiences/[slug]`) | ✅ |
| Festivals | `/festivals` | ✅ (CMS page + `festival-tours` category) |
| Trekking | `/trekking` | ✅ (CMS page + `trekking` category) |
| Plan Your Trip | `/plan-your-trip` | ✅ (CMS page + FAQs) |
| Contact Us | `/contact` | ✅ |
| Enquiry | `/enquiry?tour=` | ✅ |
| Privacy Policy | `/privacy-policy` | ✅ |
| Blog / Blog Details | `/blog` | Reserved placeholder (noindex) |

## Tours
Title, slug, short/full description, duration (days/nights), featured image, gallery, highlights, day-by-day itinerary, inclusions, exclusions, destinations, experiences, SEO title/description, status (draft/published/archived), featured flag, sort order. **No pricing. Available on request.**

## Enquiries
Channels: floating + inline WhatsApp (pre-filled, tour-specific), clickable email, enquiry form.
Form fields: full name*, email*, phone, nationality, selected tour, arrival, departure, adults*, children, budget, message*.
Workflow: submit → server validation → saved in MySQL → team email → visitor confirmation (reference number) → managed in CMS.
Statuses: NEW, CONTACTED, IN_DISCUSSION, CONFIRMED, COMPLETED, CANCELLED (with history and internal notes).

## CMS
Dashboard (totals, new, last 30 days, pipeline, recent, published content); management of tours, categories, destinations, experiences, galleries, pages, testimonials, FAQs, media, settings; enquiry list/detail/status/notes/history.

## Google Reviews (future)
Place ID configuration, rating, review count, reviews with attribution, link to listing. Code is ready (`services/google-reviews.service.ts`, `GET /api/v1/google-reviews`) and stays disabled until a profile row is enabled and `GOOGLE_MAPS_API_KEY` is set.

## Non-functional
- **Security:** bcrypt, HTTP-only signed session cookie, server-side checks on every admin API, same-origin check, Zod validation, rate limiting (enquiries, login), signed image uploads, secrets server-side, HTTPS, security headers, regular backups.
- **SEO:** unique titles/descriptions, canonical URLs, Open Graph, alt text, clean URLs, `sitemap.xml`, `robots.txt`, JSON-LD (TravelAgency, TouristTrip, BreadcrumbList, FAQPage).
- **Performance:** cached server rendering with instant invalidation on edits, optimised images, self-hosted fonts.
- **Accessibility:** WCAG 2.2 AA target.

## Stack
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide · Route Handlers · MySQL · Prisma 7 · Zod 4 · Cloudinary · Nodemailer (SMTP) · GitHub · Hostinger.

## Decisions log
| Decision | Choice | Why |
|---|---|---|
| Auth | Custom JWT cookie (jose + bcrypt) | Single admin role, no customer auth; avoids a heavy auth framework |
| Email | SMTP via Nodemailer | Works with Hostinger mailboxes; Resend can replace `sendMail()` later |
| Festivals & Trekking | Category + CMS page | No extra tables; editors control both copy and tour lists |
| Images | Cloudinary, host allow-list | CDN + transformations; prevents arbitrary external images |
| Caching | `"use cache"` + tags, invalidated by admin writes | Fast pages, edits visible immediately |
