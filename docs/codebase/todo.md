# RAGA website: open to-dos

Things only you (or the business owner) can do. Full detail on every item is in
[`next-sessionplan.md`](../../next-sessionplan.md) (§11 open questions, §12 tracker, a DONE note per plan).

Last updated: 2026-12-02. **The revamp plan is finished: all 25 plans are done.** The work sits on five stacked
branches: `revamp/s1-stop-the-bleeding` → `s2-foundation` → `s3-new-look` → `s4-deep-pages` → `s5-finish`.
Nothing is pushed, merged or deployed.

## 1. Before deploying

- [ ] **Upload media:** run `scripts/media.sh upload`. It sends `videos/hero-universal-studios-group-720.mp4`
      (the phone hero video) to storage. The code already points at it, so phones get a broken hero video until
      it's uploaded.
- [ ] **Merge and deploy:** each branch is built on the one before, so merging `revamp/s5-finish` into `main`
      brings in all five sessions. Then deploy as usual (`npm run build`, publish `dist/`).
- [ ] **Server:** make sure `/robots.txt`, `/sitemap.xml` and `/og/default.jpg` are served as files (not
      rewritten to `index.html`).
- [ ] **After deploy:** test a link in WhatsApp (the preview should show the RAGA group at Marina Bay) and run
      the home page and `/faq` through Google's Rich Results Test (TravelAgency, FAQPage).

## 2. Questions for the owner

Each one has a fallback that's already live, so nothing is blocked. An answer only improves things.

| # | Question | Live fallback | Where to change it |
| --- | --- | --- | --- |
| Q1 | OK to add dev-only build tools (image pipeline, prerender)? | No new tools; images are resized with `scripts/media.sh photo` | — |
| Q2 | Real photos for each package (hotels, activities, our groups)? | Unsplash stock on package cards and detail pages | `heroImage`/`gallery` in `src/data/packages.ts` |
| Q3 | Main domain: `ragainternational.com` or `www.`? | `https://ragainternational.com` (apex) | `src/constants/site.ts`, `index.html`, `scripts/sitemap.mjs` |
| Q6 | A WhatsApp reply-time promise we actually keep? | Hero form says "Free consultation · no payment to enquire" | `TODO(owner)` in `TripBrief.tsx` |
| Q7 | About-page milestones (4–6 real years and facts) | No timeline on /about | `TODO(owner)` in `AboutPage.tsx` |
| Q8 | Add a prerender step so link previews show each page's own title and image? | Every link preview shows the site defaults (right domain, real photo) | Plan 024 step 6 |
| Q11 | Any domestic (India) packages planned? | No Domestic filter | /packages filters |
| Q12 | The logo as an SVG? | PNG resized to an 11 KB WebP | `src/assets/images/logo/` |

Answered: Q4 (unverifiable badge removed), Q5 (Google rating 5.0 from 22 reviews, live; all 20 written reviews are on /reviews), Q9 (headlines approved), Q10 (optional phone field, live).

When new Google reviews come in, add them to `src/data/testimonials.ts` and update `googleRating` in `src/constants/site.ts`.

## 3. Wording to confirm

- [ ] **Contact page:** "Free consultation", "Transparent inclusions before payment", "Availability checked before
      the final quote". Still accurate?
- [ ] **Trip pages:** the "Standard is our popular choice" badge. Keep it only if true.
- [ ] **Gallery filters:** "Around Singapore", "Universal Studios", "Cruise". Rename if you prefer.

## 4. Check on a real phone (and in Safari)

Automated checks pass in Chrome. These need a real device:

- [ ] Home: hero video starts quickly on 4G; header hides on scroll down, returns on scroll up.
- [ ] Menu (☰) and the bottom sheets: slide in, tap outside closes, page behind doesn't scroll (iPhone Safari).
- [ ] Gallery: tap a photo, swipe left/right between photos, swipe down to close; video plays muted with Unmute.
- [ ] /packages → tap a trip: the photo grows into the trip page (Chrome/Safari 18+); Back shrinks it again.
- [ ] Trip page: the price bar appears at the bottom once the price box scrolls away; comfort level sheet works.
- [ ] Contact form: "Send brief on WhatsApp" opens WhatsApp with the brief filled in.
- [ ] iPhone "Reduce Motion" on: things fade instead of moving.

Tip: `npm run dev` already listens on your LAN, so open `http://<laptop-ip>:5173` on the phone.

## 5. Not measured yet

- **Lighthouse** wasn't run (not allowed in this environment). Run it on `/`, `/packages`, `/packages/dubai` and
  `/gallery` (mobile) after deploy; targets: performance ≥ 85, CLS < 0.05. Measured layout shift on dev is 0.0003.
- **Home image weight** on a phone is ~434 KB before scrolling (target 400 KB). Most of it is the 1920 px hero
  poster (161 KB). A 720 px phone poster would close the gap but needs a new media file to upload, so it's
  your call.

## 6. Long-term code notes (not urgent)

- `src/data/packages.ts`: move packages to a CMS/API one day (keep the `TravelPackage` type).
- `src/assets/images/logo/*.png`: the original logos, kept as sources for the WebP files. Not shipped.
