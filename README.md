# MacroSecret web

See [the local food, recipe and activity preview](docs/catalog-preview.md) for scope, source credits and release checks.

The Brazilian Portuguese directory links to 27 interactive pages in three groups. See [methods and boundaries](docs/calculators.md) for supported populations, units and sources. The blood alcohol tool converts a measured whole-blood result only. Body proportions use measurements. BMI classification starts at age 20.

The [language and market guide](docs/languages.md) covers the English home and BMI calculator, source-language catalog rules and editorial review.

## Delivery

Follow the [GitHub Actions and Cloudflare setup checklist](docs/setup.md) for local checks, environment protection, credentials, first deployment and rollback. Main pushes and pull requests produce checksummed noindex preview artifacts. Production requires a manual main dispatch, an explicit release variable and a protected environment configured by the owner. The release origin is https://macrosecret.com. Wrangler serves static assets from dist with no Worker entry point or DNS configuration. No real deployment is required for CI.

## Run and review

Use Node 22.24.0 in a fresh checkout. Production HTML, styles, JSON and browser modules have no third-party runtime dependencies.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run verify
npm run review
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://localhost:8080/ and follow the primary action. Browser review requires Python 3 and installed Google Chrome. It covers widths 320, 390, 768 and 1366, comma input, keyboard submission, unit switching, age gating, stale results, overflow and static reference content with scripting disabled. Inspect local captures under node_modules/.review. Responsive Chrome tests do not establish device or screen reader parity.

For a release, set SITE_ORIGIN to the verified HTTPS origin without a trailing slash before running npm run build in a clean checkout. Only dist is intended for static hosting. The default localhost preview blocks indexing. Verify canonical links, JSON-LD, robots, sitemap and cache headers on the target before release. Delivery remains disabled by default. Add reciprocal hreflang only with real translations. Split the sitemap by content family when catalogs arrive.

## Evidence and limits

[CDC adult categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html) apply from age 20. Weight in kilograms divided by squared height in meters determines the unrounded category. The displayed weight interval multiplies squared height by 18.5 inclusive and 25 exclusive. Values are rounded for display. [NIST conversion factors](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors) give 0.45359237 kg per pound and 0.0254 m per inch. Screening cannot distinguish body composition or guide pregnancy weight gain. No diagnosis or personal target is inferred.

The adult tool suppresses results below 20 and refers ages 2–19 to the [CDC percentile calculator](https://www.cdc.gov/bmi/child-teen-calculator/index.html). In-site pediatric curves remain pending evidence and dedicated tests. [BMI Prime](https://pubmed.ncbi.nlm.nih.gov/16768059/) is BMI divided by the reference limit of 25. [Ponderal index](https://pubmed.ncbi.nlm.nih.gov/8856393/) uses kg/m³. We cite this study for the formula only and make no clinical inference from it.

The running tool solves for mean pace, elapsed time or distance assuming constant speed. Use hours:minutes:seconds for elapsed time and minutes:seconds for pace. One international mile equals 1.609344 km. Times round to seconds. Distances support meters, kilometers and miles. Durations and pace below half a second are unsupported. There is no training prescription. Calculations require JavaScript. The formula, table, limitations, references and navigation remain available without it. Measurement inputs stay in memory. Optional market selections use local storage. Form submission is blocked by content security policy.

## Design and change control

See the [visual and motion review](docs/visual-review.md) before editing UI.
The first-party SVG assets are public/mark.svg (520-square scanner silhouette),
public/plate.svg (620 × 520 serving illustration), home.js (80-square chapter
art) and recipe-art.js (220 × 200 dish art). The flat mark is a visual
candidate. Keep private reference files outside this repository.
Inter Latin variable is self-hosted from @fontsource-variable/inter 5.2.8
under the bundled public/inter-license.txt OFL. No proprietary fonts are used.

## Pages preview

[View the preview](https://sampaio-tech.github.io/cal-web/). This is publicly
readable. Every HTML page including 404 has noindex, nofollow. Do not use
these tags for confidentiality. There is no preview sitemap. The manual
GitHub Pages preview workflow runs only on main and does not contact
Cloudflare. Leave the production switch disabled.

Run npm ci, npm test, npm run verify and node scripts/pages.js in a fresh
checkout. Serve the pages directory on loopback and visit /cal-web/.
The generator refuses to mix old and new outputs. Use a fresh working
directory for each build. The separate Pages subset is pinned to the
nine cited TACO recipe ingredients (3, 7, 107, 153, 157, 163, 179, 226,
561) and USDA Branded 1879205. Source rights, edition, original labels,
gram basis and attribution were checked for this sample. All others stay
outside the Pages artifact. No database approval or publication flag changes.
See [catalog checks](docs/catalog-preview.md).

For visual testing run node scripts/review-pages.js with an absolute
private output directory. Local recording requires Python 3, Chrome and
the Playwright FFmpeg helper. Append live for read-only checks against
Pages. The before mode is reserved for a local archive of run 52428609509.
For rollback restore a reviewed revision via a normal revert, verify it
and manually run the preview workflow. Do not modify the custom domain.

Each new tool needs primary references, population limits, unit and boundary tests, static explanatory text and a reviewed interactive path. Preserve stable URLs. Articles, public nutrition and exercise search, recipe pages and app store links depend on verified data and destinations.
