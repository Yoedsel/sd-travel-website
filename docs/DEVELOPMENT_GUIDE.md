# SD Travels Bhutan — Step-by-Step Development Guide

This guide takes the team from an empty machine to a live website. Follow the phases in order. Each step says **who** does it (Dev 1 = public site, database, APIs · Dev 2 = CMS/admin · Both), **what** to run, and **how to check** it worked.

> The codebase in this repository already implements Phases 2–6. Use this guide to set it up, understand it, and continue building on it consistently.

---

## Phase 0 — Prerequisites (Both)

| Tool | Version | Check |
|---|---|---|
| Node.js | 20.9+ (22 LTS recommended) | `node -v` |
| npm | 10+ | `npm -v` |
| MySQL | 8.0+ (or MariaDB 10.6+) | `mysql --version` |
| Git | any recent | `git --version` |
| VS Code extensions | ESLint, Prisma, Tailwind CSS IntelliSense | — |

**macOS:** `brew install node mysql && brew services start mysql`
**Windows:** install Node LTS and *MySQL Installer* (Server + Workbench), or use XAMPP's MariaDB.

✅ Check: `mysql -u root -p -e "SELECT VERSION();"` prints a version.

---

## Phase 1 — Planning (Both) ✅ done

The requirements, database design and API contract are in:
- `docs/PROJECT_REQUIREMENTS.md`
- `docs/DATABASE_DESIGN.md`
- `docs/API_DOCUMENTATION.md`

Rule: **any change to the database or an API response shape is agreed by both developers first** and recorded in these files in the same pull request.

---

## Phase 2 — Foundation

### 2.1 Create the GitHub repository (Dev 1)

```bash
cd sd-travel-website
git init -b main
git add .
git commit -m "chore: initial project foundation"
git remote add origin https://github.com/<org>/sd-travel-website.git
git push -u origin main

git checkout -b develop
git push -u origin develop
```

On GitHub → *Settings → Branches*, protect `main` and `develop`: require a pull request and 1 approval, block force-pushes.

### 2.2 Clone and install (Dev 2, and Dev 1 on any new machine)

```bash
git clone https://github.com/<org>/sd-travel-website.git
cd sd-travel-website
git checkout develop
npm install            # also runs `prisma generate`
```

### 2.3 Create the local database (Both)

```sql
-- in mysql -u root -p
CREATE DATABASE sd_travels CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sdtravels'@'localhost' IDENTIFIED BY 'choose-a-local-password';
GRANT ALL PRIVILEGES ON *.* TO 'sdtravels'@'localhost';  -- local only: Prisma needs a shadow DB for migrate dev
FLUSH PRIVILEGES;
```

### 2.4 Environment variables (Both)

```bash
cp .env.example .env.local   # read by Next.js
cp .env.example .env         # read by the Prisma CLI
```

Fill in at minimum `DATABASE_URL`, `AUTH_SECRET` and the `SEED_ADMIN_*` values. Generate the secret with:

```bash
openssl rand -base64 48
# or: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Both `.env` and `.env.local` are git-ignored. **Never commit them.** Share real secrets through a password manager, never chat.

### 2.5 Create the tables (Dev 1 only — owner of migrations)

```bash
npx prisma migrate dev --name init
```

This generates `prisma/migrations/<timestamp>_init/migration.sql` from `prisma/schema.prisma`, applies it, and regenerates the client. **Commit the migrations folder.**

Dev 2 then pulls and runs:

```bash
git pull
npx prisma migrate dev     # applies committed migrations, never creates new ones
```

### 2.6 Seed starter content (Both)

```bash
npm run db:seed
```

Creates the first admin, 4 categories, 5 destinations, 5 experiences, 4 sample tours with itineraries, CMS pages, FAQs and settings. It is safe to run again (upserts). Two placeholder testimonials are created **unpublished** — replace them with real reviews.

### 2.7 Run the app (Both)

```bash
npm run dev
```

- Website: http://localhost:3000
- CMS: http://localhost:3000/admin (log in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`)
- Database browser: `npm run db:studio`

✅ Check: home page shows 3 featured journeys; the CMS dashboard shows 4 published tours.

---

## Phase 3 — Backend: services, APIs, authentication

### 3.1 How a request flows

```
Browser ──► app/api/v1/<resource>/route.ts      (HTTP: parse, validate, auth, respond)
               │  Zod schema  ◄── lib/validations/*.schema.ts
               ▼
            services/<resource>.service.ts      (business logic + Prisma queries)
               ▼
            lib/prisma.ts ──► MySQL
```

