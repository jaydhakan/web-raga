# Instagram reels on the site: plan

Goal: the latest reels from **@raga_international_** show up on `/gallery` and the home page automatically, a
short while after they're posted, with no code change or redeploy.

Status: **plan only, nothing built.** Blocked on step 1 (getting the access key).

Decisions so far (2026-12-02):

- **Our own sync job**, not a third-party widget and not hand-picked links.
- Shown on **/gallery and the home page**.

---

## How it works

```
Instagram ──(official API, secret key)──▶ sync script on the VPS (every hour)
                                              │ downloads new reels + thumbnails
                                              ▼
                                   RustFS bucket "raga"/instagram/
                                     ├─ reels.json   (list of latest reels)
                                     ├─ <id>.mp4
                                     └─ <id>.jpg
                                              │ plain public files
                                              ▼
                     site (static) fetches reels.json in the browser and shows the carousel
```

Why it's built this way:

- **The key must never reach the browser.** Anything in the Vite bundle (`VITE_*`) is public. So the key lives
  only on the VPS, and the site only ever sees the finished `reels.json`.
- **We copy the videos instead of linking to Instagram's.** Instagram's video and thumbnail URLs expire after a
  while, so the script copies them into our own storage. This is the same place the gallery clips already live.
- **No redeploy.** The site reads `reels.json` when the page loads, so a new reel appears on the next sync.

---

## Step 1: get the access key (needs the person with the Instagram login)

One-time setup, about 20 minutes, free. Meta renames dashboard buttons now and then; if a label below doesn't
match, look for the closest one.

