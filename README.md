# RAGA International website

The marketing site for RAGA International, a travel agency in Rajkot: trips, a real-trip
gallery, Google reviews, and a pre-filled WhatsApp brief as the way to enquire. Live at
https://ragainternational.com.

React 19 · Vite 7 · TypeScript · Tailwind CSS 3.4 · React Router 7 (`createBrowserRouter`) ·
lucide-react. No backend: content is static TypeScript in `src/data/`, videos come from our
S3 storage, and every enquiry ends in WhatsApp.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run build      # writes public/sitemap.xml, type-checks, builds to dist/
```

Dev-only: `/__ui` shows the shared primitives (buttons, chips, tickets, stats, FAQ list).

### Tunnel / custom host in dev

Vite blocks unknown hostnames. Copy `.env.example` to `.env` and set
`VITE_ALLOWED_HOSTS=raga.vectanix.com` (comma-separate several). `.env` is gitignored.

## Routes

```text
/                  Home: hero + trip brief, proof bar, featured trips, route map, how it works,
                   trust story, reviews rail, real-trips strip, final CTA
/packages          All trips: search + category/style chips, state kept in the URL (?q=&category=&style=)
/packages/:slug    Trip detail: price rail with comfort-level control (?variant=), inclusions
                   comparison, day-by-day timeline, gallery, phone booking bar
/gallery           Real trip photos and clips, filterable, opens the lightbox
/reviews           Google reviews, filterable by destination, deep links /reviews#<id>
/about             Founder story, how we work, photo mosaic
/faq               FAQ accordion (+ FAQPage JSON-LD)
/contact           Travel brief form → WhatsApp
/404, *            "Route not found"
```

Pages other than Home are lazy-loaded. Route errors render `RouteError` inside the layout.

## Folder structure

```text
src/
  assets/images/        photos (in git), logos (WebP used; PNGs kept as sources)
  components/
    common/             Button, Container, Seo, FloatingWhatsAppButton
    forms/              Field, TextArea, Select, Stepper, SegmentedRadio, Toast, formStyles
    gallery/            Lightbox (<dialog>), useLightbox
    layout/             AppLayout, Navbar, Footer, RouteFocus, RouteProgress
    motion/             Reveal
    packages/           PackageCard, PriceRail, VariantControl, InclusionsCompare,
                        ItineraryTimeline, BookingBar
    reviews/            ReviewCard (+ Stars), ReviewSummary
    sections/           home and shared page sections
    ui/                 Section, Heading, Chip, Ticket, Stat, FaqList, filterChip
  constants/site.ts     name, domain, contact details, Google links, googleRating (owner fills in)
  data/                 packages, gallery, testimonials, faqs, founder, navigation, seo, homeContent
  hooks/                useHeaderState, useFabVisibility, useCountUp, useSmartVideo
  pages/                one file per route
  routes/router.tsx
  styles/index.css      tokens (:root), component classes, motion
  types/                package and shared types
  utils/                whatsapp (message builders), format (formatINR), img (Unsplash/srcset),
                        media (mediaUrl), months, packageUtils, stats
scripts/
  media.sh              video, hero, hero-mobile, photo, upload
  sitemap.mjs           sitemap.xml from routes + package slugs (runs in npm run build)
