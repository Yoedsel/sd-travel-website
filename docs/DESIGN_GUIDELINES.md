# Design Guidelines — "Boutique Bhutan Luxury"

Premium, modern, distinctly Bhutanese, image-led, minimal and editorial.

## Colour tokens (`app/globals.css → @theme`)

| Token | Hex | Tailwind | Use |
|---|---|---|---|
| Navy | `#111C45` | `bg-navy` `text-navy` | Headings, header, footer, dark bands |
| Navy Light | `#223470` | `navy-light` | Hover, focus rings |
| Orange | `#F1592A` | `orange` | Primary CTA, eyebrows, accents (sparingly) |
| Orange Dark | `#C2441B` | `orange-dark` | CTA hover, error text |
| Ivory | `#FAF6EE` | `ivory` | Page background |
| White | `#FFFFFF` | `white` | Cards, alternating sections |
| Ink | `#16203A` | `ink` | Body text |
| Muted | `#4A5675` | `muted` | Secondary text |
| Line | `#E4DCCB` | `line` | Borders, dividers |

Rule of thumb: ~70% ivory/white, ~25% navy, ≤5% orange. One orange CTA per view.

## Typography
- **Fraunces** (`font-display`) — all headings, large numbers, logo. Weight 400–500, slight negative tracking.
- **Figtree** (`font-sans`) — body, UI, buttons, forms.
- Self-hosted via `@fontsource-variable/*` (no external font requests, good for performance and privacy).
- Scale: H1 48–72px, H2 36–44px, H3 20–24px, body 16–17px, eyebrow 12px uppercase tracked `0.22em`.

## Layout
- Container: `container-page` (max 1280px, 20–32px gutters).
- Section rhythm: `py-24 sm:py-32`; alternate ivory and white sections separated by `border-line`.
- Cards: `rounded-[var(--radius-card)]` (20px), 1px `line` border, no heavy shadows. `--shadow-soft` only on floating elements (enquiry panel, WhatsApp button).
- Buttons: fully rounded pills (`ButtonLink`, `Button` in `components/ui/Button.tsx`).

## Imagery
- Real photography of Bhutan, landscape 3:2 or 4:3, ≥2000px wide, WebP/JPG, under 1 MB after Cloudinary compression.
- Every image needs meaningful alt text (enforced in the CMS gallery).
- Avoid stock clichés; prefer people, textures, architecture and light.
- Until photos exist, `CoverImage` shows the navy "dzong" textile pattern so layouts stay intact.

## Motion
- `Reveal` (Framer Motion): 24px fade-up, 0.7s, ease `[0.22, 1, 0.36, 1]`, once per element.
- Image hover: slow 700ms scale to 1.05.
- All motion respects `prefers-reduced-motion`.

## Accessibility (WCAG 2.2 AA)
- Text contrast ≥ 4.5:1 (ink/muted on ivory pass; never put orange text on navy below 18px).
- Visible focus ring (`outline-orange`) on every interactive element.
- Skip-to-content link, semantic landmarks, labelled form fields, `aria-invalid` + error messages.
- Hit targets ≥ 40px on mobile.

## Voice
Warm, calm, knowledgeable. Use Dzongkha greetings lightly ("Kuzuzangpo", "Kadrinchey"). Never mention prices; invite people to enquire for a tailored quotation.
