# Sentinel Pest Control website

Static site: no build step. The website is in `public/`. Cloudflare deploys it with `npx wrangler deploy`, using `wrangler.jsonc`.

- `public/config.js`: form URL, booking and portal links, reviews. The phone number and email are also written in the HTML.
- `public/app.js`: pest list, short form and inspection form
- `public/styles.css`: design

- `public/privacy.html`: privacy page

Before launch, set `formEndpoint` in `config.js`. Until then the form opens a ready-written email instead of sending. If this site replaces the current one, also set direct `bookingUrl` and `portalUrl` links.