```

## Content rules

- **Never invent facts.** No made-up testimonials, ratings, stats, milestones or prices.
  Numbers shown on the site are computed from `src/data` (`utils/stats.ts`) or come from
  facts already stated (`founder.ts`: since 2012, 10,000+ guests).
- The reviews summary shows the real Google rating only when `siteConfig.googleRating` is set;
  otherwise it shows "N reviews · all 5★" for the reviews on the site. It never averages them.
- Reviewer quotes are kept exactly as written on Google.
- `TODO(owner)` comments mark places waiting on the owner (search for them).
- UK/Indian spelling in site copy (travellers, customise). Sentence case on buttons and labels.

## Design system

**Direction: "Boarding Pass".** Linen and ivory surfaces, pine/forest as the brand dark, gold
and amber accents, ticket-shaped cards with a perforation (`.ticket`, `<TicketPerf />`).

- **Tokens** live in `:root` in `src/styles/index.css` and are exposed through
  `tailwind.config.ts`: text `fg-1..3`, `fg-gold`, `fg-rust`, `fg-inv-1..3`; lines `line`,
  `line-strong`, `line-inv`; fluid type `display-xl/l/m/s`, `body-l`, `eyebrow`, `chip`;
  `rounded-card` / `rounded-control`; `shadow-raised` / `shadow-floating`; z-index
  `sticky 40 · fab 45 · header 50 · overlay 90 · dialog 100`.
- **Dark sections** use `.surface-dark` (or `<Section tone="dark">`), which also switches the
  focus ring to amber. At most one dark section per page.
- **Fonts:** Cormorant Garamond (display) + Manrope (text), loaded in `index.html`.
  Use `lining-nums tabular-nums` on display numbers.
- **Buttons:** always `<Button>` (`primary`, `accent`, `secondary`, `onDark`, `ghost`;
  `sm`/`md`/`lg`). CTA wording: "Plan on WhatsApp", "Get price on WhatsApp", "View trip",
  "See all trips". External links get an `externalLabel` for screen readers.
- **Accessibility floor:** text ≥ 4.5:1; focus ring ≥ 3:1 (pine on light, amber on dark,
  via `var(--focus)`); one `<h1>` per route; 44 px touch targets; modals and sheets are
  native `<dialog>` with focus restored on close.

### Motion rules

- Easing: `--ease-out` `cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out`
  `cubic-bezier(0.77,0,0.175,1)`, `--ease-drawer` `cubic-bezier(0.32,0.72,0,1)`.
  Never `ease-in`, never `scale(0)`.
- UI motion ≤ 300 ms. Longer only for the documented marketing reveals (hero, route map,
  card → trip image morph).
- Nothing animates on keyboard-initiated actions (a 120 ms fade at most).
- Hover effects only on devices that hover (`future.hoverOnlyWhenSupported`).
- Every animation has a gentler reduced-motion version (usually a short fade), never just
  "off" if the motion carries state.
- Scroll reveals use `<Reveal>`; page changes and the trip image morph use View Transitions
  (`<Link viewTransition>`), the lightbox morph uses `media-active`.

## Media

Videos are **never committed** (every version would stay in git forever).

| Folder          | In git? | What                                                          |
| --------------- | ------- | ------------------------------------------------------------- |
| `media-src/`    | no      | Raw phone files (`.MOV`, `.HEIC`). Keep a backup elsewhere     |
| `public/media/` | no      | Web-ready videos and posters, mirrored on the media host       |
| `src/assets/`   | yes     | Photos, logos and their responsive WebP copies                 |

`scripts/media.sh` (needs `ffmpeg`):

```bash
scripts/media.sh video media-src/IMG_1234.MOV dubai-desert-safari        # gallery clip, ≤720p + poster
scripts/media.sh hero  media-src/IMG_1234.MOV hero-dubai-skyline [start] # 1080p muted loop + poster
scripts/media.sh hero-mobile public/media/videos/hero-x.mp4 hero-x-720   # 720p phone copy (≤900 KB)
scripts/media.sh photo src/assets/images/gallery/new-photo.jpg           # <name>-{480..1600}.webp
scripts/media.sh upload                                                  # push public/media/ to storage
```

- Gallery clips: add `...video('<name>')` to `src/data/gallery.ts`; elsewhere use
  `mediaUrl('videos/<name>.mp4')`. `npm run dev` serves `public/media/` locally.
- Gallery photos: put the JPEG (~1600 px long side, `.HEIC` converted first) in
  `src/assets/images/gallery/`, run `media.sh photo` on it, then add `...photo('<name>')` with
  its `width`/`height` to `gallery.ts`. The WebP copies are picked up automatically.
- Videos live in the `raga` bucket at https://storage.vectanix.com. **Upload before deploying**
  code that references a new file. Upload credentials are in `~/.config/vps-storage/admin.env`.
- Replacing a video? Use a **new name**, so browsers and the CDN don't serve the cached old one.

## SEO

- Canonical domain: `siteConfig.siteUrl` (`https://ragainternational.com`); keep
  `index.html` and `scripts/sitemap.mjs` in sync if it changes.
- `public/robots.txt`; `sitemap.xml` is generated on every build (gitignored).
- `index.html` carries site-wide meta, the default share image (`public/og/default.jpg`,
  1200×630) and TravelAgency JSON-LD. `<Seo>` updates title/description/canonical/OG per route
  and can add route JSON-LD (`jsonLd` prop).
- The site is a client-rendered SPA with no prerendering, so link previews (WhatsApp,
  Facebook) show the `index.html` defaults on every route.

## Deploying

Deploys are manual: `npm run build`, then publish `dist/` with an SPA fallback to
`index.html`. Upload any new media first (see above).