1. **Make the Instagram account a professional account** (if it isn't already).
   Instagram app → Settings → *Account type and tools* → *Switch to professional account* → Business (or
   Creator). Free, and it changes nothing for followers.
2. **Create a Meta developer account.**
   Go to <https://developers.facebook.com>, log in with Facebook, and register as a developer. Ideally use the
   business's Facebook account, not a personal one, so access doesn't depend on one person.
3. **Create an app.**
   *My Apps* → *Create app* → choose the Instagram use case ("Manage messaging & content on Instagram"), type
   **Business**. Name it something like `RAGA website`.
4. **Add the Instagram account as a tester.**
   In the app: *App roles* → *Roles* → *Instagram testers* → add `raga_international_`.
   Then, in Instagram on the web: Settings → *Apps and websites* → *Tester invites* → **Accept**.
   (The app can stay in development mode. We only read our own account, so it needs no App Review.)
5. **Generate the token.**
   In the app: *Instagram* → *API setup with Instagram login* → *Generate access tokens* → *Add account* → log
   in as `raga_international_` and allow **instagram_business_basic** (read profile and media). Copy the token it
   shows. It's a long-lived token, valid for 60 days; the sync script renews it automatically.
6. **Test it** (replace `TOKEN`):
   ```bash
   curl "https://graph.instagram.com/me?fields=user_id,username&access_token=TOKEN"
   curl "https://graph.instagram.com/me/media?fields=id,media_type,permalink,timestamp&limit=5&access_token=TOKEN"
   ```
   The first should print the username, the second the latest posts.
7. **Hand the token over safely.** Send it through a password manager or similar, **not** WhatsApp or email in
   plain text. It goes into a root-only file on the VPS (`/opt/raga-instagram/.env`, `chmod 600`). Never commit
   it.

If the token ever leaks, revoke it from the app dashboard (or remove the app under Instagram → Settings → Apps
and websites) and generate a new one.

---

## Step 2: the sync script (`scripts/instagram-sync.mjs`)

Node with no dependencies (built-in `fetch`), plus `ffmpeg` and the `aws` CLI, which `scripts/media.sh` already
uses. It runs on the VPS from a systemd timer (or cron) **every hour**.

Each run:

1. **Renew the token** if it's more than 7 days old:
   `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…`
   Then save the new token and the date back to the `.env` file. A token that goes 60 days without renewal dies,
   so a weekly renewal leaves plenty of margin.
2. **Fetch the latest posts:**
   `GET https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,permalink,caption,timestamp&limit=25`
   Keep `media_type = VIDEO` (reels) and take the newest **12**.
   - Note: `media_product_type` (which would say REELS) isn't available with Instagram Login, so "video" stands
     in for "reel".
   - Instagram leaves out `media_url` for videos with copyrighted music. Those reels get the thumbnail and a
     "Watch on Instagram" link instead of playing on the site.
3. **Copy each new reel** into our storage:
   - Download it and re-encode to ≤720p H.264, the same settings as `media.sh video`, so phones don't pull
     1080p.
   - Upload to `s3://raga/instagram/<id>.mp4` and `<id>.jpg` with long cache times.
   - Skip ids that are already uploaded.
4. **Write `instagram/reels.json`** with a short cache time (`max-age=300`):
   ```json
   { "updated": "2026-12-02T10:00:00Z",
     "reels": [{ "id": "…", "video": "instagram/….mp4", "poster": "instagram/….jpg",
                 "permalink": "https://www.instagram.com/reel/…", "caption": "…", "date": "…" }] }
   ```
5. **Clean up:** reels deleted on Instagram drop out of the JSON, and files no longer listed are removed after
   30 days.
6. **Fail safe:** on any error, keep the previous `reels.json` and exit non-zero, so the site keeps showing the
   last good list. Log to the journal (`journalctl -u raga-instagram`).

Optional: a `hidden` list in the `.env` file (reel ids) for anything that shouldn't appear on the website.

---

## Step 3: let the site read the file (CORS)

The site (`ragainternational.com`) fetching JSON from `storage.vectanix.com` is a cross-site request, so the
`raga` bucket needs a CORS rule allowing `GET` from `https://ragainternational.com` (and `www.` if used).
Videos and images don't need this, only the JSON fetch.

Alternative: an nginx `location /instagram/` on the site's own domain that proxies to the bucket. That avoids
CORS entirely.

---

## Step 4: on the site

- **`useInstagramReels()`** fetches `mediaUrl('instagram/reels.json')` once per visit.
  - On error or an empty list it returns nothing, and the section simply isn't shown. The Instagram profile link
    stays.
  - `npm run dev` reads a sample `public/media/instagram/reels.json`, labelled as demo data.
- **`<InstagramReels>` carousel** (new component):
  - A horizontal snap rail of 9:16 cards on the dark gallery surface.
  - Cards play muted while on screen, using the existing `useSmartVideo`, which already respects reduced motion
    and data saver.
  - A tap opens the shared `Lightbox`, with sound toggle and swipe already built in. Each card also has a "Watch
    on Instagram" link.
  - Header: "Latest from Instagram" plus the `@raga_international_` link.
  - Space is reserved while loading so the page doesn't jump; skeleton cards are shown until the JSON arrives.
- **/gallery:** placed after the trip-photo reel, before the contact section.
- **Home:** the "Moments from real RAGA trips" strip leads with the 4 latest reels, followed by the trip photos.

---

## Checklist

- [ ] Account is Business/Creator (owner)
- [ ] Meta app created, account added as tester and invite accepted (owner)
- [ ] Token generated and tested with `curl`, handed over safely (owner → Jay)
- [ ] Bucket CORS rule (or nginx proxy) for the JSON
- [ ] `scripts/instagram-sync.mjs` + systemd service/timer on the VPS, token in `/opt/raga-instagram/.env`
- [ ] First manual run; check `storage.vectanix.com/raga/instagram/reels.json`
- [ ] `useInstagramReels` + `<InstagramReels>` on /gallery and home; demo JSON for dev
- [ ] Deploy the site (manual, as usual)
- [ ] Post a test reel (or wait for the next one) and confirm it appears within the hour

## Open questions

1. Who has the Instagram login, and which Facebook account should own the Meta app?
2. Show captions on the cards, or just the video and date? Instagram captions can be long and hashtag-heavy.
3. How many reels: the latest 12, or fewer?
4. Should any existing reels be kept off the website?
