# Sentinel Pest Control website

Static site. The pages are generated: edit `build.mjs`, run `node build.mjs`, and commit `public/`. Cloudflare deploys `public/` with `npx wrangler deploy`.

- `public/config.js`: form copy by email, reviews. The phone number and email are also set at the top of `build.mjs`.
- `build.mjs`: all page text, prices, header and footer
- `public/app.js`: booking pop-up, form and optional links
- `public/styles.css`: design


## Bookings

Every request, from the pop-up or the form page, is saved to a Cloudflare D1 database and shown at `/dashboard/`. `api.js` is the server side, `public/dashboard/` the page.

- The password is the Worker secret `DASHBOARD_PASSWORD`. It is never stored in this repository. Changing it logs everyone out.
- Production and branch previews have separate databases and separate secrets (see `wrangler.jsonc`).
- `migrations/` holds the database tables.
- To get an email for each request as well, set `formEndpoint` in `config.js`.

## Customer portal

Customers sign in at `/customer-portal/` with their phone number and a six-character access code, and see their plan, visits and details. The team creates each login in the dashboard, under Customers or from a booking. A code is shown once and stored hashed, so a lost one is replaced with a new one.

Visits come from bookings with the same phone number. Team notes are never sent to the portal. "Pay my bill" opens the GorillaDesk portal widget, using the account in `billing` in `config.js`. The page is in `build.mjs`, with `public/portal.js` and `public/portal.css`.

The home page video is made from `video/`: `voice.py` records the narration and writes `timing.json`, `video.html` holds the scenes, and `node render.js voice.wav out.mp4` renders it. `worker.js` serves the video in parts, which Safari needs.

Photos in `public/assets/img/` come from Pexels, free for commercial use (IDs): 6422928 (hero), 7180053, 928276, 1038027, 4716888, 8020441, 928976, 12972049, 5178060, 32497162, 10045063, 6429597, 5813742, 7014596, 8293667, plus frames from videos 4770380 and 7584762. `silverfish.webp` shows pipes under a sink, because no free silverfish photo was found. Icons are from Lucide (ISC license).

Footage and photos in `video/footage/` are free for commercial use. From Pexels (IDs): 4108555, 9118984, 4770380, 5467313, 7584762, 3768941 (video), 31763539, 32497162, 8293642, 8293667, 8293680, 7014596, 5813742, 10045063, 12972049 (photos). From Mixkit, free license: 4820. The people shown are not Sentinel staff or customers. The voice is Kokoro (`am_michael`), Apache 2.0.