Rules every endpoint follows:
1. **Validate** input with the Zod schema (`schema.parse(body)`; for PATCH use `parsePatch()`).
2. **Authenticate** admin endpoints with `await requireAdmin(request)` as the first line.
3. **Respond** only with `ok(data, { meta })` or by throwing — `withErrorHandling` converts errors to the standard JSON error shape.
4. **No Prisma in route files** — queries live in `services/`.
5. **Public reads are cached** (`"use cache"` + `cacheTag`); **admin writes call `invalidate(tag)`** so the site updates instantly.

### 3.2 Adding a new endpoint (example: `GET /api/v1/festivals`)

1. Add the query to a service with caching:
   ```ts
   export async function getFestivals() {
     "use cache";
     cacheTag(CACHE_TAGS.tours);
     cacheLife("hours");
     return prisma.tour.findMany({ where: { status: "PUBLISHED", category: { slug: "festival-tours" } } });
   }
   ```
2. Create `app/api/v1/festivals/route.ts`:
   ```ts
   export const GET = withErrorHandling(async () => ok(await getFestivals()));
   ```
3. Document it in `docs/API_DOCUMENTATION.md`.

### 3.3 Authentication design (agreed by Both)

- Admin passwords: **bcrypt** (12 rounds).
- Session: **signed JWT (HS256, `jose`) in an HTTP-only, `SameSite=Lax`, `Secure` (production) cookie**, 8-hour lifetime.
- `proxy.ts` redirects unauthenticated visitors away from `/admin/*` pages (fast, optimistic check).
- Every admin API calls `requireAdmin()`, which verifies the token **and** checks the admin is still active in the database (deactivating an admin revokes access immediately).
- Mutating requests must come from the same origin (CSRF defence), and login is rate-limited (10 attempts / 15 min / IP).

**Create another admin** (until a "users" screen is added):

```bash
node -e "require('bcryptjs').hash(process.argv[1],12).then(console.log)" 'TheirStrongPassword'
```
```sql
INSERT INTO admin_users (id, name, email, password_hash, is_active, created_at, updated_at)
VALUES (UUID(), 'Name', 'name@sdtravels.bt', '<hash from above>', 1, NOW(3), NOW(3));
```

✅ Check: `curl http://localhost:3000/api/v1/tours` returns `{"success":true,"data":[...],"meta":{...}}` and `curl http://localhost:3000/api/v1/admin/dashboard` returns 401.

---

## Phase 4 — Public website (Dev 1)

Pages live in `app/(public)/`. Each page:
- fetches data from **cached service functions** (never from its own API over HTTP),
- exports `metadata` or `generateMetadata` via `buildMetadata()` (title, description, canonical, Open Graph),
- uses shared components from `components/`.

Key decisions already implemented:

| Requirement | Implementation |
|---|---|
| No prices anywhere | Tour schema has no price fields; tour pages show a "Tailored quotation" panel instead |
| Availability on request | No calendars; "Enquire about this journey" links to `/enquiry?tour=<slug>` |
| WhatsApp | Floating button (`components/layout/WhatsAppButton.tsx`) + inline buttons with tour-specific pre-filled messages |
| Festivals / Trekking | CMS page content (slug `festivals` / `trekking`) + tours in categories `festival-tours` / `trekking` |
| Images not uploaded yet | `CoverImage` shows a branded pattern placeholder |
| Blog reserved | `/blog` placeholder (noindex), "Journal — coming soon" in the footer |

### Next.js 16 rules to remember (Cache Components is on)

- Data that can be shared between visitors → wrap in a `"use cache"` function.
- Anything request-specific (`searchParams`, `cookies()`) → put the component that reads it inside `<Suspense>`. See `app/(public)/tours/page.tsx`.
- Dynamic routes (`[slug]`) export `generateStaticParams()` returning at least one item.
- The build pre-renders pages, so **`npm run build` needs a reachable database**.
- `middleware.ts` is now called `proxy.ts`.
- If the build reports *"Uncached data was accessed outside of `<Suspense>`"*, run `npx next build --debug-prerender` to find the component.

✅ Check: Lighthouse (Chrome DevTools) on `/` and a tour page — aim for 90+ in Performance, Accessibility, Best Practices, SEO.

---

## Phase 5 — CMS (Dev 2)

CMS pages live in `app/(admin)/admin/` and use client components in `components/admin/`. They talk only to `/api/v1/admin/*` through `lib/admin-api.ts`.

| Screen | Component | Notes |
|---|---|---|
| Login | `LoginForm` | Redirects to `?next=` (admin paths only) |
| Dashboard | `Dashboard` | Totals, new enquiries, pipeline by status, recent enquiries |
| Tours | `ToursTable`, `TourForm` | Itinerary editor, destinations/experiences, highlights, inclusions, SEO, gallery |
| Destinations, Experiences, Categories, Pages, Testimonials, FAQs | `resources.tsx` → `ResourceManager` | One config object per screen |
| Enquiries | `EnquiriesTable`, `EnquiryView` | Status changes are logged in `enquiry_status_history`; internal notes |
| Settings | `SettingsForm` | Key/value; untick "Public" for values that must never reach the browser |
| Media | `MediaLibrary` | Direct, signed uploads to Cloudinary |

