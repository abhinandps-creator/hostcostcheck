# HostCostCheck

Independent Bluehost pricing research, renewal-cost education and browser-based hosting calculators at https://hostcostcheck.online/.

## Positioning
HostCostCheck is an independent publisher, not Bluehost's official website and not affiliated with Bluehost except for any disclosed partner relationship. Content explains pricing and renewal terms; users should verify current offers and checkout totals directly with the provider.

## Files
- `index.html` — homepage and client-side cost calculator
- `bluehost-pricing.html` — Bluehost pricing and plan-cost guide
- `bluehost-renewal-cost.html` — renewal-cost explainer
- `styles.css` — responsive visual system
- `app.js` — client-side calculator and CSV export
- `affiliate-disclosure.html`, `methodology.html`, `privacy.html` — trust pages
- `robots.txt`, `sitemap.xml` — crawl directives and sitemap

## Preview
Open `index.html` directly or run `python -m http.server 8080` from this folder.

## Important launch checks
1. Replace the generic partner homepage URL with the approved tracked affiliate URL only after confirming current Bluehost programme rules.
2. Verify prices, plan features, renewal terms, taxes and region-specific conditions before publishing numeric price claims.
3. Update privacy disclosures to match the actual hosting provider, server logs and analytics tools.
4. Test the calculator, CSV export, mobile layout, canonical URLs, structured data and all internal links after deployment.
5. Submit the sitemap in Google Search Console and Bing Webmaster Tools.

## Calculator model
Intro charges = intro monthly rate × introductory months × website count.
Renewal charges = renewal monthly rate × remaining months × website count.
Other costs = (monthly extras × total months + one-time setup) × website count.
Total = intro charges + renewal charges + other costs.

The calculator is client-side and does not retrieve live Bluehost prices or live exchange rates.
