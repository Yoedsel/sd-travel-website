# SD Travels Bhutan — Website & CMS

Public travel website and private content-management system for **SD Travels Bhutan**.
Enquiry-based (no prices, no bookings, no customer accounts).

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Prisma 7 + MySQL · Zod · Framer Motion · Cloudinary · Nodemailer · Hostinger

## Quick start

```bash
npm install
cp .env.example .env.local && cp .env.example .env    # then fill in DATABASE_URL, AUTH_SECRET, SEED_ADMIN_*
npx prisma migrate dev --name init                    # first time only (Dev 1); others: npx prisma migrate dev
npm run db:seed
npm run dev
```

- Website → http://localhost:3000
- CMS → http://localhost:3000/admin

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (needs a reachable database) |
| `npm run build:production` | Generate client + apply migrations + build (used on Hostinger) |
| `npm run start` | Run the production build |
| `npm run lint` / `npm run typecheck` | Quality gates — must pass before merging |
| `npm run db:migrate` | Create/apply migrations in development (Dev 1 only creates) |
| `npm run db:deploy` | Apply committed migrations (production) |
| `npm run db:seed` | Idempotent starter content + first admin |
| `npm run db:studio` | Browse the database |

## Project structure

```
app/
  (public)/            Public website (home, tours, destinations, experiences, festivals, trekking, plan-your-trip, contact, enquiry, about, blog placeholder)
  (admin)/admin/       CMS: login + (panel)/ dashboard, tours, destinations, experiences, categories, enquiries, pages, testimonials, faqs, media, settings
  api/v1/              REST API — public endpoints + admin/* (authenticated)
  sitemap.ts robots.ts not-found.tsx error.tsx loading.tsx
components/
  ui/                  Button, CoverImage, Prose, Reveal, SectionHeading, Skeleton
  layout/              Navbar, Footer, WhatsAppButton
  home/ tours/ destinations/ experiences/ enquiry/ shared/
  admin/               CMS shell, ResourceManager, TourForm, Enquiry screens, fields
lib/
  prisma.ts auth.ts session.ts api-response.ts cache.ts rate-limit.ts seo.ts utils.ts constants.ts cloudinary.ts admin-api.ts
  validations/         Zod schemas shared by client forms and the API
  email/               SMTP mailer + enquiry emails
services/              Business logic and all Prisma queries (public = cached, admin = invalidates)
types/                 Shared TypeScript types
prisma/                schema.prisma, migrations/, seed.ts
proxy.ts               Guards /admin pages (Next.js 16's renamed middleware)
docs/                  Requirements, database, API, development, design and deployment guides
```

## Documentation

1. [Development guide (step by step)](docs/DEVELOPMENT_GUIDE.md) ← start here
2. [Project requirements](docs/PROJECT_REQUIREMENTS.md)
3. [Database design](docs/DATABASE_DESIGN.md)
4. [API documentation](docs/API_DOCUMENTATION.md)
5. [Design guidelines](docs/DESIGN_GUIDELINES.md)
6. [Deployment guide (Hostinger)](docs/DEPLOYMENT_GUIDE.md)

## Team

| | Responsibilities |
|---|---|
| Developer 1 | Foundation, database & migrations, public website, public APIs, enquiries, SEO, Google Reviews, deployment |
| Developer 2 | CMS: dashboard, navigation, tour/destination/experience management, enquiries, settings, admin API integration |
| Shared | Authentication, API contract changes, testing, integration, code review, deployment |

Branches: `main` (production) ← `develop` ← `feature/*`. Pull requests only; `.env*` never committed.
