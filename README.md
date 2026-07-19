# AquaFlow Platform — White-Label Water Treatment Engineering Website

An enterprise-grade, fully brand-neutral website + CMS for water treatment engineering companies.
Every word, color, logo, image and video is editable from the admin dashboard — rebrand the entire
site for any company without touching code.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:3000
```

**Admin dashboard:** `http://localhost:3000/admin` — demo credentials `admin` / `admin123`
(change via `.env`, see `.env.example`).

## What's Inside

### Public site
| Route | Description |
| --- | --- |
| `/` | Cinematic homepage: hero video placeholder (animated particles + ripples until an MP4 is set), animated stats, featured services/projects, CTA |
| `/about` | Mission, vision, values, interactive timeline, animated counters |
| `/services` + `/services/[slug]` | 24 services in 6 categories, each with overview, applications, advantages, FAQ, lead form, related services, downloads |
| `/technologies` | Educational hub — 13 technology explainers |
| `/technologies/ro-demonstration` | **Interactive scroll-driven RO plant walkthrough** — 14 animated stages, live TDS meter, animated pipelines, specs/applications/maintenance per component |
| `/products` + `/products/[slug]` | Searchable, filterable catalog with spec tables, galleries, related products, quote forms |
| `/projects` + `/projects/[slug]` | Masonry portfolio with category filters; project pages with galleries, equipment, technologies, client logo placeholder |
| `/references` | Searchable/filterable references with grid + timeline views, certificates, map placeholder |
| `/blog` + `/blog/[slug]` | Technical knowledge base |
| `/faq`, `/contact`, `/quote`, `/privacy`, `/terms` | Support pages; quote page hosts 5 lead-form variants |

### Admin dashboard (`/admin`)
- **Dashboard** — today's/monthly leads, conversion, 14-day chart, leads by source, top converting pages, recent activity
- **Lead Manager** — all form submissions (contact, quote, maintenance, consultation, distributor, partnership, datasheet, newsletter) with search, filters, status pipeline, notes, salesperson assignment, CSV export
- **Branding** — company name, logo, brand colors (live CSS variables), hero video URL, contact details, social links, SEO
- **Content (CMS)** — validated JSON editors for all 11 content sections (home, about, services, projects, references, products, technologies, blog, faq, legal, settings)
- **Media Library** — drag-and-drop upload (images/MP4/PDF), copy-URL, delete

## Architecture

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion**
- **Content layer:** all site content lives in `content/*.json`, read through `lib/content.ts`.
  The admin writes back through authenticated REST endpoints (`/api/content/[section]`).
  Swapping to Prisma/PostgreSQL only requires reimplementing the four functions in `lib/content.ts`.
- **Leads:** stored in `data/leads.json` via the same module (`/api/leads`).
- **Auth:** HMAC-signed HttpOnly session cookie (`lib/auth.ts`), credentials via env vars.
  Designed to be swapped for NextAuth without touching the admin UI.
- **SEO:** per-page metadata, Open Graph, dynamic `sitemap.xml`, `robots.txt` (admin/api disallowed).

## Rebranding Checklist (no code)
1. Admin → Branding: company name, logo text/image, 5 brand colors, contact, social, SEO
2. Admin → Media: upload logo + hero MP4, copy URLs into Branding
3. Admin → Content → `home`: hero headline, stats, featured items
4. Admin → Content: adjust services/projects/references to the new company's track record

## Production Notes
- Set `ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_SECRET`, `SITE_URL` in the environment
- The JSON/file store requires a persistent filesystem (VPS/container). For serverless hosting,
  swap `lib/content.ts` to a database — the rest of the app is agnostic.
# wad-
