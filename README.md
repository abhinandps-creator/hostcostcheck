# HostCostCheck

A lightweight, framework-free static web app for comparing website hosting costs. Designed for `https://hostcostcheck.online/`.

## Files

- `index.html` — responsive landing page and interactive calculator
- `styles.css` — design system and responsive styles
- `app.js` — all client-side calculator logic and centralized partner URL configuration
- `brand.svg`, `favicon.svg` — original inline SVG identity assets
- `affiliate-disclosure.html`, `methodology.html`, `privacy.html` — supporting disclosure and trust pages
- `robots.txt`, `sitemap.xml` — crawl directives and sitemap

## Local preview

Open `index.html` directly or serve the folder with any static HTTP server, for example:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploy

Upload the folder to any static host (GitHub Pages, Cloudflare Pages, Netlify, or equivalent). No build step or server runtime is required. Configure `hostcostcheck.online` and HTTPS in your hosting/DNS provider, then verify all canonical URLs and sitemap URLs.

## Before launch checklist

1. Replace `YOUR_AFFILIATE_ID` in `app.js` with the approved affiliate ID. The current partner CTAs are placeholders and must not be treated as live tracked links.
2. Confirm your partner programme permits the intended landing page, CTA language, tracking sub-IDs and trademark usage. All affiliate links are configured with `rel="nofollow sponsored noopener noreferrer"` and `target="_blank"`.
3. Verify provider promotional pricing, standard renewal pricing, billing terms, taxes and other exclusions. Prices are intentionally user-entered; this app is not a live provider price feed.
4. Update contact details and privacy text to reflect the actual operator, hosting infrastructure, server logs, analytics and any consent technology you add.
5. Update the illustrative currency conversion rates in `app.js` or remove conversion if you cannot maintain them. They are fixed estimates, not live FX data.
6. Test keyboard navigation, mobile breakpoints, calculator outputs, CSV export, metadata, canonical URLs and sitemap after deployment.

## Performance notes

No remote fonts, images, icon packages, JavaScript libraries, APIs or server-side services are required. SVG visuals are authored locally. The `defer` script avoids blocking HTML parsing. A perfect Lighthouse score cannot be guaranteed: results depend on hosting, caching, compression, HTTP headers, content and audit environment.

## Calculation model

Intro charges = intro monthly rate × introductory months (capped at term) × website count.

Renewal charges = standard monthly rate × remaining term months × website count.

Other costs = (monthly add-ons × total term months + one-time setup fee) × website count.

Total = intro charges + renewal charges + other costs. Monthly average = total ÷ term months.
