# RAGA Travel Website

Static v1 foundation for a premium travel business website built with React, Vite,
TypeScript, Tailwind CSS, and React Router.

## Installation

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run build
npm run lint
```

## Tunnel / Custom Host Dev Access

Vite blocks unknown hostnames by default. To allow a tunnel or custom dev hostname,
copy `.env.example` to `.env` and fill in the `VITE_ALLOWED_HOSTS` value:

```bash
cp .env.example .env
# then edit .env:
VITE_ALLOWED_HOSTS=raga.vectanix.com
```

Multiple hosts are comma-separated:

```
VITE_ALLOWED_HOSTS=raga.vectanix.com,preview.vectanix.com
```

Then run `npm run dev` as normal. `.env` is gitignored — do not commit real hostnames.

## Media (videos)

Videos are **never committed to git** (every version stays in the repo forever). Instead:

| Folder          | In git? | What                                                        |
| --------------- | ------- | ----------------------------------------------------------- |
| `media-src/`    | no      | Raw phone files (`.MOV`, `.HEIC`) — keep a backup elsewhere  |
| `public/media/` | no      | Web-ready videos + poster images, mirrored on the media host |

Adding a video (needs `ffmpeg`):

```bash
scripts/media.sh video media-src/IMG_1234.MOV dubai-desert-safari   # gallery clip
scripts/media.sh hero  media-src/IMG_1234.MOV hero-dubai-skyline    # homepage background loop
```

This writes `public/media/videos/<name>.mp4` + `<name>.jpg` (compressed ~5–10x, GPS/location
metadata stripped). Then reference it in code — for the gallery, add an entry in
`src/data/gallery.ts` with `...video('<name>')`; elsewhere use `mediaUrl('videos/<name>.mp4')`.
`npm run dev` serves `public/media/` locally, so you can preview straight away.

Publishing — videos live in the `raga` bucket of our self-hosted S3 storage (RustFS):

```bash
scripts/media.sh upload     # sends new/changed files to https://storage.vectanix.com/raga
```

…or drag files into the web UI at https://storage.vectanix.com (bucket `raga`, keep the
`videos/` folder). Production builds read from there via `.env.production`; `npm run dev`
uses your local `public/media/`. Upload **before** deploying code that references a new video.
Upload credentials live in `~/.config/vps-storage/admin.env` (never in the repo).

Replacing a video? Use a new `<name>` rather than overwriting, so browsers/CDN don't serve the cached old one.

Photos are small and stay in git under `src/assets/images/` (convert `.HEIC` to a ~1600px JPEG first).

## Folder Structure

```text
src/
  assets/
    images/
  components/
    common/
      Button.tsx
      Container.tsx
      FloatingWhatsAppButton.tsx
      SectionHeading.tsx
      Seo.tsx
    layout/
      AppLayout.tsx
      Footer.tsx
      Navbar.tsx
    packages/
      InclusionsSection.tsx
      ItinerarySection.tsx
      PackageCard.tsx
      PackageFilters.tsx
      PricingCtaSection.tsx
    sections/
      ContactCtaSection.tsx
      FaqSection.tsx
      FeaturedPackages.tsx
      HeroSection.tsx
      HomeExperienceSections.tsx
      TestimonialsSection.tsx
  constants/
    site.ts
  data/
    faqs.ts
    homeContent.ts
    navigation.ts
    packages.ts
    seo.ts
    testimonials.ts
  hooks/
    useReveal.ts
  pages/
    AboutPage.tsx
    ContactPage.tsx
    HomePage.tsx
    NotFoundPage.tsx
    PackageDetailPage.tsx
    PackagesPage.tsx
  routes/
    router.tsx
  styles/
    index.css
  types/
    package.ts
    shared.ts
  utils/
    packageUtils.ts
```

## Routes

```text
/                  Home
/packages          Package listing
/packages/:slug    Package detail
/about             About
/contact           Contact
/404               Not found
*                  Not found
```

## Data Model

Static TypeScript data lives in `src/data`. Package records already support:

- `id`
- `slug`
- `title`
- `location`
- `duration`
- `price`
- `shortDescription`
- `longDescription`
- `images`
- `highlights`
- `itinerary`
- `inclusions`
- `exclusions`
- `availableDates`
- `category`
- `featured`

## Visual Direction

The starter direction is premium, modern, adventurous, and trust-building:

- Editorial image-led hero and package cards
- Warm linen background, deep green surfaces, restrained gold/rust accents
- Serif display typography paired with clean sans text
- Small reusable components for headings, layout, buttons, cards, and CTAs
- Mobile-first responsive grids

## Extension Notes

- Replace `src/data/*.ts` with API or CMS calls behind the same TypeScript types.
- Wire `PackageFilters` to URL search params when dynamic filtering is introduced.
- Connect the contact form to a backend, CRM, email provider, or serverless endpoint.
- Move remote image URLs into local assets or CMS-managed media when brand imagery is final.
- Add route-level metadata with a SEO helper once final copy and Open Graph images are ready.
- Add tests around package lookup and route rendering before data becomes dynamic.
