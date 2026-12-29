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

The visual direction uses system fonts, ink on neutral surfaces, a lime focus area, a contrasting blue focus outline and an original inline scale illustration. Source is locales/scale.svg, viewBox 320 × 300, revision 1, first-party artwork with distribution rights retained by the project. No external asset downloads or third-party marks. Responsive columns collapse at 760 CSS pixels. The form clears stale output, resets measurements on unit changes and announces results without animation. Preserve labeled controls, keyboard paths and visible focus. Review long text, zoom and real mobile keyboards before release.

Each new tool needs primary references, population limits, unit and boundary tests, static explanatory text and a reviewed interactive path. Preserve stable URLs. Articles, public nutrition and exercise search, recipe pages and app store links depend on verified data and destinations.
