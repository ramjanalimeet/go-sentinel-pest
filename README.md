# Sentinel Pest Control website

Static site: no build step. Open `index.html`, or upload the folder to any static host.

- `config.js`: form URL, booking and portal links, reviews. The phone number and email are also written in the HTML.
- `app.js`: pest list, short form and inspection form
- `styles.css`: design

- `privacy.html`: privacy page

Before launch, set `formEndpoint` in `config.js`. Until then the form opens a ready-written email instead of sending. If this site replaces the current one, also set direct `bookingUrl` and `portalUrl` links.
