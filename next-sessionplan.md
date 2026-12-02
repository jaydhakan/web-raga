# RAGA International — Frontend Revamp: Next-Session Plan

> Full audit of the site plus an ordered plan to give it a completely new look. Each plan below can be
> picked up on its own by any agent: *"use frontend-master, execute plan NNN from next-sessionplan.md"*.

| | |
| --- | --- |
| **Audited at** | commit `accfc33` (main, clean) · 2026-12-01 |
| **How** | Every source file read; `npm run build` ✅ and `npm run lint` ✅; dev server driven by headless Chromium at **375 / 768 / 820 / 1024 / 1180 / 1440 px** with screenshots of all 9 routes, the mobile menu and the lightbox; DOM measurements (h1, overflow, focus, target sizes); WCAG contrast computed for every text/background pair in use; `frontend-master/scripts/scan.py` (54 candidates, each confirmed or rejected below) |
| **Not verified** | Real iOS Safari / Android hardware, real-network video weight on 4G, screen-reader pass (VoiceOver/TalkBack). These are listed in each plan's verification. |
| **Findings** | **65** · P0: 0 · P1: 16 · P2: 37 · P3: 12 |
| **Plans** | **26**, in 6 phases |

Tags used on findings: **[live]** = seen in the running app (screenshot or DOM measurement) · **[code]** = confirmed by reading the code · **[calc]** = computed (contrast, byte sizes).

---

## Contents

