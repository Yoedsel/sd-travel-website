# Database Design

MySQL 8 (or MariaDB 10.6+), `utf8mb4_unicode_ci`. Source of truth: `prisma/schema.prisma`.

## Conventions
- Tables and columns are `snake_case`; Prisma models are `PascalCase` with `camelCase` fields (`@map`).
- Primary keys: UUID v4 in `CHAR(36)`. Join tables use composite keys.
- `created_at` / `updated_at` on every editable table (`DATETIME(3)`).
- Content status enum: `DRAFT`, `PUBLISHED`, `ARCHIVED`. Only `PUBLISHED` is returned publicly.
- **No price columns anywhere** (quotation-based business).
- Lists that are only ever read whole (highlights, inclusions, exclusions) are `JSON` arrays of strings.

## Relationships

```
admin_users ─┬─< enquiry_notes >──────────┐
             └─< enquiry_status_history >─┤
                                          │
tour_categories ─< tours ─┬─< tour_itinerary_days
                          ├─< tour_destinations >─ destinations
                          ├─< tour_experiences >── experiences
                          └─< enquiries ─┬─< enquiry_notes
                                         └─< enquiry_status_history

galleries (entity_type, entity_id) → tours | destinations | experiences | pages
pages · testimonials · faqs · site_settings · google_business_profiles  (standalone)
```

## Delete behaviour
| When deleted | Effect |
|---|---|
| Tour category | `tours.category_id` → NULL |
| Tour | its itinerary, tour_destinations, tour_experiences and gallery rows are removed; `enquiries.tour_id` → NULL (enquiry kept) |
| Destination / Experience | join rows removed; tours remain |
| Enquiry | notes and history removed |
| Admin user | prefer `is_active = 0`; on delete, notes/history keep `admin_user_id = NULL` |

## Tables (key fields)

**admin_users** — id, name, email (unique), password_hash (bcrypt), is_active, last_login_at, timestamps.

**tours** — id, category_id, title, slug (unique), short_description, description (LONGTEXT), duration_days, duration_nights, highlights / inclusions / exclusions (JSON), featured_image, **is_featured**, **sort_order**, status, meta_title, meta_description, **published_at**, timestamps. Indexes: (status, is_featured), category_id.

**tour_categories** — id, name, slug (unique), description, image, sort_order, timestamps. Reserved slugs: `festival-tours`, `trekking`.

**destinations** — id, name, slug, short_description, description, location, featured_image, highlights (JSON), sort_order, status, SEO, timestamps.

**tour_itinerary_days** — id, tour_id, day_number (unique per tour), title, description, accommodation, meals.

**experiences** — id, name, slug, short_description, description, featured_image, sort_order, status, SEO, timestamps.

**galleries** — id, title, image_url, alt_text (required), entity_type (`TOUR|DESTINATION|EXPERIENCE|PAGE|GENERAL`), entity_id, sort_order, created_at. Index: (entity_type, entity_id, sort_order).

**pages** — id, title, slug, content, **hero_image**, status, SEO, timestamps.

**testimonials** — id, customer_name, country, content, rating (1–5), image, is_featured, is_published, timestamps.

**faqs** — id, question, answer, **category**, sort_order, is_published, timestamps.

**site_settings** — id, setting_key (unique), setting_value, **is_public**, updated_at. Only `is_public = 1` rows reach the browser.

**enquiries** — id, reference_number (unique, e.g. `SDT-261208-7K3Q`), full_name, email, phone, nationality, tour_id, arrival_date, departure_date (DATE), adults, children, budget, message, status, source (`WEBSITE_FORM|WHATSAPP|EMAIL|PHONE|OTHER`), **ip_address** (abuse investigation), timestamps. Indexes: (status, created_at), email, tour_id.

**enquiry_notes** — id, enquiry_id, admin_user_id, note, created_at.

**enquiry_status_history** — id, enquiry_id, old_status (NULL on creation), new_status, admin_user_id (NULL = website), created_at.

**google_business_profiles** — id, business_name, place_id (unique), review_url, is_enabled, timestamps. Review text is fetched live from Google, never stored.

Fields in **bold** are additions to the original blueprint, made for features the requirements imply (featured tours on the home page, ordering, publish date, page hero images, FAQ grouping, private settings, spam investigation).

## Future: blog
Add in a dedicated migration when the blog phase starts:
```prisma
model BlogCategory {
  id    String     @id @default(uuid()) @db.Char(36)
  name  String     @db.VarChar(120)
  slug  String     @unique @db.VarChar(160)
  posts BlogPost[]

  @@map("blog_categories")
}

model BlogPost {
  id              String        @id @default(uuid()) @db.Char(36)
  categoryId      String?       @map("category_id") @db.Char(36)
  title           String        @db.VarChar(200)
  slug            String        @unique @db.VarChar(220)
  excerpt         String        @db.Text
  content         String        @db.LongText
  coverImage      String?       @map("cover_image") @db.VarChar(500)
  status          ContentStatus @default(DRAFT)
  metaTitle       String?       @map("meta_title") @db.VarChar(200)
  metaDescription String?       @map("meta_description") @db.Text
  publishedAt     DateTime?     @map("published_at")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  category BlogCategory? @relation(fields: [categoryId], references: [id], onDelete: SetNull)

  @@index([status, publishedAt])
  @@map("blog_posts")
}
```
Galleries already support new entity types by adding a value to `GalleryEntityType`.

## Migrations
- Only **Dev 1** runs `prisma migrate dev --name <change>`; migration folders are committed.
- Never edit an applied migration; add a new one.
- Production applies migrations with `prisma migrate deploy` (part of `npm run build:production`).
