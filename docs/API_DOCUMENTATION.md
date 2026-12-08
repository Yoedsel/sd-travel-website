# API Documentation — v1

Base path: `/api/v1` · JSON only · UTF-8

## Response format

```jsonc
// success
{ "success": true, "data": { … }, "meta": { "page": 1, "pageSize": 12, "total": 40, "totalPages": 4 } }
// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Some fields are invalid", "details": { "email": ["Please enter a valid email"] } } }
```

`meta` is present only on paginated lists. `details` (field → messages) is present only for validation errors.

| HTTP | code | When |
|---|---|---|
| 400 | `BAD_REQUEST` | Body is not valid JSON |
| 401 | `UNAUTHORIZED` / `INVALID_CREDENTIALS` | Not logged in / wrong login |
| 403 | `FORBIDDEN` | Cross-origin mutation |
| 404 | `NOT_FOUND` | Missing or unpublished record |
| 409 | `CONFLICT` / `CONSTRAINT` | Duplicate slug or email / linked data |
| 422 | `VALIDATION_ERROR` | Zod validation failed |
| 429 | `RATE_LIMITED` | Too many requests (`Retry-After` header) |
| 503 | `UPLOADS_DISABLED` | Cloudinary not configured |
| 500 | `INTERNAL_ERROR` | Unexpected error (details logged server-side only) |

Pagination query: `?page=1&pageSize=12` (max 100), search: `?q=`.

---

## Public endpoints (no auth, published content only, cached)

| Method | Endpoint | Query | Returns |
|---|---|---|---|
| GET | `/tours` | `category`, `destination`, `page`, `pageSize` | Tour cards (paginated) |
| GET | `/tours/[slug]` | — | Tour with itinerary, highlights, inclusions, exclusions, destinations, experiences, gallery |
| GET | `/destinations` | — | Destination cards |
| GET | `/destinations/[slug]` | — | Destination + gallery + tours visiting it |
| GET | `/categories` | — | Categories with published tour counts |
| GET | `/experiences` | — | Experience cards |
| GET | `/experiences/[slug]` | — | Experience + gallery + linked tours |
| GET | `/pages/[slug]` | — | CMS page (about, festivals, trekking, plan-your-trip, privacy-policy) |
| GET | `/testimonials` | `featured=true` | Published testimonials |
| GET | `/faqs` | — | Published FAQs |
| GET | `/settings` | — | `{ "contact.email": "…", … }` (only `is_public` keys) |
| GET | `/google-reviews` | — | `{ enabled: false }` until configured (future) |
| POST | `/enquiries` | — | `201 { referenceNumber }` |

### POST /enquiries

Rate limit: 5 per 15 minutes per IP. Hidden honeypot field `website` must be empty.

```json
{
  "fullName": "Jane Traveller",
  "email": "jane@example.com",
  "phone": "+1 555 0100",
  "nationality": "Canada",
  "tourSlug": "druk-path-trek",
  "arrivalDate": "2027-04-10",
  "departureDate": "2027-04-19",
  "adults": 2,
  "children": 0,
  "budget": "Premium (4★)",
  "message": "We would love to do the Druk Path trek in April."
}
```

Required: `fullName` (2–160), `email`, `message` (10–5000), `adults` (≥1). Dates are `YYYY-MM-DD`; departure ≥ arrival. Workflow: validate → save (status `NEW`, history row) → email team + visitor → `201`.

---

## Admin endpoints (`/admin/*`)

Auth: HTTP-only cookie `sdt_admin_session` set by login. All mutating requests must send an `Origin` header matching the site (browsers do this automatically).

### Authentication
| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | `/admin/auth/login` | `{ email, password }` | Sets cookie. 10 attempts / 15 min / IP |
| POST | `/admin/auth/logout` | — | Clears cookie |
| GET | `/admin/auth/me` | — | `{ id, name, email }` |

### Content
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/admin/dashboard` | Totals, enquiries by status, recent enquiries |
| GET | `/admin/lookups` | Option lists: categories, destinations, experiences, tours |
| GET / POST | `/admin/tours` | `?q&status&category&page&pageSize` |
| GET / PATCH / DELETE | `/admin/tours/[id]` | PATCH accepts any subset of fields |
| GET / POST | `/admin/destinations` | paginated |
| GET / PATCH / DELETE | `/admin/destinations/[id]` | |
| GET / POST | `/admin/experiences` | paginated |
| GET / PATCH / DELETE | `/admin/experiences/[id]` | |
| GET / POST | `/admin/categories` | |
| PATCH / DELETE | `/admin/categories/[id]` | Deleting un-assigns its tours |
| GET / POST | `/admin/pages` | |
| PATCH / DELETE | `/admin/pages/[id]` | |
| GET / POST | `/admin/testimonials` | |
| PATCH / DELETE | `/admin/testimonials/[id]` | |
| GET / POST | `/admin/faqs` | |
| PATCH / DELETE | `/admin/faqs/[id]` | |
| GET / PATCH | `/admin/settings` | PATCH `{ settings: [{ key, value, isPublic? }] }` (upsert) |
| GET / PUT | `/admin/galleries?entityType=TOUR&entityId=…` | PUT `{ items: [{ imageUrl, altText, title? }] }` replaces the ordered list |
| POST | `/admin/uploads/sign` | `{ folder }` → signed Cloudinary upload params |

#### Tour body (POST / PATCH)
```json
{
  "title": "Essence of Western Bhutan",
  "slug": "essence-of-western-bhutan",
  "categoryId": "uuid | null",
  "shortDescription": "…",
  "description": "…",
  "durationDays": 7,
  "durationNights": 6,
  "highlights": ["…"],
  "inclusions": ["…"],
  "exclusions": ["…"],
  "featuredImage": "https://res.cloudinary.com/… | null",
  "isFeatured": true,
  "sortOrder": 0,
  "status": "DRAFT | PUBLISHED | ARCHIVED",
  "metaTitle": "…", "metaDescription": "…",
  "destinationIds": ["uuid"],
  "experienceIds": ["uuid"],
  "itinerary": [{ "dayNumber": 1, "title": "…", "description": "…", "accommodation": "Paro", "meals": "B, L, D" }]
}
```
Sending `destinationIds`, `experienceIds` or `itinerary` replaces the whole list. No pricing fields exist.

### Enquiries
| Method | Endpoint | Body / Query |
|---|---|---|
| GET | `/admin/enquiries` | `?status=NEW&q=&page=&pageSize=` |
| GET | `/admin/enquiries/[id]` | includes notes and status history |
| PATCH | `/admin/enquiries/[id]` | `{ status }` — logged in `enquiry_status_history` with the admin |
| POST | `/admin/enquiries/[id]/notes` | `{ note }` |

Statuses: `NEW → CONTACTED → IN_DISCUSSION → CONFIRMED → COMPLETED`, or `CANCELLED`.

---

## Caching contract
Public reads are cached with tags (`lib/constants.ts → CACHE_TAGS`). Every admin write calls `invalidate()` for the affected tags, so published changes appear on the next request. Blog APIs will be added under `/blog` when that phase starts.
