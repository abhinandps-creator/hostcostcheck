# HostCostCheck

Independent, browser-based website and hosting cost comparison tools at **https://hostcostcheck.online/**.

HostCostCheck is an independent publisher. It is not the official website of Bluehost, GoDaddy, Hostinger, SiteGround, Namecheap, Wix, Shopify or any other provider. Provider names are used for identification and comparison. Some outbound links may be affiliate links; see [Affiliate Disclosure](https://hostcostcheck.online/affiliate-disclosure.html).

## Project structure

- `index.html` — Homepage and client-side cost calculator.
- `styles.css` — Responsive visual system.
- `app.js` — Calculator math, scenario presets, upgrade comparison, share URL, PDF export and centralized Bluehost affiliate destination.
- `brand.svg` — HostCostCheck identity asset.
- `embed.html` — Standalone embeddable calculator.
- Six calculator landing pages — GoDaddy, Hostinger vs Bluehost, SiteGround, website cost, ecommerce and bandwidth.
- Six editorial guides — Website costs, renewal pricing, platform comparison, hosting tiers, migration and blog budgeting.
- `generate-pages.js` — Zero-dependency Node.js generator that rewrites 63 niche and traffic-tier pages with use-case-specific workflows, cost drivers, operational safeguards and success measures, then rebuilds the sitemap.
- Legal/trust pages — Affiliate disclosure, editorial policy, methodology, privacy policy, terms and contact.
- Cloudflare files — `_headers`, `_redirects`, `robots.txt`, `sitemap.xml` and `llms.txt`.

## Run locally

Requires Node.js 18+; no npm packages are required.

```sh
node generate-pages.js
python -m http.server 8080
```

Open `http://localhost:8080/`. The generator rewrites all 63 niche and traffic-tier pages on every build and rebuilds `sitemap.xml` from eligible HTML files (excluding the embed tool). This prevents stale copies of the old generic template from surviving a deployment. Review local relevance, legal/privacy claims and any time-sensitive facts before indexing; generated planning guidance is not a substitute for expert review.

## Cloudflare Pages deployment

1. Push the repository to GitHub and connect it to Cloudflare Pages.
2. Set the production branch to `main`.
3. Set the build command to `node generate-pages.js`.
4. Set the build output directory to `.` (repository root).
5. Select a current supported Node.js version for the build environment.
6. Add `hostcostcheck.online` as a custom domain in Cloudflare Pages and complete the DNS instructions shown in the dashboard.
7. Enable HTTPS and verify the apex domain and www redirect behavior you intend to use.
8. After the first deployment, test all calculator interactions, PDFs, embed behavior, redirects, response headers and mobile layouts.

The website is static at runtime and the calculator has no application server or database. The build step uses Node.js only to generate static HTML files. Cloudflare's free plan has published limits and terms; static hosting should not be described as unlimited bandwidth or guaranteed zero cost for every usage pattern. Check current Cloudflare plan limits and terms before relying on a cost assumption.

## Affiliate compliance launch checklist

1. The current Bluehost affiliate destination is `https://bluehost.sjv.io/4aVgB0`, supplied by the site owner. Confirm that the campaign is active and that this exact link is approved for the site and its traffic sources.
2. Confirm the tracking format, permitted sub-ID values, brand bidding restrictions, disclosure requirements, creative rules and any restrictions on coupon or incentive claims with the current Bluehost/Impact programme terms.
3. Test the link in a clean browser session and confirm that the affiliate network records a click. Do not claim a sale or commission until the network reports a qualifying conversion.
4. Verify each plan's current promotional price, standard renewal, billing term, included domain, SSL, privacy, backup and migration features in the relevant country and checkout.
5. Do not publish a savings claim unless both the standalone feature cost and the higher-tier price premium are verified for the same term and eligibility.
6. Keep a clear disclosure near commercial recommendations and on each content page.

## Calculator model and assumptions

Let M be the selected comparison months and I the introductory months capped at M.

- Intro charges = introductory monthly price × I.
- Renewal charges = standard renewal monthly price × (M − I).
- User-entered recurring extras = annual extras × (M ÷ 12).
- Selected illustrative add-ons: privacy $15/year; backups $35/year; additional sites $60 per additional site/year. These are assumptions, not provider quotes.
- Setup cost = one-time setup amount.
- Estimated total = intro charges + renewal charges + recurring extras + selected add-on assumptions + setup cost.
- Baseline total = baseline monthly price × M + baseline annual extras × (M ÷ 12).
- Difference versus baseline = baseline total − estimated total.

The current website-count field is used for the illustrative multi-site add-on comparison. It does not automatically multiply the hosting base price; enter an appropriate plan quote for the actual site count. Currency conversion uses fixed illustrative factors, not live exchange rates. The calculator does not fetch live provider prices.

## Search Console and Bing indexing

### Google Search Console

1. Verify the domain property using the DNS TXT record supplied by Google Search Console.
2. Open the property after DNS verification.
3. Submit `https://hostcostcheck.online/sitemap.xml` under **Sitemaps**.
4. Use URL Inspection for the homepage and important landing pages; request indexing where available.
5. Review Page Indexing, Core Web Vitals and enhancement reports. Indexing is controlled by Google and is not guaranteed.

### Bing Webmaster Tools and IndexNow

1. Import the verified Search Console property into Bing Webmaster Tools or verify the domain using its supplied DNS instructions.
2. Submit `https://hostcostcheck.online/sitemap.xml`.
3. For IndexNow, generate or obtain an API key from the official IndexNow documentation / Bing Webmaster Tools.
4. Publish the key as a text file at the site root using the exact filename and key contents required by IndexNow (for example, `YOUR_KEY.txt`). Do not commit a private API credential; the IndexNow verification key is intended to be publicly retrievable.
5. Configure your deployment workflow to send changed public URLs to the official IndexNow endpoint with the key and keyLocation. The repository does not currently send IndexNow notifications automatically.
6. Confirm submission status in Bing Webmaster Tools. IndexNow is a notification mechanism, not a guarantee of crawling or ranking.

## Quality and maintenance

- Verify all internal links and canonical URLs after each content release.
- Keep sitemap URLs aligned with deployed HTML files; the generator rebuilds it after generating niche pages.
- Review provider terms and price examples periodically and update dated content.
- Review privacy disclosures before adding analytics, ad pixels, consent tools or other third-party scripts.
- Test keyboard navigation, screen-reader labels, mobile layouts, calculator boundaries and PDF export in real browsers.
- Generated niche pages now include tailored workflows, cost drivers, operational risks and success measures. They still require a human review for local relevance, accuracy, supporting sources and genuine usefulness. Do not add unsupported prices, fake testing claims or generic doorway pages; temporarily remove or noindex any page that cannot be made materially useful.

## Affiliate conversion and traffic expectations

The Bluehost affiliate destination is centralized in `app.js` for the main calculator and is also used in the mini calculator and generated landing-page template. The homepage primary CTA and mobile CTA use the same destination. Affiliate links are marked `rel="nofollow sponsored noopener noreferrer"`; link placement is accompanied by a commission disclosure. Button styling is intentionally prominent but does not use deceptive urgency, false scarcity or guaranteed savings claims.

No traffic or revenue volume is guaranteed. A goal such as one million organic visits per day requires sustained ranking visibility, a large portfolio of genuinely useful pages, strong links/brand demand, technical quality and ongoing measurement. Do not publish that as a promised result.