0. [TL;DR](#0-tldr)
1. [Recon: what this site is](#1-recon)
2. [The new look: creative direction](#2-the-new-look--creative-direction)
3. [Design tokens (the new system)](#3-design-tokens--the-new-system)
4. [Button system & CTA vocabulary](#4-button-system--cta-vocabulary)
5. [Animation catalogue (every motion, gated)](#5-animation-catalogue)
6. [Pixel-by-pixel review, surface by surface](#6-pixel-by-pixel-review)
7. [Findings table (F-01 … F-65)](#7-findings-table)
8. [Plans 001 – 026](#8-plans)
9. [Rejected on purpose](#9-rejected-on-purpose)
10. [Keep: what's already right](#10-keep)
11. [Open questions for the owner](#11-open-questions)
12. [Execution tracker](#12-execution-tracker)
13. [Appendix: verification harness](#13-appendix--verification-harness)

---

## 0. TL;DR

The site has a good base: a clear brand palette taken from the logo, real traveller photos and videos, real Google reviews, and a WhatsApp-first enquiry flow that suits the audience. What holds it back is **sameness and repetition**. Every section is an eyebrow, a serif slogan, a grey paragraph and a grid of identical rounded cards with shadows. The same six packages appear twice in a row on the home page, the same stats appear four times, and there are eight different button labels for really two actions. As a result it reads as a well-made template rather than *RAGA*.

**Top themes**

1. **Broken or misleading in ways customers can see (P1).** The navbar breaks between 768 and ~1000 px: the logo is pushed off-screen and the CTA wraps onto three lines. Internal developer notes are shown to customers ("No backend submission has been added yet", "…can be connected through a CMS later"). The contact form silently drops the email address. "Check Availability" on the package card just opens the detail page. The detail page labels whichever variant you pick "Popular this season".
2. **Template feel.** 43 uppercase tracked eyebrows, 13 different letter-spacing values, 19 different text opacities, a shadow on ~40 elements, four identical icon cards, and the same image and package content repeated on one page.
3. **Accessibility failures.** Small grey text is as low as **2.2–3.6:1** contrast. The gold focus ring is **2.47:1**, below the 3:1 minimum. Four pages have no `<h1>`. The lightbox doesn't move focus into itself (confirmed in the DOM). Hover lifts aren't gated for touch.
4. **Motion is either on-mount-and-unseen or missing.** `.reveal-section` runs a 680 ms keyframe when the page mounts, so sections below the fold finish animating before anyone sees them. The FAQ, variant switch, filters, lightbox and mobile menu all snap with no transition. A WhatsApp button pulses forever.
5. **Weight.** About 3.2 MB of video is fetched with `preload="auto"` on the home page, mobile included. Each logo PNG is about 180 KB. The gallery is 2.2 MB of unresized JPEGs. Package images are requested at 1800 px wide for 375 px cards.

**The new look (§2): "Boarding Pass".** It is an editorial travel magazine combined with the language of a boarding pass, built from assets RAGA already owns: the branded boarding-pass card in the trust video, the real group photos, and the WhatsApp brief. The signature pieces are a cinematic video hero with a masked headline reveal and a working "boarding-pass" quick-enquiry widget, ticket-style package cards with a perforated price stub, a hand-drawn **route map** that draws itself from Rajkot to six destinations as you scroll, a shared-element morph from card to detail page, a sliding variant selector with a price crossfade, a sticky mobile booking bar, and a lightbox that zooms out of the thumbnail and can be swiped away. Everything runs on CSS, the View Transitions API and a little WAAPI, with **no new runtime dependencies**.

**Run these first:** **001** (navbar), **002** (contact form plus leaked dev copy), **003** (honest labels and data). Then **006** (tokens) unlocks everything else.

---

## 1. Recon

### Stack
React 19 · Vite 7 · TypeScript 5.8 · Tailwind CSS **3.4** · React Router **7** (`createBrowserRouter`, lazy routes) · lucide-react icons · Google Fonts (Cormorant Garamond 500/600/700 + Manrope 400–700, loaded via CSS `@import`). There are no motion libraries, no state library and no backend. All content lives in `src/data/*.ts`. Videos are hosted on RustFS S3 (`VITE_MEDIA_BASE_URL`); photos are bundled from `src/assets/images`.

### Product and personality
- **Who:** families, friends' groups, honeymooners and corporate groups, mainly from Gujarat (the office is in Rajkot), comparing international holidays: Dubai, Thailand, Singapore/Malaysia, Singapore cruise and Bali. They are price-sensitive but want reassurance. Most visits come **on a phone, from Instagram or WhatsApp links**.
- **Conversion:** a WhatsApp message with a pre-filled brief. There are no bookings or payments on-site.
- **Surface types** (frontend-master taxonomy): Home, Gallery and About are **persuade / experience** surfaces, so a delight budget exists. Packages and Package Detail are **read / compare** surfaces, so motion should only serve comparison. Contact is **operate** (a form), so it should be quiet, fast and forgiving.

### Frequency map (drives how much motion is allowed)
| Interaction | Frequency per visitor | Motion budget |
| --- | --- | --- |
| Scrolling the home page, first visit | once | delight allowed (hero reveal, route-map draw) |
| Opening a package, switching variants | a few times per session | feedback and spatial-continuity motion, ≤300 ms |
| Filter chips on /packages | several times per session | near-instant (≤200 ms), FLIP only |
| Nav links, WhatsApp CTA | several times per session | press feedback only |
| Lightbox next/prev | tens of times in a gallery visit | ≤220 ms, no flourish |
| Keyboard actions (Esc, arrows, Tab) | any | **no animation** |

### Surface inventory (all inspected)
| Route | File | Inspected |
| --- | --- | --- |
| `/` | `src/pages/HomePage.tsx` (10 sections) | live 375/820/1440 + code |
| `/packages` | `src/pages/PackagesPage.tsx` | live + code |
| `/packages/:slug` | `src/pages/PackageDetailPage.tsx` (tested `/packages/dubai`) | live + code |
| `/gallery` | `src/pages/GalleryPage.tsx` + lightbox | live + code |
| `/reviews` | `src/pages/ReviewsPage.tsx` | live + code |
| `/about` | `src/pages/AboutPage.tsx` | live + code |
| `/faq` | `src/pages/FaqPage.tsx` | live + code |
| `/contact` | `src/pages/ContactPage.tsx` | live + code |
| `*` / `/404` | `src/pages/NotFoundPage.tsx` | live + code |
| Shared | Navbar, Footer, FloatingWhatsAppButton, Button, Container, SectionHeading, Seo, PackageCard | live + code |
| Dead code | `PricingCtaSection`, `InclusionsSection`, `PackageFilters`, `useReveal` (all unused) | code |

### Measured facts
- Page heights at 1440 px: Home **10,685 px**, Detail 7,316 px. At 375 px: Home **21,749 px** (about 27 phone screens), Detail 12,931 px, Packages 9,761 px.
- `<h1>` missing on: `/gallery`, `/reviews`, `/about`, `/faq` **[live]**.
- Hero `h1`: 96 px at 1440, 60 px at 375. At 375 the primary CTA starts at y≈830 px, **below an 812 px viewport** **[live]**.
- Lightbox open → `document.activeElement` is still the gallery thumbnail button **[live]**.
- Desktop nav pill is 629 px wide. At 768 px the CTA wraps onto three lines and the logo is pushed out **[live]**.

---

## 2. The new look — creative direction

### 2.1 Concept: "Boarding Pass"

> *RAGA plans the trip **before** you book. The site should feel like holding the ticket already.*

Every motif comes from something RAGA really has. Nothing is generic travel decoration.

| Motif | Source in RAGA's world | Where it appears |
| --- | --- | --- |
| **Ticket stub with perforation** | The branded green boarding-pass card held up in `trust-boarding-pass.mp4` | Package cards, the hero quick-enquiry widget, the detail-page price card, the sticky mobile booking bar |
| **Route lines** (dashed arcs from Rajkot) | RAGA flies groups out of Gujarat | Home route map, card hover detail, 404 page ("route not found") |
| **Ticket data fields** (small caps label over value: FROM · NIGHTS · FARE) | Boarding-pass typography | Prices, durations and variant facts everywhere, in Manrope with tabular numerals |
| **Real faces** | 8 photos and 6 videos of real RAGA groups | Hero, trust, gallery strip and About. These replace stock wherever RAGA has its own footage |
| **WhatsApp as the "check-in desk"** | The actual conversion path | One consistent CTA verb and icon across the whole site |

**Mood words:** warm, assured, editorial, unhurried, *Indian-family generous* rather than Instagram-influencer minimal.

**Not this:** a glassmorphism overlay on every card, aurora gradients, floating blobs, a destination marquee, a 3D globe, a custom cursor, scroll-jacking. (The design-data search suggested an "Aurora UI" sky-blue and orange palette. It is rejected in §9 because it's off-brand and generic.)

### 2.2 Palette: same brand, committed roles
Keep the logo-derived hues, but give each one **one job** (the full tokens are in §3).

| Role | Colour | Rule |
| --- | --- | --- |
| Page | Linen `#f8f1e7` | Default background. Drop the three decorative radial gradients on `body` |
| Surface | Ivory `#fffaf0` | Cards and panels. **Flat with a 1 px border at rest**; shadow only when floating |
| Brand dark | Pine `#14382f` / Forest `#0f2a24` | Hero overlay tint, **one** dark storytelling section per page, primary buttons |
| Ink | `#111714` | Text, footer |
| Accent | Gold `#c89a4c` / Amber `#e5c27a` | **Decorative or on-dark only** (2.47:1 on ivory, so never body text on light). Accent buttons on dark, rating stars, route lines |
| Gold-ink | **new** `#7d5a1c` | Gold-family *text* on light surfaces (6.0:1 on ivory) |
| Rust | `#98583a` | Eyebrows/labels on light (5.3:1). Use sparingly |
| Sand | `#e8d6bc` | Retire it as a section background. Keep it only for chips |

### 2.3 Typography: keep the pair, fix the system
- **Display:** Cormorant Garamond 500/600, plus **italic 500 used once per page** for the single emphasised word in the hero headline (an editorial convention, so it's earned rather than a gimmick).
- **Text and UI:** Manrope 400/500/600/700. **Stop using `font-extrabold`**: 800 isn't loaded and `font-synthesis: none` renders it as 700 (23 usages). Buttons go to **600**.
- **Fluid scale** with `clamp()` (§3.3). Headings get `letter-spacing: -0.01 to -0.02em` and data gets `font-variant-numeric: tabular-nums`.
- **Eyebrows:** at most **one per section, and only when it carries information** (a step number, a category, a count). Today there are 43. Target: under 10 site-wide.
- **Letter-spacing:** collapse 13 arbitrary values into **2 tokens** (`eyebrow 0.16em`, `chip 0.06em`).
- **Prices:** `₹42,999` (rupee sign, Indian grouping, tabular). Never mix "INR 48,999" with "From INR 48,999 per person" on one screen.

### 2.4 Layout and rhythm
- **Container:** keep `max-w-7xl`. Add a wider `max-w-[88rem]` "bleed" for the route map and gallery strip.
- **Section rhythm:** `linen → ivory → pine (one per page) → linen → ink footer`. Never two dark blocks in a row (today the home page has CustomTrips pine, then ContactCta pine-in-sand, then the ink footer).
- **Vertical spacing:** one token, `py-[clamp(4.5rem,3rem+5vw,8rem)]`.
- **Grids:** break the "row of identical cards" habit with bento layouts (one large item plus smaller ones), horizontal snap rails on mobile, and asymmetric two-column editorial splits.
- **Corners:** cards 20 px (`rounded-card`), inputs 12 px, buttons fully rounded, ticket notches 12 px radius.

### 2.5 New home-page narrative (10 sections → 9, no repeats)

| # | New section | Replaces / merges | Purpose |
| --- | --- | --- | --- |
| 1 | **Hero**: full-bleed video, masked headline, one-line promise, 2 CTAs, **boarding-pass quick-enquiry** (destination · month · travellers → WhatsApp) | HeroSection (3 chips, 3 stat tiles, note line all removed) | Hook plus an immediate path to conversion |
| 2 | **Proof bar**: ★ rating from Google · 10,000+ guests · since 2012 · 24/7 on-trip support, in a single row | Hero stats, trust-badge strip, TrustSection stats | One canonical place for numbers |
| 3 | **Featured trips**: ticket cards in a bento (1 large + 4) | FeaturedPackages | Browse |
| 4 | **Route map "Where we fly you"**: an SVG that draws from Rajkot to 6 destinations, with pins linking to packages | PopularDestinations (a duplicate of #3) | The signature wow moment, with real information |
| 5 | **How a RAGA trip comes together**: 3 numbered steps (Send a brief on WhatsApp → Compare 4 comfort levels → Travel with on-trip support) | WhyChoose (4 identical icon cards) | Explains the model and why WhatsApp |
| 6 | **The trust story** (the one pine section): boarding-pass video, founder quote, stats with count-up | TrustSection + FounderSection teaser | Human trust |
| 7 | **Google reviews rail**: snap carousel, rating summary, "Read all" | TestimonialsSection | Social proof |
| 8 | **Real trips strip**: a horizontal rail of photos and videos opening the lightbox | SocialProofSection (blank "Featured" pills removed) | Proof of real travellers |
| 9 | **Final CTA + FAQ preview**: a split with 3 FAQs on the left and a groups/custom CTA on the right | CustomTripsCta + FaqSection preview + ContactCta | One closing ask |

Expected result: home height at 375 px drops from 21,749 px to about **11–13k px**.

### 2.6 Signature moments (the "wow", each one earned)
1. **Hero headline mask reveal**: lines rise out of a clipped baseline on first load (A-05).
2. **Boarding-pass quick-enquiry**: a ticket-shaped widget in the hero that actually builds the WhatsApp brief (plan 010).
3. **Route map draws itself** as it scrolls into view; pins pop when the line arrives (A-12).
4. **Card → detail morph**: the package image flies into the detail hero (A-14, View Transitions).
5. **Variant selector**: a sliding pill, a price crossfade with a 2 px blur, and the inclusions list re-staggers (A-18 to A-20).
6. **Sticky booking bar** on mobile detail pages that slides up from the bottom like a boarding pass being handed over (A-21).
7. **Itinerary timeline** whose progress line fills as you read (A-22).
8. **Lightbox** that zooms out of the thumbnail, swipes between items and swipes down to close (A-24).

---

## 3. Design tokens — the new system

All tokens live in **`src/styles/index.css` (`:root`)** and are mapped into **`tailwind.config.ts`**. Existing `raga-*` colour names stay so the diff remains reviewable. New semantic aliases are added next to them.

### 3.1 Colour
```css
:root {
  /* brand (unchanged hues) */
  --raga-ink: #111714;  --raga-pine: #14382f;  --raga-forest: #0f2a24;
  --raga-linen: #f8f1e7; --raga-ivory: #fffaf0; --raga-pearl: #fffdf8;
  --raga-gold: #c89a4c; --raga-amber: #e5c27a; --raga-rust: #98583a; --raga-sand: #e8d6bc;

  /* semantic: text on light (contrast measured on ivory / linen) */
  --fg-1: #111714;          /* headings, body        ~18:1 */
  --fg-2: #3d433f;          /* secondary body        9.7 / 9.0 */
  --fg-3: #545a55;          /* captions, meta, small 6.8 / 6.3 (FLOOR for any text) */
  --fg-gold: #7d5a1c;       /* gold-family text      6.0 / 5.6 */
  --fg-rust: #98583a;       /* eyebrows              5.3 / 4.9 */

  /* semantic: text on dark (pine / ink) */
  --fg-inv-1: #fffaf0;      /* 12.3:1 on pine */
  --fg-inv-2: #c9d3cc;      /* 8.4 on pine / 11.8 on ink */
  --fg-inv-3: #a9b8af;      /* 6.2 on pine / 8.8 on ink */

  /* lines */
  --line: rgb(17 23 20 / 0.10);   --line-strong: rgb(17 23 20 / 0.18);
  --line-inv: rgb(255 250 240 / 0.14);

  /* focus: must be ≥3:1 against the adjacent colour */
  --focus: #14382f;               /* on light: 12:1 */
}
.surface-dark { --focus: #e5c27a; }  /* on pine/ink: amber 10.7:1 on ink */
```
Tailwind `colors`: add `fg: { 1: 'var(--fg-1)', 2: 'var(--fg-2)', 3: 'var(--fg-3)', gold: 'var(--fg-gold)', rust: 'var(--fg-rust)' }` and `'fg-inv': { 1, 2, 3 }`, `line: { DEFAULT, strong, inv }`.

**Replacement map** for the 19 `text-raga-ink/NN` values (and `/35–/42` placeholders):

| Current | → New | Why |
| --- | --- | --- |
| `/82 /76 /74 /72 /70` | `text-fg-2` | All of these are "secondary body" |
| `/68 /66 /64 /62 /60` | `text-fg-2` (paragraphs) or `text-fg-3` (meta) | |
| `/56 /55 /52 /50 /48 /45 /42` | `text-fg-3` | **These fail today (2.7–3.6:1)** |
| `placeholder:/35 /38` | `placeholder:text-fg-3/80` → use **`#6a6f69`** (4.9:1) | Placeholder ≥4.5:1 |
| `text-raga-ivory/60–/84`, `text-raga-linen/60–/72`, `text-white/68–/82` | `text-fg-inv-2` / `text-fg-inv-3` | |

After the replacement, **delete `fullOpacityScale`** (`tailwind.config.ts:6-8`, `:14`) and keep Tailwind's default opacity steps. Borders use `border-line` / `border-line-strong`.

### 3.2 Easing, duration, z-index
```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* enter / exit */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* on-screen movement, morphs */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* sheets, sticky bar, mobile menu */
  --dur-press: 120ms; --dur-fast: 160ms; --dur-base: 220ms; --dur-slow: 320ms;
  --dur-reveal: 560ms;  /* marketing scroll reveals only */
  --dur-hero: 760ms;    /* hero headline only */
  --z-sticky: 40; --z-header: 50; --z-fab: 45; --z-overlay: 90; --z-dialog: 100;
}
```
Tailwind `extend`: `transitionTimingFunction: { out: 'var(--ease-out)', 'in-out': 'var(--ease-in-out)', drawer: 'var(--ease-drawer)' }` (this deliberately overrides the weak built-in `ease-out`), `transitionDuration: { press: '120ms', fast: '160ms', base: '220ms', slow: '320ms' }`, `zIndex: { sticky: '40', fab: '45', header: '50', overlay: '90', dialog: '100' }`.

Also set **`future: { hoverOnlyWhenSupported: true }`** in `tailwind.config.ts`. This wraps every `hover:` / `group-hover:` in `@media (hover: hover) and (pointer: fine)` and fixes all 24 ungated hover findings in one line.

### 3.3 Type scale
```ts
fontSize: {
  'display-xl': ['clamp(3rem, 1.9rem + 4.6vw, 6.5rem)', { lineHeight: '0.95', letterSpacing: '-0.02em' }],  // hero h1
  'display-l':  ['clamp(2.5rem, 1.9rem + 2.6vw, 4.5rem)', { lineHeight: '1',    letterSpacing: '-0.015em' }], // page h1
  'display-m':  ['clamp(2rem, 1.7rem + 1.3vw, 3rem)',     { lineHeight: '1.05', letterSpacing: '-0.01em' }],  // section h2
  'display-s':  ['clamp(1.5rem, 1.35rem + 0.6vw, 1.875rem)', { lineHeight: '1.15' }],                         // card h3
  'body-l': ['1.125rem', { lineHeight: '1.75' }],
  'eyebrow': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.16em' }],
  'chip':    ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.06em' }],
}
```
Rules: one `h1` per page at `display-l` (hero at `display-xl`), section `h2` at `display-m`, card `h3` at `display-s`. Body text at 16 px minimum on mobile (today `text-sm` 14 px is used for most paragraphs). Meta at `text-sm` / `text-fg-3`.

### 3.4 Space, radius, depth
- `spacing: { section: 'clamp(4.5rem, 3rem + 5vw, 8rem)' }` → `.section-shell { padding-block: theme(spacing.section) }`.
- `borderRadius: { card: '1.25rem', control: '0.75rem' }` (keep `brand` and `premium` as aliases until migration finishes, then remove them).
- `boxShadow`: replace `soft/card/lifted/glow` with **two** values:
  - `raised: '0 1px 2px rgb(17 23 20 / 0.06), 0 12px 32px -16px rgb(17 23 20 / 0.18)'` for hover and selected cards
  - `floating: '0 24px 64px -24px rgb(17 23 20 / 0.40)'` for the sticky bar, mobile menu, lightbox controls and FAB
  - Cards at rest: **no shadow**, `border border-line`.

### 3.5 Fonts
Move fonts out of CSS `@import` (`src/styles/index.css:1`), which creates a render-blocking chain, into `index.html` `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap" />
```
(Cormorant 700 is dropped because it's unused once the h1s move to 600. Italic 500 is added for the hero accent word.)

---

## 4. Button system & CTA vocabulary

### 4.1 Problem
There are **8 labels for 2 actions** (open WhatsApp, or go to a page): "Check Package Prices", "Plan My Trip", "Get Best Price", "Check Availability", "Enquire on WhatsApp", "Request quote", "Prepare My Quote", "Compare Packages". On top of that, **~20 hand-rolled `<a className="inline-flex min-h-12 …">` buttons** duplicate `Button`'s styles with drift: some lack `focus-ring` (`ContactCtaSection.tsx:31`), weights vary (`font-bold` vs `font-extrabold`), and three different gold-button recipes exist. Every button lifts `-translate-y-0.5` on hover (ungated). None has press feedback. Title Case is used throughout.

### 4.2 Vocabulary (sentence case everywhere)

| Intent | Label | Icon | Variant |
| --- | --- | --- | --- |
| General WhatsApp enquiry | **Plan on WhatsApp** | `MessageCircle` leading | `primary` (light bg) / `accent` (dark bg) |
| Package or variant enquiry | **Get price on WhatsApp** | `MessageCircle` leading | `primary` / `accent` |
| Go to a package | **View trip** | `ArrowRight` trailing | `secondary` |
| Go to the listing | **See all trips** | `ArrowRight` trailing | `secondary` / `ghost` |
| Go to reviews / gallery | **Read all reviews** · **Open the gallery** | `ArrowRight` trailing | `ghost` |
| Contact form submit | **Send brief on WhatsApp** | `MessageCircle` | `primary`, `size="lg"`, full width on mobile |
| Clear filters | **Clear filters** | `X` | `ghost` |
| 404 | **Back to home** · **See all trips** | | `primary` + `secondary` |

The nav CTA becomes **Plan on WhatsApp**. "Get Best Price → /contact" is removed (a "best price" claim leading to a form is a bait-and-switch).

### 4.3 Anatomy and states

| Token | `sm` | `md` (default) | `lg` |
| --- | --- | --- | --- |
| Height | 40 px | 48 px | 56 px |
| Padding-x | 16 px | 24 px | 28 px |
| Font | 14 / 600 | 14 / 600 | 16 / 600 |
| Icon | 16 px | 18 px | 20 px |
| Gap | 8 px | 8 px | 10 px |

| State | Spec |
| --- | --- |
| Rest | Solid fill (primary, accent) or 1 px border (secondary, onDark). **No shadow** |
| Hover (pointer: fine only) | Background colour change, 150 ms `ease`. Trailing arrow `translateX(2px)`, 200 ms `--ease-out`. **No lift** |
| Active (press) | `scale(0.97)`, 120 ms `--ease-out`. Released with the same curve |
| Focus-visible | `outline: 2px solid var(--focus); outline-offset: 3px` (pine on light, amber on dark) |
| Disabled | `opacity: .5`, `pointer-events: none`, `aria-disabled` |
| Loading (form only) | Label kept, spinner replaces the leading icon, width locked |
| External | `target="_blank" rel="noopener noreferrer"` plus visually-hidden "(opens WhatsApp)" |

### 4.4 Target component (`src/components/common/Button.tsx`)
```tsx
import { Link } from 'react-router-dom';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'accent' | 'secondary' | 'onDark' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type Shared = {
  variant?: Variant;
  size?: Size;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};
type AsButton = Shared & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };
type AsLink = Shared & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & {
  href: string;
  /** Opens in a new tab with rel=noopener; use for wa.me / Google / Instagram */
  external?: boolean;
  /** Screen-reader suffix for external links, e.g. "(opens WhatsApp)" */
  externalLabel?: string;
};

const base =
  'group/btn inline-flex items-center justify-center whitespace-nowrap rounded-full font-semibold select-none ' +
  'transition-[background-color,border-color,color,transform] duration-fast ease-out ' +
  'active:scale-[0.97] active:duration-press ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--focus)] ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const sizes: Record<Size, string> = {
  sm: 'h-10 gap-2 px-4 text-sm',
  md: 'h-12 gap-2 px-6 text-sm',
  lg: 'h-14 gap-2.5 px-7 text-base',
};

const variants: Record<Variant, string> = {
  primary: 'bg-raga-pine text-raga-ivory hover:bg-raga-forest',
  accent: 'bg-raga-gold text-raga-ink hover:bg-raga-amber',
  secondary: 'border border-line-strong bg-transparent text-fg-1 hover:border-raga-pine/50 hover:bg-raga-ink/[0.03]',
  onDark: 'border border-line-inv bg-transparent text-fg-inv-1 hover:bg-white/10',
  ghost: 'h-auto px-0 text-raga-pine underline-offset-4 hover:underline',
};

export function Button(props: AsButton | AsLink) {
  const { variant = 'primary', size = 'md', leadingIcon, trailingIcon, fullWidth, className = '', children } = props;
  const classes = [base, variant === 'ghost' ? '' : sizes[size], variants[variant], fullWidth ? 'w-full' : '', className].join(' ');
  const content = (
    <>
      {leadingIcon ? <span aria-hidden="true" className="-ml-0.5 inline-flex">{leadingIcon}</span> : null}
      <span>{children}</span>
      {trailingIcon ? (
        <span aria-hidden="true" className="-mr-0.5 inline-flex transition-transform duration-base ease-out group-hover/btn:translate-x-0.5">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );

  if ('href' in props && typeof props.href === 'string') {
    const { href, external, externalLabel, variant: _v, size: _s, leadingIcon: _l, trailingIcon: _t, fullWidth: _f, className: _c, children: _ch, ...anchorRest } = props;
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      return (
        <a className={classes} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} {...anchorRest}>
          {content}
          {externalLabel ? <span className="sr-only"> {externalLabel}</span> : null}
        </a>
      );
    }
    return <Link className={classes} to={href} {...anchorRest}>{content}</Link>;
  }

  const { variant: _v, size: _s, leadingIcon: _l, trailingIcon: _t, fullWidth: _f, className: _c, children: _ch, ...buttonRest } = props as AsButton;
  return <button className={classes} type={buttonRest.type ?? 'button'} {...buttonRest}>{content}</button>;
}
```
(ESLint may flag the `_`-prefixed unused destructures. Either configure `argsIgnorePattern/varsIgnorePattern: '^_'` in `eslint.config.js` or pick the props explicitly.)

---

## 5. Animation catalogue

Every motion was put through the frontend-master gate: **frequency → purpose → speed → function**. Values are exact. "RM" means `prefers-reduced-motion: reduce`. Rejected ideas are listed so they aren't reintroduced later.

### 5.1 Existing motion: fix or delete

| ID | Where | Now | Decision | Target |
| --- | --- | --- | --- | --- |
| M-01 | `.reveal-section` (`index.css:88-90`, used in 12 places) | 680 ms keyframe **on mount**; below-fold sections finish before they are seen | **Replace** | `<Reveal>` component driven by IntersectionObserver (A-10) |
| M-02 | `useReveal.ts` | Unused; inline styles; 600 ms | **Rewrite into `<Reveal>`** | See plan 009 |
| M-03 | `.premium-card` hover (`index.css:76-81`) | 300 ms lift 6 px + box-shadow animation + `will-change` on every card | **Reduce** | Lift 4 px on hover-capable devices only; shadow via `::after` opacity; delete `will-change`/`translateZ`/`backface` |
| M-04 | `.image-zoom` (`index.css:92-94`) | `scale(1.05)` 700 ms Tailwind `ease-out` (weak curve) | **Keep, retune** | `scale(1.04)`, 600 ms `--ease-out`, hover-gated |
| M-05 | Buttons and anchors `hover:-translate-y-0.5` (≈20 places) | Ungated lift | **Delete** | Replace with colour change + `:active` scale(.97) |
| M-06 | Footer links `hover:translate-x-1` (`Footer.tsx:28`) | Ungated nudge | **Delete** | Underline on hover |
| M-07 | `animate-soft-pulse` on the FAB icon (`FloatingWhatsAppButton.tsx:14`) | Infinite 2.8 s opacity pulse | **Delete** | Constant motion next to reading content with no purpose after the first second |
| M-08 | Mobile menu `animate-section-rise` (`Navbar.tsx:54`) | 680 ms keyframe, no exit | **Replace** | A-04 |
| M-09 | FAQ `+` rotate (`FaqSection.tsx:26`) | Rotates; the panel snaps | **Keep the rotate, add a panel transition** | A-23 |
| M-10 | Global RM block (`index.css:102-110`) | Kills **all** transitions (0.01 ms), including state feedback | **Replace** | Per-component RM: drop transform, keep opacity/colour ≤200 ms |
| M-11 | `html { scroll-behavior: smooth }` (`index.css:16-19`) | Route changes smooth-scroll across the whole old page | **Remove globally** | Apply smooth scrolling only on in-page anchor clicks via `scrollIntoView({behavior:'smooth'})`, gated by RM |

### 5.2 New motion: accepted

| ID | Moment | Purpose | Trigger | Spec | RM fallback | Plan |
| --- | --- | --- | --- | --- | --- | --- |
| **A-01** | Header: transparent over the hero → solid ivory | State | Sentinel at the hero bottom leaves the viewport (IO) | `background-color, border-color, box-shadow` 200 ms `ease` | Same (colour only) | 001 |
| **A-02** | Header hides on scroll down and returns on scroll up (**<1024 px only**) | Reclaim space on phones | `scrollY` delta > 8 px (rAF-throttled) | `transform: translateY(-100%)` 240 ms `--ease-out`; show 200 ms | Always visible | 001 |
| **A-03** | Desktop nav active pill slides between links | Spatial continuity | Route change | Pill `transform: translateX(); width` via measured offsets, 260 ms `--ease-in-out` | Instant | 001 (P3 step) |
| **A-04** | Mobile menu sheet + hamburger↔X morph | Spatial (opens from the header) | Toggle tap | `<dialog>` slides down: `translateY(-12px)→0` + `opacity`, 240 ms `--ease-drawer`; exit 160 ms. Links stagger 35 ms (7 items, total ≤245 ms). Icon: two 2 px bars rotate ±45° and collapse, 200 ms `--ease-out` | Opacity 150 ms, no stagger | 001 |
| **A-05** | **Hero headline mask reveal** | Delight (first impression, once per load) | Mount | Each line in `overflow: clip` wrapper; inner `translateY(105%)→0`, 760 ms `--ease-out`, stagger 90 ms; eyebrow/sub/CTAs fade `translateY(12px)` 520 ms starting at 280 ms | Final state rendered | 010 |
| **A-06** | Hero poster → video crossfade | Prevents a jarring swap | Video `playing` event | Video `opacity 0→1` 600 ms `ease` over the poster `<img>` | Video never plays; poster stays | 010/023 |
| **A-07** | Hero content drifts up and fades as you scroll away | Explanation (depth) | Scroll-driven: `animation-timeline: view(); animation-range: exit 0% exit 60%` | `opacity 1→0; translateY(0→-40px)`; `@supports (animation-timeline: view())` only | None | 010 (P3 step) |
| **A-08** | Boarding-pass widget enter | Hierarchy | Mount, after the headline | `translateY(16px)` + opacity, 520 ms `--ease-out`, delay 420 ms | Final state | 010 |
| **A-10** | **Section reveal** (global `<Reveal>`) | Explanation and pacing on persuade surfaces | 15% in view (IO, `rootMargin: 0px 0px -10% 0px`), once | `opacity 0→1; translateY(24px→0)`, 560 ms `--ease-out`. Children `data-reveal-child` stagger 60 ms, **cap 6** | Opacity 200 ms, no transform | 009 |
| **A-11** | Stat count-up (10,000+ guests, 14+ years, review count) | Delight (rare) | 50% in view, once | rAF 1200 ms `easeOutCubic` (`1-(1-t)^3`); `tabular-nums`; real value in `aria-label` and as the initial SSR text | Final number | 011 |
| **A-12** | **Route map draws** Rajkot → 6 destinations | Explanation (where RAGA goes) | Scroll-driven where supported: `animation-timeline: view(); animation-range: entry 10% cover 55%` on `stroke-dashoffset: 1→0` (`pathLength="1"`); fallback IO-triggered 1600 ms `--ease-in-out`, paths staggered 120 ms | Paths fully drawn | 011 |
| **A-13** | Pins pop when the line arrives | Feedback/delight | End of each path's draw (fallback: delay = 120 ms × i + 1400 ms) | `scale(.9→1)` + opacity, 280 ms `--ease-out`; **not** from scale(0) | Visible | 011 |
| **A-14** | **Card image → detail hero morph** | Spatial continuity | `<Link viewTransition>` with `view-transition-name: trip-<slug>` on the card image and the detail hero image | `::view-transition-group(trip-*)` 380 ms `--ease-in-out`; root crossfade 180 ms | `@media (prefers-reduced-motion) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important } }` | 021 |
| **A-15** | Route change crossfade | Prevents a jarring change | All in-app `Link`/`NavLink` with `viewTransition` | `::view-transition-old(root)` fade-out 120 ms `ease`, `new(root)` fade-in 180 ms `ease` | None | 021 |
| **A-16** | **Filter results FLIP** | Spatial (cards reflow) | Filter or search change → `document.startViewTransition(() => flushSync(setState))` | Each card `view-transition-name: card-<id>`; group 300 ms `--ease-in-out`; entering `scale(.96)+opacity` 220 ms; exiting opacity 150 ms. **Search typing: no transition** (keyboard, high frequency) | None | 013 |
| **A-17** | Filter chip selected state | Feedback | Click | `background-color, color, border-color` 150 ms `ease` | Same | 013 |
| **A-18** | **Variant segmented control** sliding pill | Spatial | Click (pointer). **Keyboard arrows: no animation** (detect `:focus-visible` → `transition: none`) | Pill `transform: translateX(); width` 260 ms `--ease-in-out` | Instant | 014 |
| **A-19** | Price swap | Prevents a jarring change | Variant change | Key the price node; old `opacity→0, filter: blur(2px), translateY(-6px)` 140 ms; new from `translateY(6px)`, 180 ms `--ease-out`; `tabular-nums` | Opacity 120 ms | 014 |
| **A-20** | Inclusions/exclusions re-list | Explanation (what changed) | Variant change | `<li>` keyed by variant+text; enter `opacity + translateY(4px)`, 200 ms `--ease-out`, stagger 30 ms cap 6. **No height animation** | Opacity | 014 |
| **A-21** | **Sticky mobile booking bar** | Spatial/feedback | Hero CTA leaves the viewport (IO) on `<1024px`; hides when the final CTA section is visible | `translateY(100%)→0` 280 ms `--ease-drawer`; exit 200 ms; `padding-bottom: env(safe-area-inset-bottom)` | Opacity 150 ms | 014 |
| **A-22** | Itinerary progress line | Explanation (progress) | Scroll-driven `animation-timeline: view()` on a `scaleY(0→1)` line (`transform-origin: top`); day dots fill `background-color` as they cross 50% (IO) | Static full line | 014 |
| **A-23** | **FAQ accordion** | Prevents a jarring change | `<details>` toggle | Chrome 131+: `details::details-content { block-size: 0; transition: block-size 260ms var(--ease-out), content-visibility 260ms allow-discrete; } details[open]::details-content { block-size: auto; }` with `:root { interpolate-size: allow-keywords }`. Other browsers: instant (progressive). `+` rotates 45° in 200 ms `--ease-out` | Instant; no rotate | 018 |
| **A-24** | **Lightbox** open/close/swap/swipe | Spatial | Click a thumbnail; arrows/swipe; Esc | Open: `document.startViewTransition` with `view-transition-name: media-<id>` on the thumb, then the full image, 320 ms `--ease-in-out`; backdrop fade 200 ms. Next/prev: outgoing `translateX(∓24px)+opacity` 160 ms, incoming 220 ms `--ease-out` (direction-aware). **Keyboard arrows: crossfade only, 120 ms.** Touch: 1:1 drag with pointer capture, 10 px hysteresis; release velocity >0.11 px/ms or distance >25% → commit; vertical drag down >0.11 px/ms → close; rubber-band at ends `(over*dim*0.55)/(dim+0.55*|over|)` | Fades only, no drag-follow | 015 |
| **A-25** | Gallery first-load stagger | Pacing | Mount + `<Reveal>` | 50 ms per tile, cap 8 | None | 015 |
| **A-26** | Video tile hover preview (desktop) | Explanation (it's a video) | `pointerenter` + 250 ms intent delay | `play()` a muted clip; crossfade poster→video 200 ms; `pause()` + reset on leave | Disabled | 015 |
| **A-28** | **Button press** (global) | Feedback | `:active` | `scale(0.97)` 120 ms `--ease-out` | Keep (tiny and not vestibular), or drop the scale and keep the colour | 007 |
| **A-29** | FAB appear/disappear | State | Shows once the hero CTA leaves the viewport; hides when a sticky bar or footer CTA is visible | `scale(.92→1)` + opacity 220 ms `--ease-out`, origin bottom-right; exit 160 ms | Opacity | 020 |
| **A-30** | "Opening WhatsApp…" toast after the form submits | Feedback (the user is about to leave the site) | Submit | Toast from bottom `translateY(100%)→0` 240 ms `--ease-out`; auto-dismiss 4 s; exit to the bottom 180 ms | Opacity | 002 |
| **A-31** | Form success check draw | Delight (rare) | After submit | SVG check `stroke-dashoffset 1→0` 360 ms `--ease-out` | Static check | 002 |
| **A-32** | Testimonial rail prev/next | Feedback | Button click | `scrollBy({left, behavior: 'smooth'})` (gated by RM); `scroll-snap-type: x mandatory` | `behavior: 'auto'` | 016 |
| **A-33** | Ticket card hover (desktop) | Feedback/affordance | Hover-capable only | Card `translateY(-4px)` 220 ms `--ease-out`; `::after` shadow layer `opacity 0→1`; image `scale(1.04)` 600 ms `--ease-out`; route-dash in the stub draws `stroke-dashoffset` 400 ms | Colour only | 012 |
| **A-34** | 404 "route not found" plane on a dashed loop | Delight (rare page) | Mount | SVG plane along a path via `offset-path`, one 2.4 s `--ease-in-out` pass that stops (no loop) | Static | 020 |

### 5.3 Considered and rejected (don't add these)
| Idea | Gate failed | Reason |
| --- | --- | --- |
| Smooth-scroll library (Lenis/Locomotive) | Function | Hijacks native scroll, breaks find-in-page and anchors, hurts low-end Android |
| Parallax on every image | Purpose/Perf | Motion sickness, scroll jank, adds nothing to comprehension |
| Ken Burns zoom on the hero video | Purpose | The video already moves; double motion |
| Destination marquee/ticker under the hero | Purpose | Constant motion next to the headline; a common AI-template tell |
| Autoplaying testimonial carousel | Function | Moves text people are reading. Manual rail instead (A-32) |
| 3D globe (three.js / cobe) | Perf/Deps | 100 KB+ and a GPU cost for what the SVG route map says better |
| Custom cursor or cursor-follower | Purpose | Desktop-only gimmick, hurts usability |
| Page-load splash/preloader with logo | Speed | Delays content that's already ready |
| Card 3D tilt on hover | Purpose | Decorative, fights the stretched-link click target |
| Typewriter hero headline | Speed | Delays reading the most important sentence |
| Input shake on validation error | Purpose | Gimmicky. Inline message + colour instead |
| Animating the focus ring | Frequency | Keyboard-initiated |
| Price "odometer" roll | Function | Prices must be read instantly; a crossfade is enough (A-19) |
| Animated gradient or aurora backgrounds | Purpose/Brand | Off-brand slop |
| Stagger on /packages cards on every filter change | Frequency | Filters are used repeatedly; FLIP only (A-16) |

---

## 6. Pixel-by-pixel review

Each block lists what is there now (with evidence) and the new spec. Fix numbers map to plans.

### 6.1 Navbar (`src/components/layout/Navbar.tsx`)
**Now**
- 80 px tall, ivory/92 + blur + border + shadow. A 7-link pill nav plus a "Get Best Price" CTA from `md` (768 px) up.
- **768–~1000 px: broken.** The 629 px nav pill plus the CTA don't fit. The logo is pushed off the left edge and the CTA wraps onto three lines inside a circle **[live: nav-768.png]**.
- At 1024 px it fits, but the CTA is a light secondary button that reads as weaker than the active pill.
- "Home" link is redundant with the logo. The active pill is pine, the same weight as a primary button, so it competes with the CTA.
- Mobile toggle: icon swaps instantly, `aria-label="Toggle navigation"` never changes, and there's no `aria-controls`. The menu is an inline `<nav>` that pushes nothing and overlays the hero. There's no Esc, no outside-tap close, no scroll lock and no focus move. There's no CTA or phone number in the menu. It doesn't close when you tap the logo.

**New**
- **Over the home hero:** transparent background, `text-fg-inv-1`, logo on dark (`raga-logo-on-dark`). After scrolling past the hero it turns solid ivory with the dark-text logo (A-01). Inner pages are solid from the start.
- **Height:** 72 px (64 px after scroll on desktop, via a `data-scrolled` attribute rather than a height animation; just swap padding).
- **Desktop (≥1024 px):** logo · links `Trips · Gallery · Reviews · About · FAQs` (text links, 15 px/500, `text-fg-2`; active state = `text-fg-1` plus a 2 px gold underline bar 16 px wide centred under the label, which slides between links per A-03) · right side: phone link `+91 94097 22614` (`text-sm`, xl+ only) and the **Plan on WhatsApp** primary `sm` button.
- **<1024 px:** logo + a 44×44 menu button. The menu is a full-height `<dialog>` sheet (A-04) with links at `display-s` size, 56 px rows, then the WhatsApp CTA (`lg`, full width), phone, email and Instagram at the bottom inside the safe area.
- Header hides on scroll down and returns on scroll up on phones (A-02).
- `<nav aria-label="Main">`. Toggle `aria-controls="mobile-menu"`, label switches between "Open menu" and "Close menu".

### 6.2 Hero (`src/components/sections/HeroSection.tsx`)
**Now** **[live 1440 & 375]**
- `min-h-[calc(100vh-5rem)]`, which `100vh` cuts on mobile Safari. The video sits at 75% opacity under a 3-layer overlay (a 90° ink gradient, a gold radial and a linen fade at the bottom). The linen fade makes the bottom 160 px muddy grey over faces.
- Content stack: eyebrow, 96 px h1, 2-line paragraph, **3 uppercase chips**, 2 CTAs (one built from `Button`, one hand-rolled), a 1-line note, a divider and **3 stat tiles**. That's 11 elements competing.
- At 375 px the h1 runs 4 lines and the primary CTA sits at y≈830 px, **below the fold** of an 812 px phone. The chips wrap onto 3 lines.
- The `<img>` fallback inside `<video>` never renders in modern browsers, so its alt text is dead.
- `preload="auto"` on a 2.37 MB MP4, including on mobile and Save-Data.
- `.reveal-section` 680 ms fade on mount.

**New**
- `min-h-[100svh]` (`dvh` is unsuitable because it jumps). Content is bottom-aligned on mobile and vertically centred on desktop.
- **Overlay:** one gradient, `linear-gradient(180deg, rgb(15 42 36 / .35) 0%, rgb(15 42 36 / .15) 40%, rgb(15 42 36 / .85) 100%)` on mobile; `linear-gradient(90deg, rgb(15 42 36 / .88) 0%, rgb(15 42 36 / .55) 50%, rgb(15 42 36 / .1) 100%)` on desktop. Delete the gold radial and the linen fade.
- **Copy:** h1 `display-xl`, max 3 lines at 375 px, for example *"Holidays planned **before** you pack."* with the bold word in Cormorant italic. Final wording is an open question (§11). One sentence, max 110 characters: *"Dubai, Bali, Thailand, Singapore and cruises: compare four comfort levels, then confirm on WhatsApp."*
- **CTAs:** `Plan on WhatsApp` (accent, `lg`) and `See all trips` (onDark, `lg`). Both visible above the fold at 375×667 (iPhone SE).
- **Delete:** the 3 chips (they move to the proof bar), the note line (merged into the widget), and the 3 stat tiles (they move to the proof bar).
- **Boarding-pass widget** (desktop: right column, 420 px wide; mobile: a "Start your brief" button that opens the same widget in a bottom-sheet `<dialog>`):
  ```
  ╭──────────────────────────────── ◖ ─╮
  │ BOARDING PASS · RAGA INTERNATIONAL  │
  │ FROM            TO                  │
  │ Rajkot ▾        [Destination ▾]     │
  │ MONTH           TRAVELLERS          │
  │ [Feb 2027 ▾]    [2 adults ▾][0 kids]│
  ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤  ← perforation with notches
  │ [ Plan on WhatsApp → ]  (accent lg) │
  │ Free consultation · reply in hours¹ │
  ╰─────────────────────────────────────╯
  ```
  - Destination options come from `travelPackages` titles plus "Not sure yet". Month options are the next 12 months from `new Date()`. Travellers are selects for adults (1–20+) and children (0–10). From is a free input, default empty, placeholder "Your city".
  - ¹ Only use a response-time claim if the owner confirms it (§11). Otherwise: "Free consultation · no payment to enquire".
  - Submits via `getGeneralTripPlanningWhatsAppUrl({ destination, travelMonth, travelers, notes: from ? \`Travelling from ${from}\` : undefined })`.
- **Motion:** A-05, A-06, A-07, A-08.
- **Video:** `preload="metadata"`. Plays only when in view and the tab is visible, not under reduced motion, and not under Save-Data. A smaller 720p mobile source is added (plan 023).

### 6.3 Trust section (`TrustSection.tsx`) → merged into "The trust story" (pine section)
**Now:** a 280 px-wide portrait video on the left, a slogan h2 "10,000+ Guests. Thousands of Memories.", stats in a box (duplicating the founder stats) and a "Plan My Trip" button. On mobile the video fills the viewport before the heading. `preload="auto"` 0.87 MB plays offscreen.

**New** (one pine `surface-dark` section, 2 columns on desktop):
- Left: the boarding-pass video in a 9:16 frame (max 320 px), rounded 20 px, with a subtle 1 px `line-inv` border. Plays only when 50% visible.
- Right: eyebrow "Since 2012 · Rajkot". h2 `display-m` *"Your family's time and money, handled like our own."* (a paraphrase of the founder's real quote, to confirm). Founder quote block (Cormorant italic 500, `display-s`). Founder name, role and a small circular portrait (64 px) in place of the large portrait. Stats row with count-up (A-11): `10,000+ guests` · `14+ years` · `24/7 on-trip support`, with gold numerals on pine. Link: "Read our story →" (ghost onDark, to /about).

### 6.4 Featured packages (`FeaturedPackages.tsx`) → "Featured trips" bento
**Now** **[live]:** 5 featured cards in a 3-column grid, so the second row has 2 cards and a hole. Each card is ~1000 px tall at desktop. Button labels wrap to 2 lines at 1440 px. The location eyebrow wraps to 3 lines ("SINGAPORE, KUALA LUMPUR, GENTING HIGHLANDS, SINGAPORE AND MALAYSIA").

**New:** a heading row (h2 *"Trips our travellers book most"* on the left, `See all trips →` ghost on the right). Desktop is a 12-column bento: card 1 spans 6 columns × 2 rows (large ticket, image 16:10); cards 2–5 span 3 columns each. Tablet is 2 columns. Mobile is a horizontal snap rail (`scroll-snap-type: x mandatory`, cards 85vw, `scroll-padding-inline: 20px`) with a "1 / 5" counter. Reveal stagger 60 ms.

### 6.5 Package card (`PackageCard.tsx`) → **Ticket card**
**Now** (12 elements): type pill, gold "Popular choice: Standard" chip (identical on every card, so it carries no information), location eyebrow, title, description, 3 bullets, a white box with "DURATION" and "STARTING FROM" labels (2.9:1 and 3.6:1 contrast) and price, a note, two buttons, another note, and 4 variant chips. `cursor-pointer` sits on the article.

**New anatomy**
```
╭─────────────────────────────╮
│      image 4:3 (or 16:10)   │  ← view-transition-name: trip-<slug>
│ [Island escape]             │  chip, ivory/90, text-chip uppercase
╞═ ◖ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ◗ ═══╡  ← perforation row with side notches
│ THAILAND                    │  eyebrow, fg-rust (country only, 1 line, truncate)
│ Phuket + Krabi              │  h3 display-s → stretched <Link viewTransition>
│ 5–6 nights · 4 comfort levels│ text-sm fg-3, tabular
│                             │
│ FROM            ₹42,999     │  label text-chip fg-3 / price 1.5rem 700 fg-1 tabular
│ per person      ₹48,999 ̶    │  strike only when discountedPrice exists
├─────────────────────────────┤
│ [View trip →]  [◯ WhatsApp] │  secondary sm + icon-only primary 40×40 (aria-label "Get price for Phuket + Krabi on WhatsApp")
╰─────────────────────────────╯
```
- **Removed:** the duplicated "Popular choice" chip, the 3 highlight bullets (they're on the detail page), both reassurance notes, the variant chip row ("4 comfort levels" replaces it) and the white inner box.
- **Perforation:** CSS-only. A `::before`/`::after` 24 px circle in `--raga-linen` at each end (the notch), plus a dashed `border-top: 2px dashed var(--line-strong)` between them.
- Rest state: `bg-raga-ivory border border-line rounded-card`, no shadow. Hover: A-33.
- Prices are formatted by a `formatINR(n)` util: `new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)` → `₹42,999`.

### 6.6 "Why choose" (`WhyChooseSection`) → "How a RAGA trip comes together"
**Now:** a slogan h2, then 4 identical icon-in-pine-circle cards with serif titles (the classic AI feature grid), then a 4-item "trust badge" strip that repeats the hero chips.

**New:** 3 numbered steps in an editorial horizontal layout (vertical on mobile), joined by a dashed route line:
1. **Send your brief**: "Destination, month, travellers, comfort level. Two minutes on WhatsApp."
2. **Compare four comfort levels**: "Budget to luxury, with hotel category and inclusions spelled out."
3. **Travel with us on call**: "Transfers, timings and on-trip coordination, 24/7."

Numbers are `display-l` gold-ink. No icons. Delete the trust-badge strip (its content moves to the proof bar). Copy must be confirmed by the owner (§11) but uses only claims already on the site.

### 6.7 Popular destinations (`PopularDestinationsSection`) → **Route map**
**Now:** the same 6 packages as Featured with the **same Unsplash images**, directly after it. Gold country text on bright photos is illegible (gold 2.47:1 over light sky). The Bangkok card rendered blank in the capture (lazy-load timing; the image itself returns 200).

**New, "Where we fly you":** full-bleed linen section, `max-w-[88rem]`.
- Inline SVG `viewBox="0 0 700 400"` built from an equirectangular projection `x = (lon − 50) × 10`, `y = (30 − lat) × 10`:

  | Point | lon, lat | x, y |
  | --- | --- | --- |
  | Rajkot (origin) | 70.8, 22.3 | 208, 77 |
  | Dubai | 55.3, 25.2 | 53, 48 |
  | Bangkok · Pattaya | 100.5, 13.75 | 505, 162 |
  | Phuket · Krabi | 98.4, 7.9 | 484, 221 |
  | Kuala Lumpur | 101.7, 3.1 | 517, 269 |
  | Singapore (+ cruise) | 103.8, 1.35 | 538, 287 |
  | Bali | 115.2, −8.4 | 652, 384 |

- Arcs: `M208 77 Q {midX} {min(y1,y2) − 60} {x2} {y2}`, stroke `--raga-gold`, 1.5 px, `stroke-dasharray: 4 6` decorative layer plus a solid `pathLength="1"` drawing layer (A-12).
- Background: a dot grid (`radial-gradient(circle, rgb(17 23 20 / .12) 1px, transparent 1.5px) 0 0 / 14px 14px`). **No country outlines** (no geo data needed and nothing to get wrong).
- Pins are `<a>` elements (44×44 hit area, 10 px gold dot with a 4 px ivory ring), labelled with the destination and "from ₹42,999". Hover/focus shows a small ticket tooltip with the image thumbnail. Clicking goes to the package. Mobile: the map scales to the container width, and the pin labels move into a list below the map (a 2-column grid of destination + price links), because tiny labels on a 375 px SVG are unusable.
- `role="img"` + `aria-labelledby` on the SVG group for the decorative arcs. The pins remain real links in the accessibility tree.

### 6.8 Custom trips CTA (`CustomTripsCtaSection`) + Contact CTA (`ContactCtaSection`) → one **Final CTA**
**Now:** two consecutive pine blocks with near-identical asks. The glass card (`bg-white/8 backdrop-blur-md`) is decoration. The ContactCta anchor lacks `focus-ring` (`ContactCtaSection.tsx:31`). The sand section wrapping a pine card is double framing.

**New:** a single section. Desktop is a 5/7 split. Left: "Quick answers" with 3 FAQ `<details>` from `faqs.slice(0,3)` and `All FAQs →`. Right: a pine ticket card with h2 *"Travelling as a family, group or couple?"*, 3 check lines (from `customTripPoints`), `Plan on WhatsApp` (accent lg), and phone and email as secondary text links. On every other page `ContactCtaSection` becomes this same pine ticket card, single column, with no sand wrapper.

### 6.9 Testimonials (`TestimonialsSection.tsx`) & Reviews page
**Now:** a slogan h2. A summary box shows **"5.0 · 7 reviews"**, which is the average of the 7 hand-picked reviews on the site, shown next to the Google address and "View on Google", so it reads as the official Google rating (misleading). There are 4 equal cards. Meta text at `/52` is 3.6:1. Card heights vary, leaving a ragged baseline. The Reviews page has no h1.

**New:**
- Summary: the Google "G" wordmark is not allowed without assets, so use text: "Google reviews". Show either the **real GBP rating and count** (owner to supply, §11) or "7 reviews · all 5★" with an "on Google" link. **Never** compute a rating from a curated subset and present it as *the* rating.
- Home: a snap rail of review cards (`w-[min(85vw,380px)]`), each with a quote clamped to 6 lines plus a "Read more" link to `/reviews#id`, reviewer initials avatar (pine circle, ivory initials), name, destination chip and time. Prev/next buttons on desktop (A-32).
- Reviews page: h1 `display-l` *"What travellers say on Google"*. A masonry layout (`columns-1 md:columns-2 xl:columns-3`, `break-inside-avoid`). The owner reply is indented with a 2 px gold left rule (this encodes "reply" with a label, so it isn't slop). Filter chips by destination (Bali, Dubai, Thailand, …), derived from data.
- Stars: `role="img" aria-label="5 out of 5 stars"` on the wrapper (`TestimonialsSection.tsx:52`, `ReviewsPage.tsx:53`).

### 6.10 FAQ (`FaqSection.tsx`, `/faq`)
**Now:** 6 `<details>` cards, each with a shadow and border. The panel snaps. `list-none` doesn't hide Safari's `::-webkit-details-marker`. The `+` is a text character. The page has no h1.

**New:** h1 `display-l` on `/faq`. A hairline-divided list (no card per item): 24 px vertical padding, question `text-lg/600`, `+` drawn as two 2 px bars (rotating 45° per A-23), answer `text-base fg-2` max 68ch. A two-column layout on desktop (sticky intro on the left with "Still unsure? Plan on WhatsApp", list on the right). `summary::-webkit-details-marker { display: none }`. FAQPage JSON-LD (plan 024).

### 6.11 Social proof (`SocialProofSection`) → "Real trips" strip
**Now:** h2 "Real trips, real travellers." (repeated verbatim as the Gallery page title). An Instagram promo card. 6 photo cards each with a "★ Featured" pill that means nothing. **The images rendered blank in the full-page capture** (lazy loading plus 200–580 KB JPEGs; see the perf plans).

**New:** h2 *"Moments from real RAGA trips"*. A horizontal rail of mixed photos and videos (videos show a play badge plus a duration if known), 4:5 crops, 280 px wide on mobile and 340 px on desktop, opening the shared lightbox. The Instagram follow becomes an inline text link next to the heading ("@raga_international_ on Instagram ↗"). Remove the "Featured" pills.

### 6.12 Footer (`Footer.tsx`)
**Now:** ink background, a 182 KB PNG logo, a tagline, the address, 2 decorative chips, Explore links (24 px tall targets, ungated hover nudge) and contact. **No copyright, no WhatsApp link, no bottom bar.**

**New:**
- Top band: an oversized "RĀGĀ" wordmark (the SVG logo, 30vw max 520 px, at `opacity .08` on ink; decorative, `aria-hidden`), with a pine ticket CTA "Ready when you are → Plan on WhatsApp" overlapping it.
- 4 columns: Brand (logo, tagline, address) · Trips (6 package links from data) · Company (About, Reviews, Gallery, FAQs, Contact) · Contact (WhatsApp, phone, email, Instagram, Google reviews).
- Links get 44 px min-height rows on mobile and a hover underline.
- Bottom bar: `© {new Date().getFullYear()} Raga International · Rajkot, Gujarat` and a "Back to top ↑" button.
- Delete the decorative chips.

### 6.13 Floating WhatsApp button (`FloatingWhatsAppButton.tsx`)
**Now:** fixed bottom-right on every page, `z-50` (same as the header). It pulses forever. On mobile it **covers content** (packages header text, the hero stats, lightbox controls) **[live]**. There's no safe-area inset. It's visible even when a full WhatsApp CTA is on screen.

**New:** hidden until the page's primary CTA scrolls out of view. Hidden when the sticky booking bar, the final CTA section, the mobile menu or the lightbox is visible (A-29). `bottom: calc(16px + env(safe-area-inset-bottom))`. 56×56 icon-only on mobile with `aria-label` "Plan on WhatsApp". On desktop the pill keeps the "Plan on WhatsApp" label. `z-fab` (45, below the header). Remove the pulse. Pages with a sticky booking bar (detail) don't render the FAB at all.

### 6.14 /packages (`PackagesPage.tsx`)
**Now** **[live 375]:** a 6-line h1 ("Compare packages. Check availability. Get the best price."), a stats panel with **hard-coded "6 Destinations"** and 24/7, a filter panel with search, count, 7 category chips and 5 trip-style chips. **The first package card appears ~1.9 screens down on a phone.** The "Domestic" chip always returns 0 results. Filters aren't in the URL. The FAB overlaps the stats panel text.

**New:**
- Compact header: h1 `display-l` *"All trips"*, plus a one-line sub with live counts computed from data ("6 trips · 24 price plans · 4 comfort levels each"). Delete the stats panel.
- **Sticky filter bar** (`top: var(--header-h)`, `z-sticky`, ivory/95 + 1 px bottom border once stuck) containing: a search field (48 px, `type="search"`, magnifier icon, clear button), then a horizontally scrolling chip row on mobile (`overflow-x: auto; scroll-snap-type: x proximity; mask-image` fade at the edges) with category chips, a divider and trip-style chips. Only chips with ≥1 result are rendered ("Domestic" disappears until data has it). Desktop: chips wrap; the result count sits on the right ("6 trips").
- State lives in the URL: `?q=&category=&style=` via `useSearchParams` (`replace: true` while typing, debounced 200 ms).
- Results grid: ticket cards, 1/2/3 columns. A-16 FLIP on chip changes.
- Empty state: "No trips match "{q}" in {category}." with chips for each active filter that remove it on tap, a "Clear filters" ghost button, and below that "Can't find it? We plan custom trips too → Plan on WhatsApp".
- **Requires** the `main overflow-hidden` fix (F-16) for sticky to work.

### 6.15 /packages/:slug (`PackageDetailPage.tsx`)
**Now** **[live]:**
- Hero: the image at 44% opacity under an ink gradient and a gold radial. The aside card says **"POPULAR THIS SEASON · Budget"** even though the "Popular choice" badge sits on Standard, and the label just follows whatever is selected. The aside shows `INR 48,999` while the variant cards show `From INR 48,999 per person`. "Check Availability" opens WhatsApp. `lg:sticky` never sticks (overflow-hidden ancestor plus `items-end`).
- A 3-panel strip (Destination = the title, Best time, Country) duplicates the bottom "Best time" panel.
- Variant cards: 4 large buttons. Selection swaps everything instantly. Not in the URL.
- Inclusions: pine and ivory panels, fine.
- Gallery: **developer copy is visible**: "Final hotel and activity images can be connected through a CMS later." Image 0 is the same as the hero.
- Highlights: 4 cards with sparkle icons (sparkle = AI tell).
- Itinerary: cards with a thick gold left border (a slop tell when it encodes nothing).
- 3 info panels, a dark CTA, related cards. Two dark CTA blocks (hero aside + bottom) plus the global ContactCta = 3 asks.

**New layout (desktop: 8/4 split with a sticky right rail; mobile: single column + sticky bottom bar)**
1. **Hero**: 60svh image (`view-transition-name: trip-<slug>`), bottom gradient `rgb(15 42 36 / 0) → .85`, breadcrumb (`Trips / Thailand`), h1 `display-l`, and a fact row of ticket fields: `COUNTRY Thailand · BEST TIME Nov–Apr · NIGHTS 5–6 · FROM ₹42,999`. Remove the separate strip.
2. **Right rail (sticky, top: header + 24px)**: the "Boarding pass" price card containing the variant segmented control (Budget | Standard | Premium | Luxury, sliding pill A-18), price (A-19) with strike-through when discounted, a "per person" label, duration and hotel rows, `Get price on WhatsApp` (primary lg, full width), and a reassurance line in `text-sm fg-3`: "No payment to enquire. Availability confirmed before you book." The "Popular choice" tag sits **on the Standard segment only**, as a small gold dot plus a tooltip-free label "Most booked". Its eyebrow is removed.
3. **Mobile sticky bar** (A-21): `₹66,999 · Standard ▾` (tap opens the variant sheet) plus a `Get price` accent button. Height 64 px + safe area.
4. **Overview**: `item.overview` at body-l; highlights as a 2-column checklist (lucide `Check` in gold-ink). Delete the sparkle cards.
5. **What's included in {variant}**: a 2-column comparison (Included ✓ fg-1 · Not included ✕ fg-3), re-listing per A-20. Below it, a "Compare all 4 levels" disclosure opens a table (rows = hotel category, duration, price, key inclusions; columns = variants; selected column highlighted). This is the comparison people currently do by clicking each card.
6. **Day-by-day**: a vertical timeline with a 2 px line on the left (A-22 progress fill), day dots (24 px, number inside, tabular), titles at `display-s`, descriptions at body. Delete the gold left-border cards.
7. **Gallery**: a 3-image bento (dedupe: skip images equal to `heroImage`), opening the shared lightbox. Delete the dev copy.
8. **Good to know**: suitable-for chips plus the pricing disclaimer, merged into one panel.
9. **Related trips**: up to 3 ticket cards (same country or category, else fill with featured).
10. **No** second dark CTA. The global final CTA closes the page.
- Variant in the URL: `?variant=standard` (so shared links preserve it; the WhatsApp message already includes it).

### 6.16 /gallery (`GalleryPage.tsx`)
**Now:** no h1 (the SectionHeading renders an h2). CSS columns masonry with `<img>` **lacking width/height**, so there's layout shift as images load. Every tile has a shadow, border and caption card. Lightbox: a `div role=dialog` with focus left behind **[live]**, no trap, no restore, the background still in the tab order, body overflow lock only. The video autoplays **with sound**. Arrows overlap the image on mobile **[live]**. No swipe. No counter. No preloading of neighbours.

**New:**
- h1 *"Real trips, real travellers"* + sub + filter chips: All · Photos · Videos · plus by place (Singapore, Universal Studios, Cruise), derived from `location`.
- Masonry with intrinsic `width`/`height` on every image (store dims in `gallery.ts`), `content-visibility: auto` on tiles, captions overlaid on hover on desktop and below the tile on mobile, no shadow at rest. A video badge shows a play glyph and "Video".
- **Lightbox v2 on native `<dialog>`** with `showModal()`: top layer, inert background, Esc and focus trap are built in. Restore focus to the thumbnail on close. Controls: close (top-right, 44 px), prev/next (bottom bar on mobile, sides on desktop, **outside the image**), counter "3 / 12", caption. Swipe, zoom morph and RM per A-24. Video: `controls`, `playsInline`, **muted autoplay** with an unmute button, paused on slide change. Preload the next and previous images (`new Image().src`).
- Extract to `src/components/gallery/Lightbox.tsx` so Home, Detail and Gallery share it.

### 6.17 /about (`AboutPage.tsx`)
**Now:** no h1. A SectionHeading plus a prose card, then FounderSection (a large portrait, a quote, stats repeated, a signature repeating the name a third time), then the ContactCta.

**New:** h1 *"Planning holidays from Rajkot since 2012"* (confirm the year; the FAQ says 2012). Then:
- An editorial 2-column: the founder portrait (keep, 4:5) with a caption, plus the story prose.
- A **timeline strip**: 2012 founded → … → "10,000+ guests" (owner supplies the milestones, §11; **don't invent them**).
- "How we work" (reuse the 3 steps).
- A real-photo mosaic (4 gallery images).
- The final CTA.
- Remove the duplicate signature line (`FounderSection.tsx:43`).

### 6.18 /contact (`ContactPage.tsx`)
**Now:**
- **The email is collected but never sent**: `getGeneralTripPlanningWhatsAppUrl` has no email field (`whatsapp.ts:5-13`).
- A two-step flow: "Prepare My Quote" only shows a box saying "Your WhatsApp enquiry is ready… **No backend submission has been added yet.**" (internal note shown to customers), and then the user must find a second button.
- 8 free-text inputs. Travel month is free text with the placeholder "June 2026" (in the past). Placeholder contrast is 2.2:1. No validation, no required fields. Inputs use `outline-none` with a gold border (2.47:1) as the focus cue.

**New:**
- Left column (sticky on desktop): h1 *"Tell us about your trip"*, 3 reassurance checks (rendered as a list, not bare spans), then contact methods as 3 large tappable rows (WhatsApp · Call · Email) each with an icon, value and chevron, plus the address with an "Open in Google Maps ↗" link.
- Form ("Your travel brief", ticket-styled card):
  - **Name** (required, autocomplete=name)
  - **Phone/WhatsApp number** (optional, `type=tel`, `inputmode=tel`, autocomplete=tel). Ask the owner whether to add it.
  - **Email** (optional; **included in the message**)
  - **Destination**: select from packages + "Something else" (shows a text input) + "Not sure yet"
  - **Travel month**: select of the next 12 months + "Flexible"
  - **Adults / Children**: two number steppers (−/+ buttons 44 px, `inputmode=numeric`, min 1/0)
  - **Comfort level**: a 4-option segmented radio group (Budget / Standard / Premium / Luxury), the same labels as the variants
  - **Budget per person**: select ranges (Under ₹50k · ₹50k–1L · ₹1–1.5L · ₹1.5L+ · Not sure)
  - **Notes**: textarea with a 500-character counter
- **One submit:** "Send brief on WhatsApp" (primary lg). It validates (name + destination-or-notes), shows inline errors (`aria-invalid`, `aria-describedby`, the message in `text-sm` rust, focus moves to the first invalid field), then calls `window.open(url, '_blank', 'noopener')`, shows the A-30 toast "Opening WhatsApp… If nothing happened, tap here", and swaps the form for a success panel (A-31) with "Edit brief" and "Send again".
- Inputs: 48 px, `rounded-control`, `border-line-strong`, ivory bg. Focus: `outline 2px var(--focus) offset 2px` + `border-raga-pine`. Placeholder `#6a6f69`.

### 6.19 404 (`NotFoundPage.tsx`) & error boundary
**Now:** a centred 60 px serif "This route has wandered off." It's also used as the router `errorElement`, so a JS crash shows "404" **without the navbar or footer**.

**New:** "Route not found" with the A-34 plane on a dashed loop, a link list of the 6 trips, and `Back to home` + `See all trips`. Add a separate `RouteError.tsx` that uses `useRouteError()`. It renders inside the layout chrome ("Something went wrong loading this page", a Reload button and a WhatsApp fallback) and distinguishes a 404 (`isRouteErrorResponse(e) && e.status === 404`).

### 6.20 Global chrome
- **Skip link**: "Skip to content", visible on focus, targeting `<main id="main" tabIndex={-1}>`.
- **Route-change focus**: after navigation, move focus to `<main>` (or the h1) and announce the title via a polite live region.
- **`::selection`**: keep pine/ivory, but via tokens.
- **Scrollbar**: `scrollbar-gutter: stable` on `html` to stop layout shift when the dialog locks scroll.
- **Body background**: delete the three radial gradients (`index.css:28-33`) and use flat linen. Brand warmth comes from photography, not gradients.
- **Suspense fallback**: a 2 px top progress bar (pine, `scaleX` animation, 800 ms) plus `min-h-[60svh]` on `<main>` so the footer doesn't jump.

---

## 7. Findings table

Ordered within each area by leverage. **Plan** = the plan that fixes it.

### 7.0 Broken tasks, misleading state, data loss
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-01 | P1 | `Navbar.tsx:20,36,42` | **[live]** At 768–~1000 px the logo is pushed off-screen and the CTA wraps onto 3 lines; the desktop nav needs ~960 px but turns on at 768 | Desktop nav from `lg`, 5 links, short CTA | 001 |
| F-02 | P1 | `ContactPage.tsx:104-113`, `whatsapp.ts:5-13` | **[code]** The email field is collected but never included in the WhatsApp message (silent data loss) | Add `email` (and phone) to the message builder | 002 |
| F-03 | P1 | `ContactPage.tsx:195`, `PackageDetailPage.tsx:224` | **[live]** Developer notes shown to customers: "No backend submission has been added yet."; "Final hotel and activity images can be connected through a CMS later." | Delete and rewrite | 002 |
| F-04 | P1 | `ContactPage.tsx:44-47,188-211` | **[code]** "Prepare My Quote" does nothing useful; the real action is a second button | One submit that validates and opens WhatsApp | 002 |
| F-05 | P1 | `GalleryPage.tsx:82-142` | **[live]** Lightbox: focus stays on the trigger, no trap or restore, background focusable | Native `<dialog>` + focus restore | 015 (quick fix in 004) |
| F-06 | P1 | `PackageCard.tsx:90-103` | **[live]** Card buttons wrap onto 2 lines at 1440 px ("Check / Availability", "Get Best / Price") | Ticket card: 1 text button + icon button | 012 |
| F-07 | P1 | `PackageCard.tsx:91-93`, `PackageDetailPage.tsx:118` | **[code]** "Check Availability" on the card just links to the detail page; on detail the same label opens WhatsApp | CTA vocabulary §4.2 | 003 / 007 |
| F-08 | P2 | `PackageDetailPage.tsx:95,169` | **[live]** "Popular this season" label over whichever variant is selected (default Budget) while Standard carries "Popular choice" | "Most booked" tag on Standard only | 003 |
| F-09 | P2 | `PackagesPage.tsx:11`, `packageUtils.ts:36` | **[code]** The "Domestic" filter always yields 0 results (no Indian packages) | Render only chips with results | 003 |
| F-10 | P2 | `HeroSection.tsx:79-81`, `PackagesPage.tsx:90` | **[code]** Hard-coded counts: "6 curated routes", "20+ price variants" (data has 24), "6 Destinations" | Compute from data | 003 |
| F-11 | P2 | `TestimonialsSection.tsx:14,31-35`, `ReviewsPage.tsx:11,30-34` | **[code]** The average of 7 hand-picked reviews is shown as "5.0 · 7 reviews" next to "View on Google", reading as the Google rating | Real GBP rating, or an honest label | 003 |
| F-12 | P2 | `Navbar.tsx:42-72` | **[live]** Mobile menu: no Esc, outside-tap close, scroll lock or focus management; no CTA; static aria-label; no aria-controls | `<dialog>` sheet | 001 |
| F-13 | P2 | `AppLayout.tsx:13` | **[code]** `<Suspense>` without a fallback: blank main and the footer jumps up on lazy routes | Progress bar + min-height | 004 |
| F-14 | P2 | `router.tsx:36` | **[code]** `errorElement` = NotFoundPage without the layout: crashes show "404" with no nav | `RouteError` | 004 |
| F-15 | P2 | `index.css:16-19` | **[live]** Global `scroll-behavior: smooth` + ScrollRestoration means route changes visibly scroll the old page to the top | Remove globally | 004 |
| F-16 | P2 | `AppLayout.tsx:12`, `PackageDetailPage.tsx:94` | **[code]** `main.overflow-hidden` breaks every `position: sticky` (the detail aside never sticks; blocks the planned sticky bars) | `overflow-x: clip` | 004 |
| F-17 | P2 | `PackagesPage.tsx:14-16`, `PackageDetailPage.tsx:23` | **[code]** Filters and variant aren't in the URL; back/share lose state | `useSearchParams` | 013 / 014 |
| F-18 | P2 | `FaqSection.tsx:23` | **[code]** `list-none` doesn't hide `::-webkit-details-marker` (Safari shows a triangle) | Marker CSS | 018 |
| F-19 | P3 | `ContactPage.tsx:130` | **[code]** Placeholder "June 2026" is in the past (today is Dec 2026) | Month select | 002 |

### 7.1 Accessibility
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-20 | P1 | `PackageCard.tsx:75,79,83,104`, `PackageDetailPage.tsx:99,120`, `PackagesPage.tsx:105,127,147`, `TestimonialsSection.tsx:60`, `ReviewsPage.tsx:67,72,83`, `ContactPage.tsx:94-178` (placeholders) (+~12) | **[calc]** Small text contrast: ink/42 = 2.69, /45 = 2.93, /48 = 3.21, /52 = 3.63, /55 = 3.99; placeholders /35 = 2.22, /38 = 2.41 (need 4.5:1) | `fg-2`/`fg-3` tokens (§3.1) | 006 |
| F-21 | P1 | `GalleryPage.tsx`, `ReviewsPage.tsx`, `AboutPage.tsx`, `FaqPage.tsx`, `SectionHeading.tsx:21` | **[live]** No `<h1>` on 4 pages; SectionHeading always renders h2 | `as` prop on SectionHeading | 004 |
| F-22 | P1 | `index.css:96-98` (`.focus-ring`), `Button.tsx:29` | **[calc]** Focus ring gold `#c89a4c` on linen/ivory = 2.47:1 (needs 3:1) | `--focus` pine on light, amber on dark | 006 |
| F-23 | P2 | `AppLayout.tsx`, `Navbar.tsx:20` | **[code]** No skip link; `<nav>` unlabelled; no focus move on route change | Skip link, labels, focus management | 004 |
| F-24 | P2 | 24 locations (scanner list; e.g. `Button.tsx:22-25`, `index.css:77,93`, `PackageCard.tsx:98`) | **[code]** Hover motion not gated; sticky hover lift on touch | `future.hoverOnlyWhenSupported` | 006 |
| F-25 | P2 | `index.css:102-110`, `usePausedOnReducedMotion.ts` | **[code]** RM block removes all feedback; the video hook checks once and ignores later changes | Per-component RM; listen to `change` | 009 / 023 |
| F-26 | P2 | `GalleryPage.tsx:106-140` | **[live]** Lightbox arrows overlap the image on mobile; no swipe; video autoplays with sound | Lightbox v2 | 015 |
| F-27 | P3 | `TestimonialsSection.tsx:52`, `ReviewsPage.tsx:53` | **[code]** `aria-label` on a plain div (ignored by most screen readers) | `role="img"` | 016 |
| F-28 | P2 | Footer links, inline text links ("View on Google", "Follow on Instagram"), lightbox | **[live]** 17–24 targets per page under 44 px | 44 px rows / padding | 020 / 007 |
| F-29 | P3 | All `target="_blank"` links (≈15) | **[code]** No indication that a link opens WhatsApp or a new tab | `externalLabel` sr-only suffix | 007 |

### 7.2 Visual, layout, de-slop
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-30 | P1 | Site-wide: 43 uppercase eyebrows; `SectionHeading.tsx:19`; `HomeExperienceSections.tsx:36-55` | **[live]** Reads as a template: an eyebrow on every heading, slogan h2s ("Travel planning that feels premium before the trip begins."), 4 identical icon cards, a rounded card with a shadow around everything | New direction §2, eyebrow rule, editorial layouts | 011 / 008 |
| F-31 | P1 | `HomePage.tsx:20-29`, `HomeExperienceSections.tsx:84`, `TrustSection.tsx:44`, `FounderSection.tsx:32`, `HeroSection.tsx:78` | **[live]** Home repeats itself: Featured (5) and Popular (6) show the same packages and images back-to-back; stats shown 4×; trust badges 2×; 2 consecutive pine CTA blocks | 9-section narrative §2.5 | 011 |
| F-32 | P1 | `PackageCard.tsx:24-117` | **[live]** Card overloaded (12 elements, ~1000 px tall); identical "Popular choice" chip on every card; location wraps 3 lines | Ticket card §6.5 | 012 |
| F-33 | P2 | `FeaturedPackages.tsx:19` | **[live]** 5 items in 3 columns leaves an orphan row with an empty slot | Bento 1+4 | 012 |
| F-34 | P2 | `data/packages.ts` (`heroImage`, `gallery`), `PackageDetailPage.tsx:228` | **[code]** Stock Unsplash images on cards/detail while the site claims "no stock photography"; detail gallery[0] = the hero | Real photos where available (§11); dedupe | 014 / 022 |
| F-35 | P2 | `HeroSection.tsx:39-83` | **[live]** Hero overloaded (11 elements); at 375 px the primary CTA is below the fold | §6.2 | 010 |
| F-36 | P2 | `PackagesPage.tsx:62-190` | **[live]** Mobile: the first trip appears ~1.9 screens down | Compact header + sticky chip bar | 013 |
| F-37 | P2 | 23× `font-extrabold`; `SectionHeading.tsx:21` `text-[2.7rem]`; headings 4xl–8xl ad hoc | **[code]** Weight 800 not loaded (renders 700); no type scale; arbitrary sizes | Type scale §3.3 | 006 |
| F-38 | P2 | `tailwind.config.ts:6-14`, `index.css:8-9,32,55-56`, ~40 `shadow-card` | **[code]** Token drift: 101-step opacity hack, raw hex, 13 tracking values, 3 radii for inputs, a shadow on everything | Tokens §3 | 006 |
| F-39 | P2 | `PackageDetailPage.tsx:97,128-139,246-285,287-307` | **[live]** Detail duplicates info (best time 2×, destination = title), inconsistent price formats, 3 CTA blocks, sparkle-icon highlight cards, gold left-border itinerary | §6.15 | 014 |
| F-40 | P2 | `Footer.tsx` | **[live]** No copyright/bottom bar, no WhatsApp, decorative chips, 180 KB logo | §6.12 | 020 |
| F-41 | P2 | `FloatingWhatsAppButton.tsx:6-18` | **[live]** The FAB covers content on mobile; infinite pulse; shares z-50 with the header; no safe area | §6.13 | 020 |
| F-42 | P3 | `FounderSection.tsx:26-43` | **[code]** The founder name appears 3× (name, role line, signature) | Remove the signature | 017 |
| F-43 | P3 | `data/packages.ts` priceLabel, `PackageDetailPage.tsx:15-18` | **[code]** "INR 1,18,999" vs "From INR … per person"; no tabular numerals | `formatINR` + tabular-nums | 012 / 025 |
| F-44 | P3 | `index.css:28-33` | **[code]** Decorative radial gradients on body | Flat linen | 006 |
| F-45 | P2 | `homeContent.ts:47`, `HeroSection.tsx:52` | **[code]** "Verified travel partner" has no stated verifier; trust claims without proof erode trust | Owner to confirm the credential (IATA/TAAI/etc.) or remove | 003 |

### 7.3 Motion
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-46 | P1 | `index.css:88-90` (+12 usages), `tailwind.config.ts:46-59` | **[code]** Reveal runs on mount, not on view; below-fold sections animate unseen; 680 ms Tailwind `ease-out` (weak curve) | `<Reveal>` + IO (A-10) | 009 |
| F-47 | P2 | ~60 `transition` / `duration-300` / `duration-700` classes | **[code]** No easing or duration tokens; `transition` = 8 properties including box-shadow | Tokens §3.2, explicit properties | 006 / 009 |
| F-48 | P2 | `index.css:76-81` | **[code]** `will-change: transform` + `translateZ(0)` on every `.premium-card` (dozens of layers); animating box-shadow repaints | M-03 | 009 |
| F-49 | P2 | `Navbar.tsx:49,54` | **[live]** Menu: 680 ms keyframe in, no exit, instant icon swap | A-04 | 001 |
| F-50 | P2 | `FaqSection.tsx:22-30` | **[code]** Accordion panel snaps | A-23 | 018 |
| F-51 | P2 | `PackageDetailPage.tsx:155-215` | **[code]** Variant switch teleports price, aside and inclusions | A-18–A-20 | 014 |
| F-52 | P2 | `PackagesPage.tsx:192-197` | **[code]** Filter results pop without continuity | A-16 | 013 |
| F-53 | P3 | All buttons | **[code]** No `:active` press feedback | A-28 | 007 |
| F-54 | P3 | `GalleryPage.tsx:82` | **[code]** Lightbox opens, closes and swaps instantly | A-24 | 015 |

### 7.4 Performance
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-55 | P1 | `HeroSection.tsx:25`, `TrustSection.tsx:27` | **[calc]** Home fetches 2.37 MB + 0.87 MB MP4 with `preload="auto"` on every device; the trust video plays offscreen | Metadata preload, mobile 720p source, in-view play, Save-Data | 023 |
| F-56 | P2 | `Navbar.tsx:17`, `Footer.tsx:13` | **[calc]** Logo PNGs 173 KB / 182 KB (1027×526) displayed at 36–64 px tall | SVG or 2× WebP (~6 KB) | 022 |
| F-57 | P2 | `src/assets/images/gallery/*` (2.2 MB), `GalleryPage.tsx:63` | **[calc]** Full-size JPEGs up to 581 KB (1920×1440), no srcset, no WebP/AVIF, no width/height (CLS) | Responsive WebP + dims | 022 |
| F-58 | P2 | `data/packages.ts` (`w=1800`), `PackageCard.tsx:26`, `HomeExperienceSections.tsx:90` | **[calc]** Cards request 1800 px Unsplash images (~550 KB each) for 375–420 px slots | `srcSet`/`sizes` helper | 022 |
| F-59 | P2 | `index.css:1` | **[code]** Google Fonts via CSS `@import`: a render-blocking chain, no preconnect | `<link>` + preconnect in `index.html` | 006 |
| F-60 | P3 | `HeroSection.tsx`, `TrustSection.tsx` | **[code]** Videos keep decoding offscreen and in hidden tabs | IO + `visibilitychange` | 023 |

### 7.5 SEO and housekeeping
| ID | Sev | Locations | Finding | Fix summary | Plan |
| --- | --- | --- | --- | --- | --- |
| F-61 | P1 | `site.ts:4`, `index.html:17,31` | **[code]** `siteUrl`, canonical and og:url point to `raga.vectanix.com`, but the live site is `ragainternational.com`, so canonical tells Google the content belongs to the tunnel host | Switch to the live domain (confirm, §11) | 024 |
| F-62 | P2 | `index.html`, `Seo.tsx` | **[code]** SPA: crawlers and social unfurls get the index.html meta for every route; no `robots.txt` / `sitemap.xml`; no JSON-LD | robots, sitemap, JSON-LD; prerender (§11) | 024 |
| F-63 | P2 | `site.ts:5-6`, `index.html:19-21,27-29` | **[code]** The OG image is a generic Unsplash landscape | A real 1200×630 group photo + logo | 024 |
| F-64 | P3 | `README.md` | **[code]** Outdated routes, folder tree and "Static v1" language | Update | 026 |
| F-65 | P3 | `PricingCtaSection.tsx`, `InclusionsSection.tsx`, `PackageFilters.tsx`, `tailwind.config.ts` `soft-pulse` | **[code]** Dead code | Delete | 026 |

---

## 8. Plans

> **Rules for every plan**
> - **Commit stamp:** `accfc33`. If the excerpts below no longer match the code, STOP and report; don't improvise.
> - **Don't add dependencies** unless §11 has approved them (plans that would benefit say so and give the no-dependency path).
> - **Behaviour fixed:** routes, WhatsApp message builders' existing fields, and data shapes don't change unless a step says so.
> - **Mechanical check for every plan:** `npm run lint && npm run build` both succeed with 0 errors.
> - **Visual check for every plan:** run `npm run dev`, check 375 / 768 / 1024 / 1440 px, keyboard-only, and reduced motion on (DevTools → Rendering → Emulate `prefers-reduced-motion`). Use the harness in §13 for before/after screenshots.
> - Keep each PR at roughly 300 changed lines; larger plans are split into steps that can land separately.
> - Branching and commits: the user deploys manually, so ask before committing; branch off `main` per phase.

---

### Phase A — Fix what's broken

#### 001 — Navbar: fix the tablet break, `<dialog>` mobile menu, scroll states
- **Status:** DONE (session 1) · Notes: optional step 8 (A-03 sliding indicator) not done; §6.1 extras outside the steps (xl phone link, 64 px desktop-after-scroll) not done; `Button` gained additive `size`/`accent`/`leadingIcon`/`external`/`externalLabel`/`fullWidth` props as a bridge until 007 replaces it; `--ease-*` and `--header-h` added to `:root` ahead of 006 (exact §3.2 values); the footer's Explore list follows `navigationLinks` (Home gone, "Trips" label). Needs device check: scroll-hide header, menu sheet on iOS Safari · **Severity:** P1 · **Area:** responsive / a11y / motion
- **Findings:** F-01, F-12, F-49 (+ A-01, A-02, A-03, A-04) · **Depends on:** none (uses token names from 006 if done; otherwise inline values) · **Scope:** 2–3 files, ~220 lines

**Problem.** `src/components/layout/Navbar.tsx`
```tsx
// :20 desktop nav turns on at 768px, but needs ~960px
<nav className="hidden items-center gap-2 rounded-full border border-raga-ink/8 bg-white/45 p-1.5 shadow-sm md:flex">
// :36
<div className="hidden md:block"><Button href="/contact" variant="secondary">Get Best Price</Button></div>
// :42-50 toggle: static label, no aria-controls, instant icon swap
// :53-72 inline <nav> with animate-section-rise (680ms keyframe), no Esc / focus / scroll lock
```

**Target**
1. Breakpoint: desktop nav and CTA at `lg:` (1024 px). Toggle `lg:hidden`.
2. Links: `navigationLinks` minus Home (the logo links home). Label "Packages" becomes "Trips" (to match the CTA vocabulary; the route stays `/packages`).
3. Desktop link style: `relative px-3 py-2 text-[15px] font-medium text-fg-2 transition-colors duration-fast hover:text-fg-1`. Active: `text-fg-1` plus a bar `after:absolute after:bottom-0.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-raga-gold`. Remove the pill container.
4. CTA: `<Button href={getGeneralTripPlanningWhatsAppUrl()} external externalLabel="(opens WhatsApp)" size="sm" leadingIcon={<MessageCircle size={16}/>}>Plan on WhatsApp</Button>`.
5. Mobile menu: native `<dialog id="mobile-menu">` opened with `showModal()`, closed on Esc (native), backdrop click, link click and route change.
```css
/* index.css: menu sheet */
.menu-sheet { inset: 0 0 auto 0; margin: 0; width: 100%; max-width: none; max-height: 100svh; padding: 0;
  border: 0; background: var(--raga-ivory); box-shadow: 0 24px 64px -24px rgb(17 23 20 / .4);
  transform: translateY(-12px); opacity: 0;
  transition: transform 240ms var(--ease-drawer), opacity 200ms ease, overlay 240ms allow-discrete, display 240ms allow-discrete; }
.menu-sheet[open] { transform: none; opacity: 1; }
@starting-style { .menu-sheet[open] { transform: translateY(-12px); opacity: 0; } }
.menu-sheet::backdrop { background: rgb(17 23 20 / 0); transition: background 200ms ease, overlay 200ms allow-discrete, display 200ms allow-discrete; }
.menu-sheet[open]::backdrop { background: rgb(17 23 20 / .45); }
@starting-style { .menu-sheet[open]::backdrop { background: rgb(17 23 20 / 0); } }
.menu-sheet [data-stagger] { opacity: 0; transform: translateY(6px); transition: opacity 200ms ease, transform 240ms var(--ease-out); transition-delay: calc(var(--i) * 35ms); }
.menu-sheet[open] [data-stagger] { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .menu-sheet, .menu-sheet [data-stagger] { transform: none !important; transition-property: opacity; transition-delay: 0ms; }
}
```
   Contents: a top row (logo + close button 44×44 `aria-label="Close menu"`), links as `<NavLink>` 56 px rows in `text-2xl font-display`, then `Plan on WhatsApp` (lg, full width), then `tel:` / `mailto:` / Instagram text rows, with `padding-bottom: calc(24px + env(safe-area-inset-bottom))`.
6. Toggle: `aria-controls="mobile-menu" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}`. The icon is two `<span>` bars (2 px × 18 px) that rotate to an X: `transition: transform 200ms var(--ease-out)`.
7. Header states (A-01, A-02):
   - Add a `useHeaderState()` hook. A sentinel `<div aria-hidden className="absolute top-[calc(100svh-80px)] h-px w-px" id="hero-end">` is rendered by the HeroSection; an IO on it sets `data-over-hero`. On other routes `data-over-hero` is false.
   - Scroll direction (<1024 px only): `rAF`-throttled `scroll` listener sets `data-hidden` when `y > 120 && dy > 8`, and clears it when `dy < -8`.
   - `header[data-hidden="true"] { transform: translateY(-100%) }` with `transition: transform 240ms var(--ease-out), background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease`. `@media (min-width:1024px)` never hides. Under RM: no transform.
   - Over the hero: `bg-transparent border-transparent text-fg-inv-1`, logo `raga-logo-on-dark.png`. Otherwise `bg-raga-ivory/95 backdrop-blur-md border-b border-line`.
   - The header becomes `fixed inset-x-0 top-0` on the home page only (so the hero video sits under it). Other pages keep `sticky`. Expose `--header-h: 72px` on `:root`.
8. (P3, optional) A-03 sliding active indicator: one absolutely positioned bar inside the `<nav>`, moved with `transform: translateX(var(--x)); width: var(--w)`, 260 ms `--ease-in-out`, values set from the active link's `offsetLeft/offsetWidth` in a `useLayoutEffect` on `location.pathname`.

**Steps**
1. Create `src/hooks/useHeaderState.ts` (IO for `#hero-end`, scroll direction, `matchMedia('(min-width:1024px)')`).
2. Rewrite `Navbar.tsx` per the target (desktop and mobile). Use a `useRef<HTMLDialogElement>`, with `open()` → `showModal()` and `close()` → `close()`. A `useEffect` on `location.pathname` closes it.
3. Add the `.menu-sheet` CSS to `index.css` under `@layer components`.
4. Add the `#hero-end` sentinel to `HeroSection.tsx` (inside the section, absolutely positioned).
5. Update `navigationLinks` in `src/data/navigation.ts` (remove Home, rename the label).

**Boundaries:** don't change routes. Don't touch the Footer (plan 020).

**Verification**
- 768, 820, 900, 1000 px: the logo is visible, a single-row header, the hamburger is shown. 1024 and 1440 px: 5 links + CTA on one line, nothing wraps.
- Mobile menu: opens with a slide and fade; Tab cycles only inside it; Esc closes; tapping the backdrop closes; focus returns to the toggle; the page behind doesn't scroll; tapping a link navigates and closes.
- Home: the header is transparent over the video, then turns solid after the hero. On a phone, scrolling down hides it and scrolling up shows it.
- RM on: no slide, opacity only.
- **Done when:** the §13 harness shows no overflow at all widths and `nav-768.png` has the logo visible.

---

#### 002 — Contact: a single honest WhatsApp submit, no data loss, no dev copy
- **Status:** 002a DONE · 002b DONE · 002a notes: the plan's `window.open(url, '_blank', 'noopener')` always returns `null` (spec), so blocked-popup detection opens without the feature and sets `win.opener = null`; the detail-page line uses the plan's suggested wording (owner may prefer deleting it); 002b: the hotel line in the brief now carries the variant name ("Premium") instead of "Premium / 4-star superior"; the toast gets a `line-inv` hairline so it separates from the ink footer · **Split (approved, session 1):** **002a** = message builder fields, dev-copy removal, one validated submit, month select, destination select, success panel, `Field`/`Select`/`TextArea` primitives. **002b** = adults/children `Stepper`, comfort `SegmentedRadio`, budget ranges, notes counter, A-30 toast, A-31 check draw · **Severity:** P1 · **Area:** states / forms / copy
- **Findings:** F-02, F-03, F-04, F-19 (+ A-30, A-31) · **Depends on:** 007 is nice-to-have (Button) · **Scope:** 3 files, ~280 lines

**Problem**
```ts
// src/utils/whatsapp.ts:5-13: no email/phone in the input type, so the email is dropped
type GeneralTripEnquiryInput = { name?; destination?; travelMonth?; travelers?; hotelPreference?; budget?; notes? };
```
```tsx
// src/pages/ContactPage.tsx:195 (shown to customers)
Continue to WhatsApp to send this travel brief to RAGA International. No backend submission has been added yet.
// src/pages/PackageDetailPage.tsx:224 (shown to customers)
A visual preview of the destination style. Final hotel and activity images can be connected through a CMS later.
```

**Target**
- `GeneralTripEnquiryInput` gains `email?: string; phone?: string; from?: string; adults?: number; children?: number`. Message lines in order: Name, Phone, Email, From, Destination, Travel month, Travellers (`2 adults, 1 child`), Hotel preference, Budget, Notes. Keep the existing first line.
- Form fields and validation as in §6.18. Required: `name`, plus either `destination` or `notes`. Errors: `Please add your name.` / `Pick a destination or tell us about the trip in Notes.`
- Submit handler:
```ts
const onSubmit = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const errs = validate(form);
  setErrors(errs);
  if (Object.keys(errs).length) { formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return; }
  const url = getGeneralTripPlanningWhatsAppUrl(toEnquiry(form));
  const win = window.open(url, '_blank', 'noopener');
  setSent({ url, blocked: !win });
};
```
- After submit: replace the form body with a success panel: an animated check (A-31), "Your brief is ready in WhatsApp.", "If WhatsApp didn't open, **tap here**" (a link to `url`), plus `Edit brief` (restores the form with values kept) and `Plan another trip` (resets). Toast (A-30) via a tiny local `<Toast>` component (fixed bottom-centre, `role="status"`).
- Month options: `Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1))` formatted with `toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })`, plus `Flexible`.
- Detail page line 224 becomes: `Moments from {item.destination}. Your final hotel and activity photos come with the quote.` (Confirm wording with the owner; it may simply be deleted.)

**Steps**
1. Extend `whatsapp.ts` (add fields; keep the existing callers working: every new field is optional).
2. Rebuild `ContactPage.tsx` (left info column, form, success state). Extract `Field`, `Select`, `Stepper` and `SegmentedRadio` into `src/components/forms/` (they're reused by the hero widget in 010).
3. Delete the dev copy in `PackageDetailPage.tsx:223-225`.

**Boundaries:** no backend. Don't change `getPackageWhatsAppUrl` / `getVariantWhatsAppUrl`.

**Verification**
- Submit empty: two inline errors appear, focus lands on Name, and the screen reader announces "Please add your name." (via `aria-describedby`).
- Fill name + email + destination → WhatsApp opens; the decoded message contains `Email: …` (check `decodeURIComponent` of the URL in the console).
- With a popup blocker on, the success panel shows a working "tap here" link.
- 375 px: steppers are 44 px; the segmented radio wraps to 2×2; the submit button is full width.
- **Done when:** no customer-visible text mentions backend, CMS or "later".

---

#### 003 — Honest labels and data-driven numbers
- **Status:** DONE (session 1) · Notes: the detail aside says "Popular choice" (the site's existing Standard badge) instead of the plan's "Most booked", which is a booking-stats claim with no source; owner can confirm "Most booked". Q4 ("Verified travel partner") and Q5 (Google rating) stay open with `TODO(owner)` markers in `HeroSection.tsx`, `homeContent.ts` and `site.ts` (`googleRating`). `destinationCount` counts distinct `country` values (5). The card's WhatsApp button still wraps at 1440 (F-06, plan 012) · **Severity:** P2 (contains P1 F-07) · **Area:** copy / states
- **Findings:** F-07, F-08, F-09, F-10, F-11, F-45 · **Depends on:** none · **Scope:** 6 files, ~120 lines

**Steps**
1. Add `src/utils/stats.ts`:
```ts
import { travelPackages } from '@/data/packages';
import { testimonials } from '@/data/testimonials';
export const tripCount = travelPackages.length;                                        // 6
export const pricePlanCount = travelPackages.reduce((n, p) => n + p.variants.length, 0); // 24
export const destinationCount = new Set(travelPackages.map((p) => p.country)).size;
export const reviewCount = testimonials.length;
export const lowestPrice = Math.min(...travelPackages.flatMap((p) => p.variants.map((v) => v.discountedPrice ?? v.actualPrice ?? Infinity)));
```
   Replace `HeroSection.tsx:79-81` ("6", "20+") and `PackagesPage.tsx:82-96` ("6" Destinations) with these. (Both blocks are removed later in 010/013; do this now so nothing lies in the meantime.)
2. `PackageCard.tsx:91-93`: label "Check Availability" → "View trip" (the secondary button keeps linking to detail). `:101` "Get Best Price" → "Get price on WhatsApp".
3. `PackageDetailPage.tsx:95`: delete the "Popular this season" eyebrow; render `{selectedVariant.variantName === 'Standard' ? 'Most booked' : 'Selected comfort level'}`. `:118` "Check Availability" → "Get price on WhatsApp".
4. `PackagesPage.tsx:11`: `const travelTypeFilters = (['Domestic','International','Group','Honeymoon'] as const).filter(t => travelPackages.some(p => getTravelKinds(p).includes(t)));`
5. Rating summary (`TestimonialsSection.tsx:31-36`, `ReviewsPage.tsx:30-35`): until the owner provides the real Google rating, render `{reviewCount} five-star reviews shown · read them all on Google`, and drop the computed average. Add an `googleRating?: { value: number; count: number }` field in `siteConfig` for when it's provided, and render `★ {value} on Google · {count} reviews` when present.
6. "Verified travel partner" (`homeContent.ts:47`, `HeroSection.tsx:52`): leave it until the owner answers §11 Q4. If unverifiable, replace it with "Since 2012".

**Verification:** grep for `20+`, `"6"`, `Popular this season` and `Check Availability`: none remain. The Domestic chip is absent. The reviews box no longer shows "5.0".

---

#### 004 — App shell: h1s, skip link, error boundary, suspense, scroll, sticky
- **Status:** DONE (session 1) · Notes: F-16's root cause is fixed (`main` is `overflow-x: clip`), but the detail aside still doesn't stick: it lives inside the detail hero `<section className="relative overflow-hidden">` in an `lg:items-end` grid, so it has no room to travel. Left for 014's price rail (outside 004's boundaries). The top-level route also uses `RouteError`, so a layout crash no longer shows "404". `RouteFocus` guards on the previous pathname (a first-render flag broke under StrictMode and stole the skip link's first Tab) · **Severity:** P1 · **Area:** a11y / states
- **Findings:** F-13, F-14, F-15, F-16, F-21, F-23 (+ an interim F-05 quick fix) · **Depends on:** none · **Scope:** 8 files, ~160 lines

**Steps**
1. `SectionHeading.tsx`: add a prop `as?: 'h1' | 'h2'` (default `'h2'`) and render `const Tag = as;`. Use `as="h1"` in `GalleryPage.tsx:48`, `ReviewsPage.tsx:19`, `AboutPage.tsx:14` and `FaqSection` (only when `!preview`).
2. `AppLayout.tsx`:
```tsx
<a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-dialog focus:rounded-full focus:bg-raga-pine focus:px-5 focus:py-3 focus:text-raga-ivory">Skip to content</a>
…
<main id="main" tabIndex={-1} className="min-h-[60svh] overflow-x-clip focus:outline-none">
  <Suspense fallback={<RouteProgress />}><Outlet /></Suspense>
</main>
```
   `overflow-x-clip` replaces `overflow-hidden` (F-16): clip doesn't create a scroll container, so `sticky` works.
3. `RouteProgress.tsx`: `<div role="progressbar" aria-label="Loading page" className="fixed inset-x-0 top-0 z-dialog h-0.5 origin-left animate-[route-progress_800ms_var(--ease-out)_forwards] bg-raga-pine" />` with keyframes `route-progress { from { transform: scaleX(0) } to { transform: scaleX(.8) } }`.
4. `index.css`: delete `scroll-behavior: smooth` from `html` (`:16-19`). Add `html { scrollbar-gutter: stable; }`.
5. `src/components/layout/RouteFocus.tsx` (rendered in AppLayout): on `location.pathname` change (skip the first render), focus `#main` and set the live-region text to `document.title`.
6. Router: create `src/pages/RouteError.tsx`, and set `errorElement: <RouteError />` on the **child routes' parent** by moving it to a pathless layout child, so the layout stays mounted:
```tsx
{ path: '/', element: <AppLayout />, children: [{ errorElement: <RouteError />, children: [ /* existing routes */ ] }] }
```
7. Interim lightbox fix (until 015): when it opens, focus the close button; on close, restore focus to the opener (store `document.activeElement` in a ref).

**Verification:** the §13 harness reports `h1s != null` for all 9 routes. Pressing Tab on load reveals the skip link. Navigating from the footer no longer smooth-scrolls. Throwing in a page component (temporarily) shows the error inside the layout. The detail aside sticks on desktop.

---

### Phase B — Foundations

#### 006 — Design tokens, type scale, contrast, fonts
- **Status:** 006a DONE · 006b DONE · 006a notes: `fg.placeholder` token added up front; the header gets `surface-dark` while it's over the hero; the detail price `aside` (light card inside the dark hero) resets `--focus` to pine; `PackageDetailPage.tsx:195` (pine itinerary card) also gets `surface-dark`. Contrast re-run: all text tokens ≥4.5:1, focus 11.4:1 (pine/linen) and 7.5–10.7:1 (amber/pine, ink). 006b notes: done by a repeatable script (session scratchpad `sweep006b.py`); light-on-dark borders (`raga-linen|ivory|white /12–20`) map to `border-line-inv`; non-text opacities that weren't multiples of 5 keep their exact value as arbitrary modifiers (`bg-white/[0.14]`, `opacity-[0.44]`) so nothing shifts; `/80` (added in session 1) maps to `fg-2`/`fg-inv-2`. `Button.tsx`'s `tracking-[0.01em]` is left for 007 · **Severity:** P1 · **Area:** system
- **Findings:** F-20, F-22, F-24, F-37, F-38, F-44, F-47 (partial), F-59 · **Depends on:** none · **Scope:** `tailwind.config.ts`, `index.css`, `index.html`, plus a sweep of ~35 files (mechanical). Split into **006a** (tokens + config) and **006b** (sweep).

**006a steps**
1. Add the `:root` variables from §3.1 and §3.2 to `src/styles/index.css` (top of `@layer base`). Replace the raw hex at `:8-9,32,55-56` with variables.
2. `tailwind.config.ts`:
   - `future: { hoverOnlyWhenSupported: true }`
   - `colors.fg`, `colors['fg-inv']`, `colors.line` (§3.1)
   - `fontSize` (§3.3), `spacing.section`, `borderRadius.card/control`, `boxShadow.raised/floating` (keep the old shadow names temporarily, aliased to `raised`)
   - `transitionTimingFunction`, `transitionDuration`, `zIndex` (§3.2)
   - Remove the `soft-pulse` keyframe and animation (and its usage in `FloatingWhatsAppButton.tsx:14`).
3. `.focus-ring` → `@apply focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]` (drop `focus:outline-none` + ring). Add `.surface-dark { --focus: var(--raga-amber); color: var(--fg-inv-1); }` and apply it to every pine/ink section root (`HomeExperienceSections.tsx:114`, `FounderSection.tsx:6`, `ContactCtaSection.tsx:21`, `PackageDetailPage.tsx:59,287`, `Footer.tsx:10`, `HeroSection.tsx:16`).
4. Fonts: delete `index.css:1`; add the §3.5 `<link>`s to `index.html`.
5. `.section-shell` → `padding-block: theme('spacing.section')`. Delete the `body` radial gradients and use `background: var(--raga-linen)`.

**006b steps (sweep)**: use the replacement map in §3.1:
- `text-raga-ink/(82|76|74|72|70|68|66|64)` → `text-fg-2`
- `text-raga-ink/(62|60|56|55|52|50|48|45|42)` → `text-fg-3`
- `placeholder:text-raga-ink/(35|38)` → `placeholder:text-[#6a6f69]` (add as a `fg.placeholder` token)
- `text-raga-(ivory|linen)/(84|82|78|76|72|70)` and `text-white/(82|78|76)` → `text-fg-inv-2`; `/(68|64|62|60|45)` → `text-fg-inv-3`
- `border-raga-ink/(8|10|12)` → `border-line`; `/(18|20)` → `border-line-strong`
- `font-extrabold` → `font-semibold` (buttons, chips) or `font-bold` (prices)
- `tracking-[0.2x–0.3x em]` → `text-eyebrow` (which includes 0.16em); `tracking-[0.08–0.18em]` on chips → `text-chip`
- Headings: h1 → `text-display-l` (hero `text-display-xl`), section h2 → `text-display-m`, card h3 → `text-display-s`; remove the `text-[2.7rem]`.
- Then delete `fullOpacityScale` and check the build output CSS still includes every class (grep the dist CSS for `fg-3`).

**Verification**
- [calc] Re-run the contrast script (§13): every text token ≥4.5:1 on its surface; focus ≥3:1.
- `grep -rE "raga-ink/[0-9]+" src | grep text-` returns nothing.
- Visual: headings look the same or better at all widths; no element lost its colour (compare §13 screenshots before and after).

---

#### 007 — Button system + CTA vocabulary + external-link labelling
- **Status:** DONE (session 2) · Notes: ESLint gets `no-unused-vars: { ignoreRestSiblings: true }` for §4.4's omit-by-destructure. Trust CTA is `primary` (it's still on ivory; switch to `accent` when 011 moves it onto pine). The package card's two buttons are stacked, WhatsApp first, because `whitespace-nowrap` labels don't fit side by side at 1440 (012 replaces the card). The detail-page CTAs and card buttons were converted to `<Button>` now (labels per §4.2), so `grep 'inline-flex min-h-12'` is 0. Left on purpose: the FAB ("Plan My Trip", hand-rolled; plan 020) and the unused `PricingCtaSection` ("Request quote"; deleted in 026). The skip link now uses `.focus-ring`. Verified: tabbing Home, 44/45 stops pine or amber (the 45th was the skip link, fixed); press → `scale(0.97)`; no button overflows its container on any route at 375/1440 · **Severity:** P1 · **Area:** system / a11y / copy
- **Findings:** F-07, F-28 (partial), F-29, F-53, M-05 · **Depends on:** 006 · **Scope:** ~18 files, ~250 lines

**Steps**
1. Replace `src/components/common/Button.tsx` with §4.4.
2. Replace every hand-rolled anchor button with `<Button>`, using the §4.2 vocabulary:

   | File:line | Current | New |
   | --- | --- | --- |
   | `HeroSection.tsx:62-64` | Check Package Prices | `See all trips` onDark lg + ArrowRight |
   | `HeroSection.tsx:65-73` | Plan My Trip (hand-rolled) | `Plan on WhatsApp` accent lg external |
   | `TrustSection.tsx:55-63` | Plan My Trip | `Plan on WhatsApp` accent (on pine after 011) |
   | `ContactCtaSection.tsx:27-35` | Enquire on WhatsApp (no focus ring) | `Plan on WhatsApp` accent lg |
   | `HomeExperienceSections.tsx:79,139-148,210` | Compare Packages / Plan My Custom Trip / View Full Gallery | `See all trips` / `Plan on WhatsApp` / `Open the gallery` ghost |
   | `TestimonialsSection.tsx:70` | Read All Reviews | `Read all reviews` ghost |
   | `PackageCard.tsx:91-102` | Check Availability / Get Best Price | handled in 012 |
   | `PackageDetailPage.tsx:76-87,111-119,297-305` | Get Best Price ×2 / Compare Packages / Check Availability | handled in 014 (do the labels now) |
   | `ContactPage.tsx:201-210` | Prepare My Quote / Enquire on WhatsApp | handled in 002 |
   | `NotFoundPage.tsx:17` | Return home | `Back to home` + `See all trips` |
   | `PricingCtaSection.tsx` | (unused) | delete in 026 |
3. Inline text links (`View on Google`, `Follow on Instagram`, footer links): add `inline-flex min-h-11 items-center` and `externalLabel` where external.

**Verification:** `grep -rn 'inline-flex min-h-12' src` → 0. Tab through Home: every button shows a pine (light) or amber (dark) outline, never the browser default. On touch emulation, hover lifts never stick. Pressing scales down slightly.

---

#### 008 — Primitives: Eyebrow rule, Chip, TicketCard shell, Stat, Section
- **Status:** DONE (session 2) · Notes: `useCountUp` lives in `src/hooks/`; it renders the real value first and resets to 0 in a layout effect, so prerender/RM always show the true number with no flash. `.ticket` also sets `color: var(--fg-1)` and a pine `--focus` (it's a light card even inside `.surface-dark`). `Section tone="ivory"` sets `--notch-bg`. Dark-context colours use the `[.surface-dark_&]:` variant. `SectionHeading` is not migrated yet (callers move to `Heading` in 011–019). Dev-only preview at `/__ui` (`src/pages/UiPreview.tsx`), excluded from production builds (verified); delete in 026 · **Severity:** P2 · **Area:** system / slop
- **Findings:** F-30 (foundation) · **Depends on:** 006 · **Scope:** 5 new files, ~200 lines

**Create in `src/components/ui/`:**
- `Section.tsx`: `<section className={cx('section-shell', tone==='dark' && 'surface-dark bg-raga-pine', tone==='ivory' && 'bg-raga-ivory')}>` + `<Container>`. Tones: `linen | ivory | dark`.
- `Heading.tsx` (replaces SectionHeading): `{ as, eyebrow?, title, lede?, align, action? }`. **Eyebrow renders only if passed**, styled `text-eyebrow uppercase font-semibold text-fg-rust` (dark: `text-raga-amber`). `action` renders on the right at `sm:` and up (e.g. a "See all trips" link).
- `Chip.tsx`: `text-chip uppercase font-semibold rounded-full px-3 h-7 inline-flex items-center` with variants `onImage` (ivory/90 + fg-1), `muted` (sand + pine), `outline`.
- `Ticket.tsx`: a shell with the perforation row:
```css
.ticket { position: relative; background: var(--raga-ivory); border: 1px solid var(--line); border-radius: 1.25rem; }
.ticket-perf { position: relative; height: 0; border-top: 2px dashed var(--line-strong); margin-inline: 14px; }
.ticket-perf::before, .ticket-perf::after { content: ''; position: absolute; top: -13px; width: 24px; height: 24px;
  border-radius: 9999px; background: var(--notch-bg, var(--raga-linen)); border: 1px solid var(--line); }
.ticket-perf::before { left: -27px; clip-path: inset(0 0 0 50%); }
.ticket-perf::after  { right: -27px; clip-path: inset(0 50% 0 0); }
.surface-dark .ticket { --notch-bg: var(--raga-pine); }
```
  (`--notch-bg` must equal the section background; set it per section.)
- `Stat.tsx`: `{ value: number; suffix?: string; label: string; countUp?: boolean }`. Count-up per A-11 via `useCountUp(value, { duration: 1200 })` (rAF; respects RM; starts on IO 50%). Renders `<span aria-hidden>{display}</span><span className="sr-only">{value}{suffix} {label}</span>`.
- `formatINR` in `src/utils/format.ts`.

**Verification:** a scratch route `/__ui` (removed before merge, or `import.meta.env.DEV` only) shows each primitive on linen, ivory and pine at 375 and 1440.

---

### Phase C — Motion foundation

#### 009 — Motion system: `<Reveal>`, delete the bad motion, gentle reduced-motion
- **Status:** DONE (session 2) · Notes: **`<Reveal>` deviates from the step's code**: with `threshold: 0.15` alone, the featured-packages section (6,297 px tall at 375) can never be 15% visible, so it would stay hidden. It now reveals at 15% of the element *or* 15% of the viewport, with thresholds every 5%. Ad-hoc card lifts (gallery thumbs, social-proof tiles, destination tiles, detail gallery) also use `.card-lift`; the detail variant buttons lose their lift (colour feedback only, like M-05). The FAQ `+` keeps its rotate (200 ms ease-out, `motion-safe:` only) until 018. Generic `transition`/`duration-300` → explicit `transition-colors duration-fast` (F-47). Left for later plans: FAB lift (020) and the unused `PricingCtaSection` (026). Step 6 was already superseded by 023. Verified at 375/1440, RM on/off, all 8 routes: below-fold sections start hidden and none stay hidden after scrolling; RM = 0.2 s fade, no transform; card hover = −4 px + shadow layer · **Severity:** P1 · **Area:** motion / performance
- **Findings:** F-25, F-46, F-47, F-48, M-01–M-07, M-10 · **Depends on:** 006 · **Scope:** ~16 files, ~180 lines

**Steps**
1. `src/components/motion/Reveal.tsx`:
```tsx
import { type ElementType, type ReactNode, useEffect, useRef, useState } from 'react';
type Props = { as?: ElementType; children: ReactNode; className?: string; stagger?: boolean };
export function Reveal({ as: Tag = 'div', children, className = '', stagger = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref} data-reveal={shown ? 'in' : 'out'} data-stagger={stagger || undefined} className={className}>{children}</Tag>;
}
```
```css
[data-reveal] { transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out); }
[data-reveal='out'] { opacity: 0; transform: translateY(24px); }
[data-reveal][data-stagger] > * { transition: inherit; transition-delay: calc(min(var(--i, 0), 5) * 60ms); }
[data-reveal='out'][data-stagger] > * { opacity: 0; transform: translateY(16px); }
[data-reveal='out'][data-stagger] { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  [data-reveal], [data-reveal] > * { transform: none !important; transition-duration: 200ms !important; transition-delay: 0ms !important; }
}
/* no-JS / print safety */
@media print { [data-reveal] { opacity: 1 !important; transform: none !important; } }
```
   Children set `style={{ '--i': index } as CSSProperties}`. The hero is **not** wrapped (it has its own A-05).
2. Replace all 12 `reveal-section` usages with `<Reveal>` (the list from `grep -rn reveal-section src`), except the hero and the mobile menu (handled elsewhere). Delete `.reveal-section` and the `section-rise` keyframes. Delete `src/hooks/useReveal.ts`.
3. `.premium-card` → rename to `.card-lift`:
```css
.card-lift { position: relative; transition: transform 220ms var(--ease-out), border-color 160ms ease; }
.card-lift::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: 0 1px 2px rgb(17 23 20 / .06), 0 18px 40px -18px rgb(17 23 20 / .28); opacity: 0; transition: opacity 220ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) {
  .card-lift:hover { transform: translateY(-4px); border-color: rgb(20 56 47 / .25); }
  .card-lift:hover::after { opacity: 1; }
}
```
   Remove `will-change`, `translateZ(0)` and `backface-visibility`.
4. `.image-zoom` → `transition: transform 600ms var(--ease-out); @media (hover:hover) and (pointer:fine) { .group:hover .image-zoom { transform: scale(1.04) } }`.
5. Replace the global RM block (`index.css:102-110`) with: `@media (prefers-reduced-motion: reduce) { html:focus-within { scroll-behavior: auto } }` plus the per-component RM rules in this plan and others.
6. `usePausedOnReducedMotion`: listen for `change` on the media query (`mq.addEventListener('change', …)`) and pause/play accordingly (superseded by `useSmartVideo` in 023).

**Verification:** load Home and scroll slowly; each section fades up as it enters, and nothing animates offscreen (DevTools → Animations panel shows each animation's start when its section reaches 15% visibility). Scroll fast to the bottom: no stacking jank. Performance panel: no long "Recalculate style" from `will-change`. RM on: sections just fade (200 ms).

---

### Phase D — Revamp by surface

#### 010 — Cinematic hero + boarding-pass quick enquiry
- **Status:** DONE, ✋ signed off by owner 2026-12-02 (session 3) · Notes: **overlay stops changed from §6.2 for contrast.** Measured against the brightest 10% of five video frames, the plan's overlay left the lede at 1.84:1 (375) and 3.56:1 (1440). Now: mobile `.35 0% / .2 25% / .65 50% / .85 100%`, desktop `.88 0% / .65 45% / .1 100%`, lede `fg-inv-1` → lede ≥6.04:1, h1 ≥7.61:1. Headline is plan 025's proposal (`TODO(owner)` Q9); widget footnote uses the Q6 fallback. Hero eyebrow dropped (§6.2's content list has none). Widget uses Select for travellers (1–19, 20+; 0–10) and the builder's `from/adults/children`. Phone sheet has its own title row and a light context (`--focus` pine, ivory notches). `:where(.surface-dark) .ticket` so utilities can override `--notch-bg`. `Ticket` now passes props through. `useHeaderState` starts transparent on a fresh home load (no solid→clear fade). Proof bar: `guestCount`/`foundedYear` added to `founder.ts` (numeric forms of existing claims). Verified: 375×667 h1 = 2 lines, CTAs end at 483/551/619 px; RM runs no hero animations; sheet focus/Esc/backdrop/scroll-lock; both briefs decode correctly · **Severity:** P2 · **Area:** visual / motion / conversion
- **Findings:** F-35 (+ A-05–A-08), part of F-55 · **Depends on:** 001, 002 (form primitives), 006, 007, 008 · **Scope:** 3–4 files, ~300 lines
- **Checkpoint:** after this plan, take 375 and 1440 screenshots and **get owner sign-off on the direction** before 011–020.

**Steps**
1. Structure: `<section className="surface-dark relative isolate min-h-[100svh] overflow-clip bg-raga-forest">`, the video layer, the single overlay (§6.2), then the content grid `lg:grid-cols-[1fr_420px] items-end lg:items-center gap-12 pb-12 pt-[calc(var(--header-h)+48px)]`.
2. Headline markup for A-05:
```tsx
<h1 className="text-display-xl font-display font-semibold text-fg-inv-1">
  {['Holidays planned', 'before you pack.'].map((line, i) => (
    <span key={i} className="block overflow-clip pb-[0.08em]">
      <span className="hero-line block" style={{ '--i': i } as CSSProperties}>{line}</span>
    </span>
  ))}
</h1>
```
```css
.hero-line { animation: hero-line var(--dur-hero) var(--ease-out) both; animation-delay: calc(var(--i) * 90ms + 120ms); }
@keyframes hero-line { from { transform: translateY(105%); } to { transform: none; } }
.hero-fade { animation: hero-fade 520ms var(--ease-out) both; animation-delay: var(--d, 280ms); }
@keyframes hero-fade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .hero-line, .hero-fade { animation: none; } }
```
   (Keyframes are acceptable here: it runs once on load and isn't interruptible UI.)
3. Lede + CTAs (`hero-fade`, `--d: 280ms` / `360ms`). The boarding-pass widget (`hero-fade`, `--d: 420ms`) is a `<form>` using the 002 primitives in a `Ticket` with `--notch-bg: transparent` (over video use `bg-raga-ivory/95 backdrop-blur-md` — the one justified glass, because it floats over moving media).
4. Mobile (<1024): the widget is hidden; a third full-width `secondary onDark` button "Start your trip brief" opens a bottom-sheet `<dialog>` (reuse the `.menu-sheet` pattern, anchored to the bottom: `inset: auto 0 0 0`, `translateY(100%)→0`, 280 ms `--ease-drawer`) containing the same widget.
5. Video: `<video muted playsInline loop preload="metadata" poster=…>` driven by `useSmartVideo` (023; until then keep `usePausedOnReducedMotion` but switch to `preload="metadata"`). A-06: the video starts at `opacity:0` and gets `data-playing` on the `playing` event → `opacity:1` (`transition: opacity 600ms ease`).
6. (P3) A-07 scroll fade, `@supports (animation-timeline: view())`:
```css
@supports (animation-timeline: view()) {
  .hero-content { animation: hero-out linear both; animation-timeline: view(); animation-range: exit 0% exit 60%; }
  @keyframes hero-out { to { opacity: 0; transform: translateY(-40px); } }
}
@media (prefers-reduced-motion: reduce) { .hero-content { animation: none; } }
```
7. Delete the chips, note line, stat tiles, gold radial and linen fade.
8. Add the proof bar directly under the hero (`Section tone="ivory"`, `py-6`): 4 inline items separated by 1 px `line` dividers, `Stat` with count-up for 10,000+, "Since 2012", "24/7 on-trip support", and the Google reviews line from 003.

**Verification:** at 375×667 the h1 is ≤3 lines and both CTAs are visible without scrolling. At 1440 the headline lines rise in sequence and the widget arrives last. Toggle RM: everything is static and present. Network panel on a mobile profile: the video isn't downloaded before `loadedmetadata`; Save-Data shows the poster only (after 023). The widget submits a correct WhatsApp brief.

---

#### 011 — Home narrative restructure, route map, trust story
- **Status:** 011a DONE · 011b DONE · 011a notes: Home at 375 = 8,760 px (was 21,749); no image repeats. `FaqList` (hairline `<details>`, two-bar `+`, A-23 `::details-content` ease) built here for the final CTA and reused by 018. `CtaTicket` (pine ticket) backs both `FinalCta` and the restyled `ContactCtaSection` (no sand wrapper; eyebrow prop dropped). Ghost buttons turn amber inside `.surface-dark`. Display numerals use `lining-nums` (Cormorant's default old-style figures read "01" as "oı"). `TestimonialsSection` stays in the reviews slot until 016; `FaqSection` (FAQ page) until 018. Deleted: `HomeExperienceSections.tsx`, `TrustSection.tsx`, `whyChooseItems`, `trustBadges` (and its Q4 TODO; the claim is gone from the site). 011b notes: pins are HTML `<Link>`s positioned over the SVG by the same projection (percent coordinates) instead of `<a>` inside the SVG, giving real 44 px targets, the shared focus ring and crisp labels; the SVG only draws arcs (`role=img` + `<title>`). Labels show name + lowest price (no thumbnail tooltip). Under 768 px the pins are dots and a 2-column link list sits below. `.route-pin` animates `scale` (not `transform`) so it doesn't fight the centring translate. The map wrapper skips the generic reveal fade so the draw is visible · **Severity:** P1 · **Area:** slop / layout / motion
- **Findings:** F-30, F-31 (+ A-10–A-13) · **Depends on:** 008, 009, 010, 012 (cards) · **Scope:** split **011a** (order, merges, how-it-works, final CTA) and **011b** (route map), ~300 lines each

**011a steps**
1. `HomePage.tsx` order: `Hero` → `ProofBar` → `FeaturedTrips` (012) → `RouteMap` (011b) → `HowItWorks` → `TrustStory` → `ReviewsRail` (016) → `RealTripsStrip` → `FinalCta`.
2. `HowItWorks.tsx`: 3 steps (copy in §6.6), `grid lg:grid-cols-3`. Each step: a number `text-display-l font-display text-fg-gold`, title `text-display-s`, body `text-fg-2`. A dashed SVG connector between steps on lg (`stroke-dasharray: 4 6`, `stroke: var(--line-strong)`). `<Reveal stagger>`.
3. `TrustStory.tsx` = TrustSection + founder teaser (§6.3) in `Section tone="dark"`. Delete `TrustSection.tsx`. Keep `FounderSection.tsx` for About only.
4. `FinalCta.tsx` (§6.8). Replace `CustomTripsCtaSection` and the Home `ContactCtaSection`. Other pages use `ContactCtaSection`, restyled as the single pine ticket card (no sand wrapper).
5. Delete `WhyChooseSection`, `PopularDestinationsSection`, the trust-badge strip and `SocialProofSection` (replaced by `RealTripsStrip`: a horizontal rail, `snap-x snap-mandatory overflow-x-auto`, items `w-[280px] sm:w-[340px] aspect-[4/5]`, opens the shared Lightbox from 015, or for now links to `/gallery`).

**011b — RouteMap.tsx**
```tsx
const ORIGIN = { x: 208, y: 77, label: 'Rajkot' };
const STOPS = [
  { slug: 'dubai', label: 'Dubai', x: 53, y: 48 },
  { slug: 'bangkok-pattaya', label: 'Bangkok · Pattaya', x: 505, y: 162 },
  { slug: 'phuket-krabi', label: 'Phuket · Krabi', x: 484, y: 221 },
  { slug: 'singapore-malaysia', label: 'Kuala Lumpur', x: 517, y: 269 },
  { slug: 'singapore-cruise', label: 'Singapore · Cruise', x: 538, y: 287 },
  { slug: 'bali', label: 'Bali', x: 652, y: 384 },
];
const arc = (x2: number, y2: number) => {
  const mx = (ORIGIN.x + x2) / 2, my = Math.min(ORIGIN.y, y2) - 60;
  return `M${ORIGIN.x} ${ORIGIN.y} Q${mx} ${my} ${x2} ${y2}`;
};
```
   *(Slugs verified against `src/data/packages.ts` at `accfc33`: phuket-krabi, singapore-malaysia, singapore-cruise, dubai, bangkok-pattaya, bali.)*
   - Paths: `<path d={arc(..)} pathLength={1} className="route-line" style={{'--i': i}} />` over a dashed decorative duplicate.
```css
.route-line { fill: none; stroke: var(--raga-gold); stroke-width: 1.5; stroke-dasharray: 1; stroke-dashoffset: 1; }
@supports (animation-timeline: view()) {
  .route-map .route-line { animation: draw linear both; animation-timeline: view(); animation-range: entry 10% cover 55%; }
}
@supports not (animation-timeline: view()) {
  .route-map[data-reveal='in'] .route-line { transition: stroke-dashoffset 1600ms var(--ease-in-out); transition-delay: calc(var(--i) * 120ms); stroke-dashoffset: 0; }
}
@keyframes draw { to { stroke-dashoffset: 0; } }
.route-pin { transform-box: fill-box; transform-origin: center; opacity: 0; transform: scale(.9); transition: opacity 280ms var(--ease-out), transform 280ms var(--ease-out); transition-delay: calc(var(--i) * 120ms + 1400ms); }
.route-map[data-reveal='in'] .route-pin { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .route-line { stroke-dashoffset: 0 !important; animation: none !important; } .route-pin { opacity: 1; transform: none; transition: none; } }
```
   - Pins are `<a href="/packages/<slug>">` inside the SVG (`<a>` is valid in SVG), each with a `<title>` and a transparent 22-radius hit circle. Visible labels show on ≥768 px. Below 768 px, render a `<ul>` of destination + `formatINR(lowest)` links under the map.
   - Background dot grid via CSS on the wrapper.
   - Heading: "Where we fly you". Lede: "Six routes we know street by street, from Rajkot to Bali."

**Verification:** Home at 375 px is ≤13k px tall (harness). No package image appears twice on Home. The route lines draw as the section scrolls in (Chrome) or once on reveal (Safari/Firefox). Pins are keyboard-focusable with visible focus and correct labels. RM shows a static drawn map.

---

#### 012 — Ticket package card + Featured bento
- **Status:** DONE (session 3) · Notes: images are 16:10 on every card (spec allows it; 4:3 made a /packages card 576 px at 1440, now 529). The feature card's image grows to fill its two-row slot on desktop; on phones it looks like the others (summary and larger title from `lg` only). WhatsApp icon button is 44×44 (not 40) for the touch-target floor. `viewTransition` and the image's `view-transition-name` are left to 021. Heading uses plan 025's "Trips our travellers book most" (Q9 approved). Verified: no wrapped buttons at 375/768/1024/1440; bento has no gaps (feature = two rows + gap); rail counter updates; Tab = title → View trip → WhatsApp · **Severity:** P1 · **Area:** visual / slop
- **Findings:** F-06, F-32, F-33, F-43 (+ A-33) · **Depends on:** 006, 007, 008 · **Scope:** 3 files, ~200 lines

**Steps**
1. Rewrite `PackageCard.tsx` to the §6.5 anatomy using `Ticket`, `Chip` and `formatINR`. Keep the stretched-link pattern (`after:absolute after:inset-0` on the title `Link`), add `viewTransition` (021), and give the image `style={{ viewTransitionName: \`trip-${item.slug}\` }}` (set only on the card the user is navigating from, to avoid duplicate names: see 021).
2. Price block: `lowest = getLowestPriceVariant(item)`; show `formatINR(lowest.discountedPrice ?? lowest.actualPrice)` + "per person". If both exist, add a strike-through `<s className="text-fg-3"><span className="sr-only">was </span>{formatINR(actual)}</s>`.
3. Meta line: `${nightsRange(item)} · ${item.variants.length} comfort levels`, where `nightsRange` parses `"5 nights / 6 days"` → `5–6 nights`.
4. Actions: `<Button href={`/packages/${slug}`} variant="secondary" size="sm" trailingIcon={<ArrowRight size={16}/>}>View trip</Button>` + an icon-only WhatsApp link (40×40, `aria-label={`Get price for ${item.title} on WhatsApp`}`). Both `relative z-10`.
5. Delete: the highlights list, both notes, the variant chips, the "Popular choice" chip and `cursor-pointer`.
6. `FeaturedTrips.tsx` (rename FeaturedPackages): `grid gap-5 md:grid-cols-2 lg:grid-cols-12`. The first card gets `lg:col-span-6 lg:row-span-2` with a `size="feature"` prop (image `aspect-[16/10]`, title `text-display-m`). Others get `lg:col-span-3`. Mobile: `flex snap-x snap-mandatory overflow-x-auto gap-4 -mx-5 px-5` with `w-[85vw] shrink-0 snap-start`, plus an `aria-live` counter updated by IO on cards.

**Verification:** at 1440 nothing wraps in any card button. The card height for a normal item is ≤560 px. 5 featured items fill the bento with no gaps. Hover (desktop) lifts and zooms; touch does nothing on hover. Keyboard: Tab goes title link → View trip → WhatsApp per card.

---

#### 013 — /packages: compact header, sticky filter bar, URL state, FLIP results
- **Status:** DONE (session 4) · Notes: the style chip "Honeymoon" is dropped because the same label is already a category chip (showed twice). Chips snap with matching `scroll-padding` so the first chip isn't under the edge fade. Style chips toggle off on a second tap. A ref guards the URL→field sync so the debounce can't overwrite a keystroke. The empty-state WhatsApp link pre-fills the searched term as the destination. Verified at 375: first card 0.52 screens down (was ~1.9); chips scroll without page overflow; a chip runs 1 view transition, typing runs 0; reload keeps `?category=Beach&q=bali`; Back undoes the chip; removing a filter chip in the empty state works; at 1440 the bar sticks at 72 px with its border · **Severity:** P2 · **Area:** layout / states / motion
- **Findings:** F-17, F-36, F-52 (+ A-16, A-17) · **Depends on:** 004 (overflow-x-clip), 012 · **Scope:** 2 files, ~250 lines

**Steps**
1. Replace `PackagesPage.tsx:62-99` with the compact header (§6.14) using `stats.ts`.
2. State from `useSearchParams()`: `q`, `category` (default `All`), `style` (default `All`). Typing updates with `setSearchParams(next, { replace: true })`, debounced 200 ms. Chips use `replace: false` so Back undoes a filter.
3. Sticky bar: `sticky top-[var(--header-h)] z-sticky -mx-5 border-b border-line bg-raga-linen/95 px-5 py-3 backdrop-blur-md sm:mx-0` (add `data-stuck` via an IO sentinel to show the border only when stuck). Chip row: `flex gap-2 overflow-x-auto snap-x [mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-16px),transparent)] lg:flex-wrap lg:overflow-visible lg:[mask-image:none]`. Chips are `h-10 px-4 rounded-full border text-sm font-medium` with selected `bg-raga-pine text-raga-ivory border-raga-pine` and `aria-pressed`.
4. FLIP (A-16):
```ts
const applyFilter = (next: URLSearchParams) => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { setSearchParams(next); return; }
  document.startViewTransition(() => flushSync(() => setSearchParams(next)));
};
```
   Each card wrapper: `style={{ viewTransitionName: \`card-${item.id}\` }}`. CSS:
```css
::view-transition-group(*) { animation-duration: 300ms; animation-timing-function: var(--ease-in-out); }
::view-transition-new(*):only-child { animation: vt-in 220ms var(--ease-out) both; }
::view-transition-old(*):only-child { animation: vt-out 150ms ease both; }
@keyframes vt-in { from { opacity: 0; transform: scale(.96); } }
@keyframes vt-out { to { opacity: 0; } }
```
   Search typing does **not** use the view transition (it is keyboard-driven and high-frequency).
5. Result count `aria-live="polite"`: "6 trips" / "1 trip" / "No trips".
6. Empty state per §6.14.

**Verification:** at 375 px the first card's top is ≤1.1 screens down. Filters survive a reload and Back. Chips scroll horizontally without page overflow. Changing a chip FLIPs cards smoothly in Chrome and is instant in Firefox. Typing never animates.

---

#### 014 — Package detail: price rail, variant control, sticky bar, timeline
- **Status:** 014a DONE · 014b DONE · 014a notes: **hero gradient strengthened** from §6.15's `0 → .85` to `.1 / .68 @35% / .88 @60% / .92`, breadcrumb ivory, labels `fg-inv-2`. With the plan's values the breadcrumb measured 1.58–3.78:1 and phone labels 2.37:1 over the 6 trip photos; now the worst is 6.13 / 7.29 / 11.17. Standard keeps the existing "Popular choice" wording (gold dot + one caption line under the control), not "Most booked". The price card comes first on phones (aside before content in DOM, placed in column 2 on desktop). Related trips fill with featured ones when fewer than 3 share the country/category. Verified: mouse slides the pill and crossfades the price; arrows/Home move selection + focus instantly (pill transition 0 s); `?variant=` round-trips; the WhatsApp brief carries the selected variant; the rail sticks at 96 px. 014b notes: the booking bar reuses `useFabVisibility` (passed = the price card's CTA is above the viewport; hidden over the closing CTA and footer). **Fixed in that hook:** IntersectionObserver misses a jump from below the fold to above (no intersection change), so the CTA position is read on scroll (rAF) instead; hiders stay on IO. `.brief-sheet` renamed `.bottom-sheet` (trip brief + variant picker). The gallery bento drops the hero image (Dubai: 3 → 2); the lightbox hook-up is 015. `ItinerarySection.tsx` deleted. Verified: inclusions re-animate on change; the compare table highlights the selected column; the timeline line scales 0 → 0.31 → 0.61 → 0.91 while scrolling; dots fill as they pass mid-screen; at 375 the bar is hidden at top, shown after the price card, hidden at the bottom; the sheet updates URL, bar and WhatsApp brief; no FAB on detail · **Severity:** P2 · **Area:** layout / motion / copy
- **Findings:** F-08 (final), F-34 (dedupe), F-39, F-51 (+ A-18–A-22) · **Depends on:** 004, 007, 008, 012 · **Scope:** split **014a** (layout + rail + variant control + URL) and **014b** (inclusions compare, timeline, gallery, sticky bar), ~280 lines each

**014a**
1. Layout: hero (§6.15 #1) → `<Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">` with the left column content and `<aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] self-start">`.
2. `VariantControl.tsx`: a `role="radiogroup"` with 4 `role="radio"` buttons (arrow keys move the selection; roving `tabIndex`). Indicator:
```tsx
const [rect, setRect] = useState<{ x: number; w: number }>();
useLayoutEffect(() => { const el = refs.current[index]; if (el) setRect({ x: el.offsetLeft, w: el.offsetWidth }); }, [index]);
<span aria-hidden className="variant-pill" style={{ transform: `translateX(${rect?.x ?? 0}px)`, width: rect?.w }} />
```
```css
.variant-pill { position: absolute; inset-block: 4px; left: 0; border-radius: 9999px; background: var(--raga-pine);
  transition: transform 260ms var(--ease-in-out), width 260ms var(--ease-in-out); }
.variant-control:has(:focus-visible) .variant-pill { transition: none; } /* keyboard: no animation */
@media (prefers-reduced-motion: reduce) { .variant-pill { transition: none; } }
```
   (Animating `width` here is acceptable: it's a single small absolutely-positioned element; or use `scaleX` on a fixed-width pill if profiling shows cost.)
3. Price (A-19): `<span key={variant.variantName} className="price-swap tabular-nums">` with
```css
.price-swap { animation: price-in 180ms var(--ease-out) both; }
@keyframes price-in { from { opacity: 0; transform: translateY(6px); filter: blur(2px); } }
@media (prefers-reduced-motion: reduce) { .price-swap { animation: price-fade 120ms ease both; } @keyframes price-fade { from { opacity: 0 } } }
```
4. URL: `?variant=budget|standard|premium|luxury` with `setSearchParams(..., { replace: true, preventScrollReset: true })`. Default: `getStartingVariant`.
5. Delete the 3-panel strip, the highlight sparkle cards, the bottom dark CTA and the "Good to know" duplication. Merge into the fact row + a single "Good to know" panel.

**014b**
1. Inclusions compare (A-20): two columns, `<li key={variantName + text} className="incl-in" style={{'--i': i}}>`; `.incl-in { animation: vt-in 200ms var(--ease-out) both; animation-delay: calc(min(var(--i),5) * 30ms) }`. "Compare all 4 levels" `<details>` opens a `<table>` with a `<caption className="sr-only">`, `scope` on headers, and the selected column `bg-raga-pine/5`.
2. Timeline (A-22):
```css
.itinerary { position: relative; }
.itinerary::before { content: ''; position: absolute; left: 11px; top: 12px; bottom: 12px; width: 2px; background: var(--line); }
.itinerary-progress { position: absolute; left: 11px; top: 12px; bottom: 12px; width: 2px; background: var(--raga-gold); transform-origin: top; transform: scaleY(1); }
@supports (animation-timeline: view()) {
  .itinerary-progress { animation: grow linear both; animation-timeline: view(); animation-range: entry 40% exit 60%; }
  @keyframes grow { from { transform: scaleY(0); } }
}
@media (prefers-reduced-motion: reduce) { .itinerary-progress { animation: none; transform: scaleY(1); } }
```
   Day dot: 24 px circle, `bg-raga-ivory border-2 border-line-strong`, number `text-xs font-bold tabular-nums`. When crossing 50% viewport (IO) set `data-passed` → `bg-raga-gold border-raga-gold text-raga-ink` (`transition: background-color 200ms ease, border-color 200ms ease`).
3. Gallery: `item.gallery.filter((src) => src !== item.heroImage)` → bento of up to 3 → opens Lightbox (015). Remove the dev copy (if 002 didn't already).
4. Sticky mobile bar (A-21): `fixed inset-x-0 bottom-0 z-sticky lg:hidden` (z below the dialog). Visible when the hero CTA sentinel is out of view AND the final CTA section is not in view (two IOs). Content: price (tabular) + variant name button (opens a bottom-sheet with VariantControl) + `Get price` accent button. `pb-[calc(12px+env(safe-area-inset-bottom))]`. Add `scroll-padding-bottom: 88px` on `html` while visible so focused elements aren't hidden under it. **Don't render the FAB on this route.**
```css
.booking-bar { transform: translateY(100%); transition: transform 200ms var(--ease-out); }
.booking-bar[data-visible='true'] { transform: none; transition: transform 280ms var(--ease-drawer); }
@media (prefers-reduced-motion: reduce) { .booking-bar { transform: none; opacity: 0; transition: opacity 150ms ease; } .booking-bar[data-visible='true'] { opacity: 1; } }
```

**Verification:** switching variants with a mouse slides the pill and crossfades the price; with arrow keys it moves instantly and announces "Standard, radio, 2 of 4, selected". `?variant=premium` loads Premium. Desktop: the rail sticks while scrolling the itinerary. 375 px: the bottom bar appears after the hero and hides at the final CTA; the WhatsApp message includes the selected variant. The timeline line fills while scrolling (Chrome); static elsewhere.

---

#### 015 — Gallery page + shared Lightbox v2 on `<dialog>`
- **Status:** DONE · Notes: Shared `Lightbox` (`src/components/gallery/Lightbox.tsx` + `useLightbox.ts`) on a modal `<dialog>`, used by /gallery, the home Real-trips strip and the detail gallery. **Deviations:** navigation wraps (counter + wrap reads better than disabled buttons that drop focus), so the rubber-band only applies with a single item; the morph also runs on close when the thumbnail is on screen; `content-visibility` skipped on tiles (12 tiles, and placeholder heights would re-balance the CSS columns while scrolling); `kind` is derived from `video` rather than stored; places are 'Around Singapore', 'Universal Studios', 'Cruise' (every photo is in Singapore, so 'Singapore' alone would overlap). Unmute sits in the top bar. Route Suspense fallback now reserves 100svh: the footer was on screen during first load and then pushed away (CLS 0.32 → 0.0003 on /gallery, /packages, /about). Verified (Chrome): Enter opens with focus on Close, Tab stays inside, ←/→ step with a 120 ms fade, Esc closes and focus returns to the current tile; touch swipe left/right changes item, swipe down closes; arrows never overlap the media at 375; RM: no view transition, no hover preview; video opens muted, Unmute works; filters Videos=4, Cruise=1. · **Severity:** P1 · **Area:** a11y / motion / performance
- **Findings:** F-05, F-26, F-54, F-57 (dims) (+ A-24–A-26) · **Depends on:** 004, 022 (image dims) · **Scope:** 3 files, ~300 lines

**Steps**
1. `src/data/gallery.ts`: add `width` and `height` to each item (from the files: e.g. cavenagh 1920×1440, cruise 1280×960, marina 1200×1600, gardens 1280×960, merlion 1440×1920, US family 1280×960, US globe 1280×720, waterfront 720×1280; video posters from `ffprobe`). Add `kind: 'photo' | 'video'` and `place`.
2. `src/components/gallery/Lightbox.tsx`: `<dialog ref onClose={…} className="lightbox">` with `showModal()`.
   - Layout: a CSS grid with rows `auto 1fr auto` (top bar: counter + close; media; bottom bar: prev · caption · next). On ≥1024 px prev/next are absolutely positioned at the sides, **outside** the media box (`max-width: min(1100px, 100vw - 160px)`).
   - Open: `document.startViewTransition(() => { thumb.style.viewTransitionName = ''; flushSync(() => setIndex(i)); })` with the thumbnail and then the dialog image given `view-transition-name: media-active` in turn. Fallback (no API or RM): dialog fade 200 ms.
   - Swipe: Pointer Events on the media wrapper with `setPointerCapture`, 10 px hysteresis, horizontal 1:1 `translateX`, rubber-band at the ends with `(over*dim*0.55)/(dim+0.55*Math.abs(over))`; release: `|v| > 0.11 px/ms || |dx| > 0.25*width` → go next/prev; vertical down `v > 0.11` → close. Animate the release with WAAPI `el.animate([{transform: current},{transform: target}], {duration: 220, easing: 'cubic-bezier(0.23,1,0.32,1)'})`.
   - Keyboard: ←/→ change with a 120 ms crossfade only; Esc is native.
   - Video: `muted autoPlay playsInline controls` plus a visible "Unmute" button; pause on change and close.
   - Preload neighbours: `useEffect(() => { [index-1, index+1].forEach(i => { const im = new Image(); im.src = items[wrap(i)].src; }) }, [index])`.
   - On close: restore focus to the thumbnail (`thumbRefs[index].focus()`).
```css
.lightbox { width: 100vw; height: 100svh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: transparent; color: var(--fg-inv-1); }
.lightbox::backdrop { background: rgb(15 20 18 / .94); }
.lightbox[open] { animation: lb-in 200ms ease both; }
@keyframes lb-in { from { opacity: 0 } }
::view-transition-group(media-active) { animation-duration: 320ms; animation-timing-function: var(--ease-in-out); }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```
3. `GalleryPage.tsx`: h1 + filter chips (All/Photos/Videos + places), masonry `columns-1 sm:columns-2 lg:columns-3 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid`. Tiles are `<button>` with an `<img width height loading="lazy" decoding="async">`, the caption overlay on hover-capable devices, and the caption below on touch. `content-visibility: auto; contain-intrinsic-size: auto 400px`.
4. A-26 video hover preview: on `pointerenter` (pointerType mouse) start a 250 ms timer, then mount a `<video muted playsInline loop preload="none" src>` over the poster and `play()`; on `pointerleave` clear, `pause()` and unmount.
5. Reuse the Lightbox in `RealTripsStrip` (011) and the detail gallery (014).

**Verification:** keyboard: Enter on a tile opens it; focus is on Close; Tab stays inside; Esc closes and focus returns to the same tile. Touch emulation: swipe changes items and swipe-down closes; arrows never cover the image at 375 px. No CLS: Lighthouse CLS < 0.05 on /gallery. RM: fades only.

---

#### 016 — Reviews: honest summary, home rail, reviews masonry
- **Status:** DONE · Notes: `ReviewCard` + `Stars` + `ReviewSummary` in `src/components/reviews/`; `ReviewsRail` replaces `TestimonialsSection` on home; /reviews rebuilt. Summary shows '7 reviews · all 5★' (the 'all 5★' part is computed, so it disappears if a lower rating is ever added) until `siteConfig.googleRating` is set (Q5). Home heading 'Travellers in their own words' (keeps /reviews' h1 distinct). **Deviations:** the rail's ends are read from scroll position instead of an IO (same result, no extra observers); prev/next use `aria-disabled` so focus isn't dropped at the ends; 'Read more' appears only when the quote is actually clamped (ResizeObserver); the reply label uses the data's author ('Reply from Rohan Pujara, Raga International'); owner replies show on /reviews only. Fixed an `sr-only` span inside the rail escaping the clip (document was 2054 px wide at 375). Verified: stars read '5 out of 5 stars', no average shown, prev disabled at start and next at the end (4 steps at 1440), cards not focusable, buttons hidden <768, /reviews#id lands 88 px from the top (under the header), destination chips derived (Bali, Dubai, Thailand, Singapore & Malaysia, Cruise), no overflow at 375. · **Severity:** P2 · **Area:** visual / a11y
- **Findings:** F-11 (final), F-27 (+ A-32) · **Depends on:** 003, 008 · **Scope:** 3 files, ~200 lines

**Steps**
1. `ReviewCard.tsx`: an initials avatar (`size-10 rounded-full bg-raga-pine text-raga-ivory text-sm font-semibold`), name + destination chip + `timeAgo` (fg-3), stars `role="img" aria-label="5 out of 5 stars"`, a quote with `line-clamp-6` on the home rail (full on `/reviews`), "Translated by Google" note, and the owner reply block (`border-l-2 border-raga-gold pl-4 mt-4`, label "Reply from Rohan, RAGA").
2. `ReviewsRail.tsx` (home): heading row + prev/next `Button size="sm" variant="secondary"` icon buttons (hidden <768, where swiping is natural); the rail `flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-5`; prev/next call `rail.scrollBy({ left: ±cardWidth, behavior: reduce ? 'auto' : 'smooth' })`. Disable at the ends (an IO on the first and last cards).
3. `/reviews`: h1, summary, destination chips (derived), masonry. Each card gets `id={item.id}` for deep links from the home "Read more".

**Verification:** no computed average is visible unless `siteConfig.googleRating` is set. Screen reader: the stars read "5 out of 5 stars". The rail is fully keyboard-reachable (cards aren't focusable; links and buttons are).

---

#### 017 — About page
- **Status:** DONE · Notes: Shipped **without the timeline** (Q7 unanswered; `TODO(owner)` left in `AboutPage.tsx`). h1 'Planning holidays from Rajkot since 2012' (year from `foundedYear`, matching the FAQ), lede = founder bio, editorial split (4:5 portrait with caption + the existing story copy), founder quote as a dark pull-quote section (`display-m` italic), HowItWorks, 4-photo mosaic (4:5 / square alternating) that opens the shared lightbox, ContactCta. `FounderSection.tsx` deleted with the duplicate signature, `founderStats`, `eyebrow` and `signature` (no other users; home stats come from ProofBar/TrustStory). Verified: one h1 at 375 and 1440, mosaic ratios 0.8/1/0.8/1, no overflow. · **Severity:** P2 · **Area:** visual / copy
- **Findings:** F-21 (h1 done in 004), F-42 · **Depends on:** 008, 011 (HowItWorks) · **Scope:** 2 files, ~150 lines
- **Blocked on content:** milestone years and facts from the owner (§11 Q7). Ship without the timeline if not provided. **Never invent milestones.**

**Steps:** h1 + lede, an editorial split (portrait 4:5 + story), the founder quote (from `founderContent.quote`) as a pull-quote in `text-display-m italic`, HowItWorks reused, a 4-photo mosaic from `galleryPhotos.filter(p => p.kind==='photo').slice(0,4)` with `aspect-[4/5]` and `aspect-square` alternating, then ContactCta. Delete `FounderSection.tsx:43`.

---

#### 018 — FAQ accordion
- **Status:** DONE · Notes: /faq now uses the shared `FaqList` (built in 011a with the §018 CSS as `.faq-item`/`.faq-plus`). Two columns on lg with a sticky intro (h1, lede, 'Still unsure?' + Plan on WhatsApp marked `data-primary-cta`, so the floating button appears once it scrolls away on phones). `FaqSection.tsx` deleted (only /faq used it). **Deviation:** under reduced motion the + still turns into × (instantly); before, RM froze it, which hid the open state. Verified: one h1, 6 items, marker hidden (summary is flex), Enter opens with an eased height (161 → 184 px at 80 ms), Space closes, intro sticks at 104 px on 1440 with all answers open, no overflow at 375. · **Severity:** P2 · **Area:** motion / a11y
- **Findings:** F-18, F-50 (+ A-23) · **Depends on:** 006 · **Scope:** 2 files, ~90 lines

**Steps**
```css
:root { interpolate-size: allow-keywords; }
.faq summary { list-style: none; cursor: pointer; }
.faq summary::-webkit-details-marker { display: none; }
.faq details::details-content { block-size: 0; overflow: clip; transition: block-size 260ms var(--ease-out), content-visibility 260ms allow-discrete; }
.faq details[open]::details-content { block-size: auto; }
.faq .faq-icon { transition: transform 200ms var(--ease-out); }
.faq details[open] .faq-icon { transform: rotate(45deg); }
@media (prefers-reduced-motion: reduce) { .faq details::details-content, .faq .faq-icon { transition: none; } }
```
- Markup: a `<div className="faq divide-y divide-line border-y border-line">`; each `<details>` has `<summary className="flex min-h-16 items-center justify-between gap-6 py-5 text-lg font-semibold focus-ring">{q}<span className="faq-icon relative size-4" aria-hidden>` (two 2 px bars)`</span></summary>` and `<div className="pb-6 pr-10 text-fg-2 max-w-[68ch]">{a}</div>`.
- /faq: two columns on `lg` (`[1fr_2fr]`), the left sticky with the h1 and a "Still unsure? Plan on WhatsApp" button.

**Verification:** Chrome 131+ opens smoothly; Safari/Firefox open instantly with no triangle marker; keyboard Enter/Space toggles.

---

#### 019 — Contact page visual pass
- **Status:** DONE · Notes: Left column sticky on lg: h1 'Tell us about your trip' (§6.18), the three reassurance lines as a checked list (existing copy), three 68 px contact rows (40 px pine icon circle, label fg-3, value semibold, chevron), address with 'Open in Google Maps ↗' (uses the existing maps search link). The form is a `.ticket` with the perforation above the submit. Success is a boarding-pass stub: Traveller / Destination / Month from the user's own input ('Not sure yet' / 'Flexible' when blank). Reveal removed from the column (no entrance motion on a form page). Verified at 375 and 1440: one h1, rows 68 px, empty submit focuses Name, valid submit opens WhatsApp and shows the stub with focus on its heading, no overflow. · **Severity:** P2 · **Area:** visual / forms
- **Findings:** (visual remainder of §6.18) · **Depends on:** 002, 006, 008 · **Scope:** 1–2 files, ~120 lines
- **Steps:** the left column as 3 contact rows (`<a>` 64 px, icon in a 40 px pine circle, label `text-sm fg-3`, value `text-base font-semibold`, chevron), the form inside a `Ticket` with the perforation above the submit, inputs per §6.18, and the success panel styled as a "boarding pass issued" stub (traveller name, destination, month as ticket fields). This uses only the user's own input, so nothing is invented.

---

#### 020 — Footer, floating WhatsApp, 404
- **Status:** DONE (session 3) · Notes: the footer top band is a compact "Ready when you are · Plan on WhatsApp" row over the faded wordmark rather than a full pine ticket, because every page already ends with a pine `CtaTicket` directly above (two identical asks back to back). The wordmark is the on-dark PNG (no SVG, Q12). `useFabVisibility`: pages without a `[data-primary-cta]` show the FAB after 75% of a viewport of scrolling; `[data-hide-fab]` on FinalCta, ContactCtaSection and the footer; open dialogs hide it via `body:has(dialog[open])`. The current lightbox isn't a `<dialog>` yet, so it only covers the FAB until 015. `Section` passes extra attributes through. Verified at 375: FAB hidden on load on all 6 pages, shown mid-page on long ones, hidden at the bottom, absent on detail/contact; footer targets all ≥44 px; 404 plane ends at 100% · **Severity:** P2 · **Area:** visual / a11y / motion
- **Findings:** F-28, F-40, F-41 (+ A-29, A-34) · **Depends on:** 006, 007, 022 (logo) · **Scope:** 3 files, ~220 lines

**Steps**
1. Footer per §6.12. Trips column from `travelPackages`. Link rows get `flex min-h-11 items-center` and `hover:underline underline-offset-4`. Bottom bar with a dynamic year and "Back to top" (`window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })`).
2. FAB: a `useFabVisibility()` hook. Visible when `document.querySelector('[data-primary-cta]')` (set on the hero CTAs and page CTAs) is **not** intersecting AND no `[data-hide-fab]` element (final CTA, footer, booking bar) is intersecting AND no `dialog[open]` exists.
```css
.fab { position: fixed; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 45; transform-origin: bottom right;
  opacity: 0; transform: scale(.92); pointer-events: none; transition: opacity 160ms ease, transform 160ms var(--ease-out); }
.fab[data-visible='true'] { opacity: 1; transform: none; pointer-events: auto; transition-duration: 220ms; }
@media (prefers-reduced-motion: reduce) { .fab, .fab[data-visible='true'] { transform: none; } }
```
   56×56 icon-only below 640 px; the labelled pill above. Remove `style={{ willChange }}` and the pulse. Don't render on `/packages/:slug` or `/contact`.
3. 404: h1 "Route not found" + an SVG (a dashed loop path with a lucide `Plane` icon following `offset-path: path('…')`, `animation: fly 2.4s var(--ease-in-out) 1 both`; RM: static at the end), the 6 trip links and two buttons.

**Verification:** the FAB never overlaps text at 375 px on Home, Packages, Gallery, Reviews, About or FAQ (harness screenshots). It's hidden on detail and contact. Footer targets are ≥44 px.

---

#### 021 — Route transitions + card→detail morph (View Transitions)
- **Status:** DONE · Notes: `viewTransition` on every internal Link/NavLink (and Button's internal Link). PackageCard names its image `trip-image` only while `useViewTransitionState('/packages/:slug')` is true; the detail hero names a wrapper holding image + scrim (so the scrim morphs with it) and the hero text gets its own `trip-hero-text` layer so it stays above the moving image. CSS per step 3 plus `object-fit: cover` on the trip-image snapshots (16:10 card → wide hero). **Deviation:** pages are `React.lazy`, so a first visit would snapshot the Suspense spacer instead of the hero; PackageCard preloads the detail chunk on pointerenter/focus. Verified (Chromium): /packages → detail runs a transition with a trip-image old+new pair; Back pairs it again; nav links cross-fade root; 8 rapid nav clicks leave no view-transition pseudo-elements; no console errors; under RM no view-transition animations run. Feel at real speed needs a human eye (slowed-down captures are unreliable for VT). · **Severity:** P3 · **Area:** motion
- **Findings:** (A-14, A-15) · **Depends on:** 012, 014 · **Scope:** ~6 files, ~80 lines

**Steps**
1. Add `viewTransition` to internal `Link`/`NavLink` usages (React Router 7 prop), including in `Button` for internal hrefs.
2. Card image name: set `view-transition-name: trip-image` **only on the clicked card** to avoid duplicate names: in `PackageCard`, use `useViewTransitionState(\`/packages/${slug}\`)` → `style={{ viewTransitionName: isTransitioning ? 'trip-image' : undefined }}`. Detail hero image: `style={{ viewTransitionName: 'trip-image' }}`.
3. CSS:
```css
::view-transition-old(root) { animation: vt-fade-out 120ms ease both; }
::view-transition-new(root) { animation: vt-fade-in 180ms ease both; }
@keyframes vt-fade-out { to { opacity: 0 } } @keyframes vt-fade-in { from { opacity: 0 } }
::view-transition-group(trip-image) { animation-duration: 380ms; animation-timing-function: var(--ease-in-out); }
::view-transition-image-pair(trip-image) { isolation: isolate; }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```
4. Make sure the detail hero image is rendered synchronously on navigation (it is: static data, no loader).

**Verification:** Chrome/Edge/Safari 18+: clicking a card morphs the image into the hero; Back morphs it back. Firefox: an instant navigation, no errors. RM: instant. Spam-click: no stuck snapshots.

---

### Phase E — Performance & SEO

#### 022 — Images: logo, responsive photos, Unsplash srcset, dimensions
- **Status:** DONE · Notes: Q1 fallback (**no dependencies**, Option B) and Q12 fallback (PNG logo resized). Logos: `raga-logo-on-{light,dark}.webp` at 344×176 (2× the 88 px max), 10.8 KB / 11.6 KB (were 173 / 182 KB PNG); width/height on every logo. Gallery: `scripts/media.sh photo <jpg>` writes `<name>-{480,800,1200,1600}.webp` next to the photo (never upscaled, quality 78); `gallery.ts` finds them with `import.meta.glob` and builds `srcSet`; tiles, strip, About mosaic and lightbox pass `sizes`. `src/utils/img.ts`: `unsplash`, `unsplashSrcSet`, `packageImage` (cards, detail hero 100vw + fetchPriority high, detail gallery, lightbox). Hero poster got width/height. **Measured** (dev server, 375 px @2×, image bytes after load, no scroll): Home 1393 → 434 KB, /packages 2469 → 543 KB, /gallery 2957 → 1078 KB, detail 973 → 235 KB; /gallery @1440 3018 → 750 KB. Home is still 34 KB over the 400 KB target: the largest item is the 1920 px hero poster (161 KB). A 720 px phone poster would fix it but needs a new media file uploaded, so it's left as an owner to-do. Lighthouse not run (no Lighthouse in the repo and no new deps); CLS measured in 015 at 0.0003. Original PNG logos kept in `src/assets` as sources (no longer bundled). Step 5 (real package photos) waits on Q2. · **Severity:** P2 · **Area:** performance
- **Findings:** F-34 (where real photos exist), F-56, F-57, F-58 · **Depends on:** §11 Q1 (dependency decision) · **Scope:** script + ~8 files

**Steps**
1. **Logo:** if the owner has an SVG, use it inline (or as `<img src="logo.svg">`). Otherwise resize: `ffmpeg -i raga-logo-on-light.png -vf scale=-2:176 -c:v libwebp -quality 90 raga-logo-on-light.webp` (176 px = 2× the 88 px max display height), and the same for the dark one. Add `width`/`height` attributes (aspect 1027:526 ≈ 1.952). Target <12 KB each.
2. **Gallery photos:**
   - *Option A (recommended if approved): `vite-imagetools`* (devDependency, build-time only). Import as `import marina from '…/marina.jpg?w=480;800;1200;1600&format=avif;webp;jpg&as=picture'` and render a `<Picture>` helper.
   - *Option B (no deps):* add `scripts/media.sh photo <src> <name>` that writes `<name>-{480,800,1200,1600}.webp` + `.jpg` with ffmpeg (`-vf scale=W:-2 -c:v libwebp -quality 78`), and a `gallery.ts` helper that builds `srcSet` from the imported URLs.
   - Either way: `sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"`, plus `width`/`height`.
3. **Unsplash helper** `src/utils/img.ts`:
```ts
export const unsplash = (url: string, w: number) => { const u = new URL(url); u.searchParams.set('w', String(w)); u.searchParams.set('q', '70'); u.searchParams.set('auto', 'format'); return u.toString(); };
export const unsplashSrcSet = (url: string, widths = [480, 768, 1080, 1440, 1920]) => widths.map((w) => `${unsplash(url, w)} ${w}w`).join(', ');
```
   Cards: `src={unsplash(img, 768)} srcSet={unsplashSrcSet(img)} sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 85vw"`. Detail hero: `sizes="100vw"`, `fetchPriority="high"`, no lazy.
4. Every `<img>`: `width`, `height`, `decoding="async"`; `loading="lazy"` except above-the-fold.
5. Real package photos replace Unsplash as the owner supplies them (§11 Q2): the same `TravelPackage.heroImage` field, now an imported asset.

**Verification:** Network (Fast 4G, 375 px) on Home: total image bytes before scrolling < 400 KB. The logo request is < 12 KB. Lighthouse mobile performance ≥ 85, CLS < 0.05 (record before/after).

---

#### 023 — Video: smart loading and playback
- **Status:** DONE (session 1) · Notes: `scripts/media.sh hero-mobile` encodes at **1280×720** (`scale=-2:720`, CRF 31, 817 KB) instead of the step's `scale=720:-2` / CRF 30: 720×406 would upscale ~6× on a portrait phone, and CRF 30 at 720p came to 917 KB, over the 900 KB budget. New file `videos/hero-universal-studios-group-720.mp4` (**owner: upload with `scripts/media.sh upload` before deploying**). The trust video is already 720×1280 / 0.87 MB, so it needs no mobile copy. Measured in Chrome 154: 375 first view = posters + 817 KB video (was 3.2 MB of video); trust video loads nothing until scrolled near; RM/Save-Data = posters only; hidden tab pauses. Playwright's bundled Chromium has no H.264, so video checks must use `channel='chrome'` · **Severity:** P1 · **Area:** performance / a11y
- **Findings:** F-25 (video part), F-55, F-60 (+ A-06) · **Depends on:** none (script needs ffmpeg locally) · **Scope:** script + hook + 3 files

**Steps**
1. Encode mobile variants: `scripts/media.sh hero-mobile <raw> <name>` → `scale=720:-2, crf 30`, target ≤ 900 KB. Upload with `scripts/media.sh upload` **before** deploying the code (README rule). Use a new filename, never overwrite.
2. `src/hooks/useSmartVideo.ts`:
```ts
export function useSmartVideo<T extends HTMLVideoElement>({ threshold = 0.35 } = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let inView = false;
    const sync = () => { const ok = inView && !rm.matches && !saveData && document.visibilityState === 'visible';
      if (ok) { void v.play().catch(() => {}); } else { v.pause(); } };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold });
    io.observe(v); rm.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); rm.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync); };
  }, [threshold]);
  return ref;
}
```
   Videos: **no `autoPlay` attribute** (the hook plays them), `muted playsInline loop preload="metadata"`, a `poster`, and `<source media="(max-width: 767px)" src={mobileSrc} type="video/mp4" />` before the desktop `<source>`.
3. Replace `usePausedOnReducedMotion` usages; delete that hook.
4. A-06 crossfade: `onPlaying={() => setPlaying(true)}` → `className={playing ? 'opacity-100' : 'opacity-0'}` + `transition-opacity duration-[600ms]` over the poster `<img>` (render the poster as a real `<img fetchpriority="high">` behind the video for an LCP win).

**Verification:** Fast 4G at 375 px: the home first view downloads the poster + ≤900 KB of video; the trust video downloads nothing until scrolled near. Switching tabs pauses playback. RM or Save-Data: poster only.

---

#### 024 — SEO: domain, robots, sitemap, JSON-LD, OG, prerender decision
- **Status:** DONE · Notes: Q3 fallback: **apex `https://ragainternational.com`** in `siteConfig.siteUrl`, index.html canonical/og:url and the sitemap script. `public/robots.txt`; `scripts/sitemap.mjs` (no deps) runs first in `npm run build` and writes 13 URLs to `public/sitemap.xml` (gitignored, since lastmod changes each build). TravelAgency JSON-LD in index.html (no aggregateRating). `Seo` takes `jsonLd` and removes it on unmount; /faq ships FAQPage. OG: `public/og/default.jpg` 1200×630 (Marina Bay group + logo, 156 KB) with og:image:width/height; trip pages use the Unsplash hero at 1200×630. **Q8 fallback: no prerender.** Crawlers that don't run JS (WhatsApp/Facebook unfurls) still see the index.html defaults on every route, which are now the right domain and the real group photo. Verified: build outputs robots.txt, sitemap.xml and og/default.jpg; canonical/og:image correct on /, /about, /faq and /packages/dubai; FAQPage only on /faq. Rich Results Test and a real WhatsApp unfurl need the deployed site. · **Severity:** P1 (F-61) / P2 · **Area:** SEO
- **Findings:** F-61, F-62, F-63 · **Depends on:** §11 Q3 (domain) and Q8 (prerender) · **Scope:** 5 files

**Steps**
1. `site.ts:4` → `siteUrl: 'https://ragainternational.com'` (confirm www vs apex). `index.html:17,31` likewise.
2. `public/robots.txt`: `User-agent: *` / `Allow: /` / `Sitemap: https://ragainternational.com/sitemap.xml`.
3. `scripts/sitemap.mjs` (no deps): imports nothing from TS; reads slugs with a regex over `src/data/packages.ts` (`/slug: '([^']+)'/g`), writes `public/sitemap.xml` for `/`, `/packages`, `/packages/<slug>`, `/gallery`, `/reviews`, `/about`, `/faq`, `/contact`. Run it in `"build": "node scripts/sitemap.mjs && tsc -b && vite build"`.
4. JSON-LD in `index.html` (static, site-wide):
```html
<script type="application/ld+json">{"@context":"https://schema.org","@type":"TravelAgency","name":"Raga International","url":"https://ragainternational.com","logo":"https://ragainternational.com/logo.png","telephone":"+91-94097-22614","email":"info@ragainternational.com","address":{"@type":"PostalAddress","streetAddress":"20-25, 102, New Jagnath Rd, Jagnath Plot","addressLocality":"Rajkot","addressRegion":"Gujarat","postalCode":"360001","addressCountry":"IN"},"sameAs":["https://www.instagram.com/raga_international_/"]}</script>
```
   (Do **not** add `aggregateRating` from self-hosted reviews: Google treats self-serving LocalBusiness review markup as ineligible.) `Seo.tsx` gets a `jsonLd?: object` prop that injects/removes a `<script type="application/ld+json" data-route>`, used for `FAQPage` on `/faq`.
5. OG image: a 1200×630 JPEG built from the Marina Bay group photo + logo, placed at `public/og/default.jpg`; per-package OG uses the package hero (Unsplash at `w=1200&h=630&fit=crop`).
6. Prerender (decision §11 Q8): React Router 7 *framework mode* supports `prerender`, but this app uses library mode (`createBrowserRouter`), so migrating is a larger change. A lighter option is a post-build Puppeteer/Playwright snapshot script (dev-only dependency) that writes `dist/<route>/index.html` for the ~13 routes. Recommend scheduling it after the visual revamp.

**Verification:** view-source on prod shows the correct canonical domain. `/robots.txt` and `/sitemap.xml` return 200. Rich Results Test validates TravelAgency and FAQPage. A WhatsApp link unfurl shows the new OG image.

---

### Phase F — Polish & cleanup

#### 025 — Microcopy and typographic polish
- **Status:** DONE · Notes: Step 1: every headline in the table was already applied by 010–020 (hero approved with Q9). The one intentional difference: /gallery's h1 stays 'Real trips, real travellers' because the home strip uses 'Moments from real RAGA trips' (015). Step 2: `tabular-nums` was already on prices, stats, counters, day numbers and the booking bar; added to the comparison table. Step 3: `.quote-hang` (text-indent −0.45em) on the review and trust-story quotes; the centred About pull-quote is left alone, since hanging punctuation doesn't apply to centred text. Step 4: `priceLabel` only renders as a fallback when a variant has no numeric price (none today); the WhatsApp messages keep it. Step 5: travelers → travellers and customize → customise in site copy (packages, FAQs, SEO, the brief builder field). **Reviewer quotes are left exactly as written.** Step 6: no Title Case buttons or labels found. · **Severity:** P3 · **Area:** copy / visual
- **Findings:** F-43, plus the slogan headings in F-30 · **Depends on:** 011–020 · **Scope:** data + ~10 files
- **Steps:**
  1. Headline rewrites. These are **proposals for owner approval** and use only existing claims:

     | Where | Now | Proposed |
     | --- | --- | --- |
     | Hero h1 | Get a clear travel plan before you book. | Holidays planned *before* you pack. |
     | Featured | Featured packages | Trips our travellers book most |
     | Destinations | International favourites, ready to customize. | Where we fly you |
     | Why | Travel planning that feels premium before the trip begins. | How a RAGA trip comes together |
     | Trust | 10,000+ Guests. Thousands of Memories. | Your family's time and money, handled like our own. |
     | Reviews | What travellers say, straight from Google. | What travellers say on Google |
     | Gallery | Real trips, real travellers. | Moments from real RAGA trips |
     | Contact h1 | Get a clear quote path before you book. | Tell us about your trip |
     | 404 | This route has wandered off. | Route not found |

  2. All numbers get `tabular-nums` (prices, stats, day numbers, counters).
  3. Quotes use typographic quote marks with a hanging punctuation offset (`text-indent: -0.45em` on blockquotes).
  4. `priceLabel` strings are no longer rendered; `formatINR` is used everywhere (keep the data field for WhatsApp messages).
  5. Spelling consistency: "travellers" (UK/IN) everywhere (currently mixed with "travelers").
  6. Sentence case on every button and label.

#### 026 — Cleanup, README, final QA sweep
- **Status:** DONE · Notes: Deleted orphans: `SectionHeading`, `InclusionsSection`, `PackageFilters`, `PricingCtaSection` (plus `FounderSection`, `FaqSection` and `TestimonialsSection` in 017/018/016), `destinationCount`, the legacy shadow/radius aliases and `.premium-panel`. README rewritten (routes, folders, content rules, tokens, buttons, motion rules, media incl. `hero-mobile`/`photo`, SEO, deploy). `RouteError` copy is concrete ('Route not found' / 'This page didn’t load'); layout uses `min-h-svh`. **QA:** the full §13 harness (9 routes × 5 viewports × RM on/off = 90 runs) shows no horizontal overflow and exactly one h1 everywhere; the only sub-44 px hits are the hidden skip link and the stretched card-title link (harness artifacts). `scan.py`: 0 `outline-none` without replacement, 0 `transition: all`, 0 `ease-in`, 0 `scale(0)`; hover motion is gated by `hoverOnlyWhenSupported` and the CSS hover media query; raw hex only in `:root` tokens; long durations only in the documented reveals and morphs (image zoom, check draw, hero, route map, lightbox and trip morphs, hero video crossfade). Known and accepted: the variant pill animates `width` (one small absolutely positioned element, 260 ms; A-18) and the emoji in the owner's real Google reply. **Lighthouse not run:** blocked by the environment's permission check, so it's left as an owner to-do in `docs/codebase/todo.md`. · **Severity:** P3 · **Area:** housekeeping
- **Findings:** F-64, F-65 · **Depends on:** all
- **Steps:**
  1. Delete `PricingCtaSection.tsx`, `InclusionsSection.tsx`, `PackageFilters.tsx` and any components/hooks orphaned by the plans.
  2. Update the README (routes, folder tree, design tokens section, motion rules, media workflow incl. `hero-mobile` / `photo`).
  3. Run the full §13 harness at all widths, plus Lighthouse (mobile) on `/`, `/packages`, `/packages/dubai` and `/gallery`, and record the results in this file's tracker.
  4. Run `scan.py` again: expect 0 `outline-none` without replacement, 0 ungated hover, 0 raw hex outside tokens, and long durations only in the documented marketing reveals.

---

## 9. Rejected on purpose

| Item | Why it stays as is / isn't done |
| --- | --- |
| Scanner: `emoji-icon` in `testimonials.ts:17` (🙌) | It's inside the owner's **real** Google reply. Quoting verbatim beats sanitising |
| Scanner: `glass` on the navbar | Floating chrome over content is the legitimate use of backdrop blur. Kept (only on the solid state) |
| Scanner: `!important` in the reduced-motion block | Acceptable in an RM override. The block itself is being rewritten (M-10) |
| Design-DB suggestion "Aurora UI" (sky blue #0EA5E9 + orange) + Playfair/Source Serif | Off-brand for a logo-derived pine/gold identity, and a generic look. Its "scroll-triggered storytelling" *pattern* is adopted (route map, how-it-works) |
| A motion library (Framer Motion / GSAP) | Everything in §5 is achievable with CSS transitions, `@starting-style`, View Transitions, scroll-driven animations and small WAAPI calls. Revisit only if the lightbox gesture work proves fragile (§11 Q1) |
| Dark mode | A marketing site with photography-led design; no user need. Not planned |
| Self-hosting fonts (fontsource) | New dependency; preconnect + `display=swap` is enough for now (§11 Q1) |
| Rebuilding with a CMS | Out of scope; data files stay the source of truth |
| Changing the WhatsApp-first model | It's the business's real conversion path and suits the audience |
| Every item in §5.3 | Failed the motion gate |

## 10. Keep

These patterns are already right. Don't undo them.

- **WhatsApp message builders** (`src/utils/whatsapp.ts`): structured, pre-filled briefs (just extend them).
- **Stretched-link card pattern** with `relative z-10` actions (`PackageCard.tsx:48-58`).
- **Real content discipline:** real photos and videos, verbatim Google reviews, and the comment in `testimonials.ts` about not guessing truncated text.
- **Lazy routes + manual chunks** (`router.tsx`, `vite.config.ts`).
- **`text-wrap: balance` / `pretty`** on headings and paragraphs (`index.css:59-67`).
- **`aria-pressed`** on filter chips and variant buttons.
- **Media pipeline** (`scripts/media.sh`) and the "never commit video" rule.
- **Data-driven content** in `src/data/*.ts` with TS types.
- **The brand palette** and the Cormorant + Manrope pairing.
- **The Seo component** approach (extend it, don't replace it).

## 11. Open questions

These are decisions only the owner can make. Each one names the plans it blocks.

| # | Question | Recommendation | Blocks |
| --- | --- | --- | --- |
| Q1 | May we add **dev-only** dependencies (`vite-imagetools` for responsive images, Playwright for prerender snapshots)? Runtime deps such as Framer Motion? | Yes to the two dev-only ones; **no** runtime deps | 022, 024 |
| Q2 | Do you have **real photos per package** (hotels, activities, your groups in Dubai/Bali/Thailand)? | Replace Unsplash where possible; the site says "no stock photography" | 012, 014, 022 |
| Q3 | Canonical domain: `ragainternational.com` or `www.ragainternational.com`? Is `raga.vectanix.com` only a staging tunnel? | Apex, with `www` redirecting | 024 |
| Q4 | "**Verified travel partner**": verified by whom (IATA, TAAI, Ministry of Tourism, a GBP verified badge)? | Show the real credential with its logo, or remove the claim | 003, 010 |
| Q5 | What's the **real Google rating and review count** on the Business Profile? | Show it exactly, updated manually | 003, 016 |
| Q6 | Any **response-time** promise for WhatsApp (e.g. "replies within 2 hours, 9am–9pm")? | Only if it's true and kept | 010 |
| Q7 | About-page **milestones** (founding year 2012? first international group? cruise partnerships?) | Supply 4–6 facts; no invented history | 017 |
| Q8 | **Prerender** for SEO/social: worth a post-build snapshot step? | Yes, after the revamp | 024 |
| Q9 | Approve the **hero and section headlines** in plan 025? **Answered 2026-12-02: approved with the hero sign-off ("finish the whole plan")** | Review the table in 025 | 010, 011, 025 |
| Q10 | Add **phone number** as a contact-form field? **Answered (session 1): yes, optional** | Yes, optional field, included in the WhatsApp text | 002 |
| Q11 | Any plan for **domestic (India) packages**? | If not soon, the "Domestic" filter disappears automatically | 003, 013 |
| Q12 | An **SVG logo** source file? | Strongly preferred over the PNGs | 020, 022 |

## 12. Execution tracker

| # | Title | Sev | Findings | Depends on | Status |
| --- | --- | --- | --- | --- | --- |
| 001 | Navbar: tablet fix, dialog menu, scroll states | P1 | F-01, F-12, F-49 | — | DONE |
| 002a | Contact: honest submit, no data loss, no dev copy | P1 | F-02, F-03, F-04, F-19 | (007) | DONE |
| 002b | Contact: steppers, comfort radio, budget ranges, toast, check | P2 | (A-30, A-31) | 002a | DONE |
| 003 | Honest labels and data-driven numbers | P1/P2 | F-07–F-11, F-45 | — | DONE |
| 004 | App shell: h1s, skip link, errors, suspense, scroll, sticky | P1 | F-05*, F-13–F-16, F-21, F-23 | — | DONE |
| 006a | Tokens, config, focus, fonts | P1 | F-22, F-24, F-44, F-59 | — | DONE |
| 006b | Token sweep: text, borders, type scale | P1 | F-20, F-37, F-38, F-47 | 006a | DONE |
| 007 | Button system + CTA vocabulary | P1 | F-07, F-28, F-29, F-53 | 006 | DONE |
| 008 | Primitives: Section, Heading, Chip, Ticket, Stat | P2 | F-30 | 006 | DONE |
| 009 | Motion system: Reveal, deletions, gentle RM | P1 | F-25, F-46–F-48 | 006 | DONE |
| 010 | Cinematic hero + boarding-pass enquiry ✋ checkpoint | P2 | F-35, F-55* | 001, 002, 006–008 | DONE (signed off) |
| 011a | Home narrative: order, how-it-works, trust story, final CTA, real trips | P1 | F-30, F-31 | 008–010, 012 | DONE |
| 011b | Route map | P1 | F-31 (A-12, A-13) | 011a | DONE |
| 012 | Ticket card + featured bento | P1 | F-06, F-32, F-33, F-43 | 006–008 | DONE |
| 013 | /packages: sticky filters, URL, FLIP | P2 | F-17, F-36, F-52 | 004, 012 | DONE |
| 014a | Detail: layout, price rail, variant control, URL | P2 | F-08, F-39 (A-18, A-19) | 004, 007, 008, 012 | DONE |
| 014b | Detail: inclusions compare, timeline, gallery, sticky bar | P2 | F-34, F-51 (A-20–A-22) | 014a | DONE |
| 015 | Gallery + Lightbox v2 | P1 | F-05, F-26, F-54, F-57 | 004, 022 | DONE |
| 016 | Reviews summary, rail, masonry | P2 | F-11, F-27 | 003, 008 | DONE |
| 017 | About page | P2 | F-42 | 008, 011 | DONE |
| 018 | FAQ accordion | P2 | F-18, F-50 | 006 | DONE |
| 019 | Contact visual pass | P2 | — | 002, 006, 008 | DONE |
| 020 | Footer, FAB, 404 | P2 | F-28, F-40, F-41 | 006, 007, 022 | DONE |
| 021 | Route transitions + card→detail morph | P3 | — | 012, 014 | DONE |
| 022 | Images: logo, responsive, srcset, dims | P2 | F-34, F-56–F-58 | Q1 | DONE |
| 023 | Video: smart loading/playback | P1 | F-25, F-55, F-60 | — | DONE |
| 024 | SEO: domain, robots, sitemap, JSON-LD, OG | P1 | F-61–F-63 | Q3, Q8 | DONE |
| 025 | Microcopy + typographic polish | P3 | F-30, F-43 | 011–020 | DONE |
| 026 | Cleanup, README, final QA | P3 | F-64, F-65 | all | DONE |

*(Plan 005 was folded into 003 and 004 during writing; numbers aren't reused.)*

**Recommended session order**
1. **Session 1, "stop the bleeding":** 001 → 002 → 003 → 004 → 023. Ship it; it's all low-risk, visible-bug fixes plus the biggest perf win.
2. **Session 2, "foundation":** 006a → 006b → 007 → 008 → 009. The site looks the same but cleaner, with readable contrast and consistent buttons.
3. **Session 3, "the new look":** 010 (**get sign-off**) → 012 → 011a → 011b → 020.
4. **Session 4, "deep pages":** 013 → 014a → 014b → 015 → 016 → 018.
5. **Session 5, "finish":** 017 → 019 → 021 → 022 → 024 → 025 → 026.

---

## 13. Appendix — verification harness

### 13.1 Screenshots and DOM checks (no repo dependency)
Run the dev server (`npx vite --port 5199 --strictPort`), then:
```bash
uvx --with playwright==1.52.0 python shots.py ./shots   # uses the cached Chromium in ~/.cache/ms-playwright
```
`shots.py` (keep it outside the repo, e.g. in a scratch folder):
```python
import json, sys
from playwright.sync_api import sync_playwright
OUT, BASE = sys.argv[1], 'http://localhost:5199'
ROUTES = {'home': '/', 'packages': '/packages', 'detail': '/packages/dubai', 'gallery': '/gallery',
          'reviews': '/reviews', 'about': '/about', 'faq': '/faq', 'contact': '/contact', 'notfound': '/nope'}
WIDTHS = {'m': (375, 812), 'se': (375, 667), 't': (768, 1024), 'l': (1024, 768), 'd': (1440, 900)}
report = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for wk, (w, h) in WIDTHS.items():
        for rm in ('no-preference', 'reduce'):
            ctx = b.new_context(viewport={'width': w, 'height': h}, reduced_motion=rm); page = ctx.new_page()
            for name, path in ROUTES.items():
                page.goto(BASE + path, wait_until='networkidle')
                page.add_style_tag(content='html{scroll-behavior:auto!important}')
                page.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}scrollTo(0,0);}")
                page.wait_for_timeout(600)
                page.screenshot(path=f'{OUT}/{name}-{wk}-{rm[:3]}.png', full_page=True)
                report[f'{name}-{wk}-{rm[:3]}'] = page.evaluate("""()=>{const de=document.documentElement;
                  return {overflowX: de.scrollWidth>de.clientWidth, h: de.scrollHeight, h1: document.querySelectorAll('h1').length,
                    smallTargets:[...document.querySelectorAll('a,button,summary,[role=radio]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<44&&r.width<44)}).length}}""")
            ctx.close()
    b.close()
print(json.dumps(report, indent=1))
```
**Pass criteria:** `overflowX: false` everywhere · `h1 == 1` on every route · `smallTargets` trending to 0 · Home `h` at 375 ≤ 13,000.

### 13.2 Contrast check
```python
def lum(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; c=[v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4 for v in c]
    return .2126*c[0]+.7152*c[1]+.0722*c[2]
cr=lambda a,b:(max(lum(a),lum(b))+.05)/(min(lum(a),lum(b))+.05)
pairs={'fg-2/ivory':('#3d433f','#fffaf0'),'fg-3/ivory':('#545a55','#fffaf0'),'fg-3/linen':('#545a55','#f8f1e7'),
       'fg-gold/ivory':('#7d5a1c','#fffaf0'),'focus/linen':('#14382f','#f8f1e7'),'amber/pine':('#e5c27a','#14382f'),
       'fg-inv-2/pine':('#c9d3cc','#14382f'),'placeholder/ivory':('#6a6f69','#fffaf0')}
for k,(a,b) in pairs.items(): print(k, round(cr(a,b),2))
```
Expected: all ≥4.5 except focus/UI pairs, which need ≥3.0.

### 13.3 Motion feel-check (for every plan that touches motion)
- DevTools → Animations → 10%: check origin, easing tail and synced properties.
- Spam the trigger (menu toggle, variant switch, filter chip, lightbox next): it must never restart from zero or stack up.
- Rendering → emulate `prefers-reduced-motion: reduce`: movement is gone, state feedback (colour/opacity) remains.
- Phone on LAN (`npm run dev` already binds `host: true`): swipe the lightbox, scroll-hide the header, the sticky booking bar. **Gestures need a real device**; emulation isn't enough.
- Performance panel while scrolling Home on a 4× CPU throttle: no long tasks from scroll handlers; route-map drawing stays on the compositor.
