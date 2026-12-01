# RAGA website: open to-dos

Things only you (or the business owner) can do. The revamp plan, with full detail on every item, is in
[`next-sessionplan.md`](../../next-sessionplan.md) (§11 open questions, §12 tracker).

Last updated: 2026-12-01, after session 2 (branches `revamp/s1-stop-the-bleeding` → `revamp/s2-foundation`, stacked).

## 1. Before deploying

- [ ] **Upload the new phone hero video:** run `scripts/media.sh upload`. This sends
      `videos/hero-universal-studios-group-720.mp4` to storage. The code already points at it, so phones
      get a broken hero video until it's uploaded.
- [ ] Merge `revamp/s1-stop-the-bleeding` into `main`, then `revamp/s2-foundation` (it's built on top of
      session 1), then deploy as usual. Or deploy after session 1 only; session 2 can follow later.

## 2. Questions for the owner

When you get an answer, write it into §7 of `prompt.md` (or tell Claude at the start of a session).
Plans that need an answer stop at that step until they have one.

| # | Question | Where it shows up | Blocks |
| --- | --- | --- | --- |
| Q1 | OK to add **dev-only** tools (`vite-imagetools` for responsive images, Playwright for prerendering)? | Build only, not shipped to visitors | 022, 024 |
| Q2 | Do we have **real photos for each package** (hotels, activities, our groups in Dubai/Bali/Thailand)? | Package cards and detail pages still use Unsplash stock | 012, 014, 022 |
| Q3 | Main domain: `ragainternational.com` or `www.ragainternational.com`? Is `raga.vectanix.com` only for testing? | SEO, share links. `siteConfig.siteUrl` still says `raga.vectanix.com` | 024 |
| Q4 | **"Verified travel partner"**: verified by whom (IATA, TAAI, Ministry of Tourism, Google)? If nobody, we switch it to "Since 2012" | Hero badge, `TODO(owner)` in `HeroSection.tsx` and `homeContent.ts` | 010 |
| Q5 | Real **Google rating and review count** | Fill `googleRating` in `src/constants/site.ts`, e.g. `{ value: 4.9, count: 120 }`; the reviews box then shows it | 016 |
| Q6 | Any WhatsApp **reply-time promise** we actually keep (e.g. "replies within 2 hours, 9am–9pm")? | Hero quick-enquiry widget | 010 |
| Q7 | About-page **milestones**: 4–6 real facts (founding year, first international group, cruise partnerships…) | About page timeline | 017 |
| Q8 | Add a **prerender step** so Google and WhatsApp link previews see real page content? | Build | 024 |
| Q9 | Approve the **new headlines** in plan 025's table | Hero and section headings | 010, 011, 025 |
| Q11 | Any **domestic (India) packages** planned? If not, the Domestic filter stays hidden | /packages filters | 013 |
| Q12 | Do we have the **logo as an SVG**? (The PNGs are ~180 KB each) | Header, footer | 020, 022 |

Q10 (phone field on the contact form) is answered: yes, optional. It's live.

## 3. Wording to confirm

- [ ] **Package detail, gallery line:** now says *"Moments from {destination}. Your final hotel and activity photos
      come with the quote."* Keep it, or delete the line? (`src/pages/PackageDetailPage.tsx`)
- [ ] **Package detail, price box label:** says *"Popular choice"* on Standard (the badge the site already used).
      The plan suggested *"Most booked"*. Only use that if it's true.
- [ ] **"Free consultation", "Transparent inclusions before payment", "Availability checked before final quote"**
      on the contact page: still accurate?

## 4. Check on a real phone

Automated checks passed, but these need a real phone:

- [ ] Home: the header hides when you scroll down and comes back when you scroll up.
- [ ] Menu (☰): it slides down, tapping outside closes it, and the page behind doesn't scroll (iPhone Safari especially).
- [ ] Home hero video starts quickly on 4G and looks sharp (it's the new 720p file).
- [ ] Contact form: "Send brief on WhatsApp" opens WhatsApp with the brief filled in; the steppers and comfort buttons are easy to tap.
- [ ] Sections fade up as you scroll (and just fade, no movement, with iPhone "Reduce Motion" on).
- [ ] Tapping a card never leaves it stuck "lifted" (hover effects are now desktop-only).

Tip: `npm run dev` already listens on your LAN, so open `http://<laptop-ip>:5173` on the phone.

## 5. Known issues, already planned (no action needed)

| Issue | Fixed by |
| --- | --- |
| Package detail price box doesn't stay in view while scrolling | 014 |
| Package card "Get price on WhatsApp" wraps to two lines on wide screens | 012 |
| Floating WhatsApp button still says "Plan My Trip" and lifts on hover | 020 |
| Footer link list lost "Home" and shows "Trips" (it follows the header menu) | 020 |

## 6. Code TODOs (long-term, not urgent)

- `src/data/packages.ts`: move packages to a CMS/API one day (keep the `TravelPackage` type).
- `src/data/navigation.ts`: CMS-managed menus, only if the site grows destination hubs.
- `src/components/packages/PackageFilters.tsx`: this component is unused; plan 026 deletes it.

## 7. Remaining revamp work

Done: **sessions 1 and 2**, which is 10 of 25 plans (001, 002a/b, 003, 004, 023, 006a/b, 007, 008, 009). That's about
40% of the plans, but less of the effort: sessions 3 and 4 hold the biggest plans and most of the visible redesign.

| Session | Plans | What it delivers | Size | Waiting on |
| --- | --- | --- | --- | --- |
| ~~**2 · Foundation**~~ ✅ | 006a, 006b, 007, 008, 009 | Design tokens, readable contrast, one button system, shared building blocks, scroll-reveal motion. The site looks about the same but cleaner and consistent | Medium (006b is a mechanical sweep across many files) | Nothing |
| **3 · The new look** | 010 ✋, 012, 011a, 011b, 020 | New cinematic hero with quick-enquiry widget (you sign off on it before the rest), ticket-style package cards, new home-page story with the route map, footer/FAB/404 | Large | Q4, Q6, Q9 (fallbacks exist) |
| **4 · Deep pages** | 013, 014a, 014b, 015, 016, 018 | /packages filters in the URL, detail page price rail and sticky booking bar, new gallery lightbox with swipe, reviews, FAQ accordion | Large | Q2, Q5 (fallbacks exist) |
| **5 · Finish** | 017, 019, 021, 022, 024, 025, 026 | About page, contact polish, page-transition animations, image optimisation, SEO, copy polish, final QA | Medium–large | Q1, Q3, Q7, Q8, Q12 |

The answers that save the most rework later: **Q4, Q6 and Q9** before session 3, and **Q1, Q3 and Q12** before session 5.
