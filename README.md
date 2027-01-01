# Sentinel Pest Control website

Static site. The pages are generated: edit `build.mjs`, run `node build.mjs`, and commit `public/`. Cloudflare deploys `public/` with `npx wrangler deploy`.

- `public/config.js`: form URL, booking and portal links, reviews. The phone number and email are also set at the top of `build.mjs`.
- `build.mjs`: all page text, prices, header and footer
- `public/app.js`: inspection form and optional links
- `public/styles.css`: design


Before launch, set `formEndpoint` in `config.js`. Until then the form opens a ready-written email instead of sending. If this site replaces the current one, also set direct `bookingUrl` and `portalUrl` links.

The home page video is made from `video/`: `voice.py` records the narration and writes `timing.json`, `video.html` holds the scenes, and `node render.js voice.wav out.mp4` renders it. `worker.js` only serves the video in parts, which Safari needs.
