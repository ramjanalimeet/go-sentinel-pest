# Go Sentinel Pest website

Static site: no build step. Open `index.html`, or upload the folder to any static host.

- `config.js`: phone, email, service area, license, reviews and the form URL. Empty fields stay hidden.
- `app.js`: pest list, house picker and quote form
- `styles.css`: design

Before launch, set `phone` and `formEndpoint` in `config.js`. Until `formEndpoint` is set, the form tells visitors their request was not sent.