**Adding a field to a simple screen** (e.g. a `bestSeason` field on destinations):
1. Dev 1: add the column to `schema.prisma`, run `npx prisma migrate dev --name add_destination_best_season`, add it to `destinationCreateSchema`.
2. Dev 2: add `{ name: "bestSeason", label: "Best season", type: "text" }` to the `destinations` config in `components/admin/resources.tsx` and its default.
3. Dev 1: display it on the destination page.

### Cloudinary setup
1. Create a free account at cloudinary.com → copy *Cloud name*, *API key*, *API secret* into `.env.local`.
2. Restart `npm run dev`. The "Upload image" buttons now work.
3. Only `res.cloudinary.com` URLs and `/images/...` paths are accepted for images (see `ALLOWED_IMAGE_HOSTS` in `lib/validations/common.schema.ts` and `images.remotePatterns` in `next.config.ts` — change both together).

---

## Phase 6 — Integration

### 6.1 Email
Choose **SMTP** (e.g. the Hostinger mailbox, Google Workspace) — already implemented with Nodemailer:
```
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=no-reply@sdtravels.bt
SMTP_PASSWORD=...
SMTP_FROM="SD Travels Bhutan <no-reply@sdtravels.bt>"
BUSINESS_EMAIL=hello@sdtravels.bt
```
If `SMTP_HOST` is empty, emails are printed to the terminal (useful in development). Set up SPF, DKIM and DMARC DNS records for the sending domain so emails don't land in spam.

To switch to **Resend** later, replace the body of `sendMail()` in `lib/email/mailer.ts` — nothing else changes.

### 6.2 Test checklist (Both, before every release)

**Enquiries**
- [ ] Submit the form with empty fields → inline errors appear
- [ ] Departure before arrival → error on departure
- [ ] Valid submission → success screen with reference; row in `enquiries`; team + visitor emails
- [ ] 6th submission within 15 minutes from one IP → "Too many enquiries"
- [ ] Enquiry appears on the dashboard; status change creates a history row; notes save

**Content**
- [ ] Create a draft tour → not visible on the site; publish → visible immediately
- [ ] Change a slug → old URL 404s, new URL works
- [ ] Duplicate slug → "already exists" error
- [ ] Delete a tour that has enquiries → enquiries keep their data (tour becomes empty)

**Security**
- [ ] `/admin/dashboard` while logged out → redirected to login
- [ ] `/api/v1/admin/*` without a cookie → 401
- [ ] Deactivated admin (`is_active = 0`) → loses access on next request

**SEO**
- [ ] `/sitemap.xml` lists all published tours, destinations, experiences
- [ ] `/robots.txt` disallows `/admin` and `/api/`
- [ ] Each page has a unique `<title>`, meta description and canonical
- [ ] Tour pages validate in Google's Rich Results Test (TouristTrip, BreadcrumbList); Plan Your Trip shows FAQPage

### 6.3 Quality gates
```bash
npm run lint
npm run typecheck
npm run build
```
All three must pass before a pull request is merged.

---

## Phase 7 — Deployment (Both)

See `docs/DEPLOYMENT_GUIDE.md` for the full Hostinger procedure.

---

## Day-to-day Git workflow (Both)

```bash
git checkout develop && git pull
git checkout -b feature/admin-tour-gallery   # one branch per task
# …work…
git add -A
git commit -m "feat(admin): reorder tour gallery images"
git push -u origin feature/admin-tour-gallery
# open a PR into develop → the other developer reviews → squash & merge
```

**Commit message format:** `type(scope): summary` — types: `feat`, `fix`, `refactor`, `docs`, `chore`, `style`, `test`.

**Ownership to avoid conflicts**

| Area | Owner |
|---|---|
| `prisma/schema.prisma`, `prisma/migrations/` | Dev 1 only |
| `app/(public)/`, `components/{home,tours,destinations,experiences,enquiry,layout,shared}` | Dev 1 |
| `app/(admin)/`, `components/admin/`, `lib/admin-api.ts` | Dev 2 |
| `services/`, `lib/validations/`, `app/api/` | Dev 1 writes; Dev 2 requests changes via issue/PR |
| `lib/auth.ts`, `lib/session.ts`, `proxy.ts`, `docs/` | Shared — change only in an agreed PR |

**Releasing:** open a PR `develop → main`, run the test checklist on staging, merge, then deploy.
