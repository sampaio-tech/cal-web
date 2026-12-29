# Languages, markets and editorial review

## Coverage

The original 27 calculator URLs and root directory remain in Brazilian Portuguese. The English landing page at /en-us/ links to /en-us/calculators/bmi/. It lists only the one fully translated tool. The English BMI content includes a reference table, citations, age limits, validation, live results and formula explanations. All four paired documents use self-canonicals and reciprocal pt-BR, en-US and x-default alternates. Portuguese is the fallback for these pairs. An unpaired document links to the other directory without claiming an equivalent translation. sitemap.xml indexes one sitemap per rendered language. The default local preview is noindex. No production domain or deployment has been configured.

The HTML language is a BCP 47 tag. Each document determines its own copy, decimal formatting and direction. Intl.NumberFormat formats BMI values and kilogram ranges independently of market and form units. Measurement units are selected explicitly. Hebrew and Arabic region labels use isolated RTL text, script-aware direction and logical CSS properties. Tests cover Hebrew and Arabic numerical presentation. There are no full Hebrew or Arabic page translations or sitemap entries. Review future translations with native readers and real assistive technology.

## Editorial workflow

1. Start from a stable source ID. Read the source document, methods, population limits, alerts, form actions, citations and licensing. Keep the domain calculation shared. Author the target copy and error states under locales and add a real paired route to locales/international.js. Never translate food records through this pipeline.
2. Run node scripts/editorial.js --snapshot and compare its deterministic output with locales/review.json. A changed input requires review of the corresponding translation. Reconcile source changes before recording the new digest. Snapshot generation always resets human review to pending. Never copy forward a past decision without its original content.
3. Run npm run editorial, npm test and npm run review:languages. The checks cover stale snapshots, citation parity, category counts, routes, input and output behavior and the language switch. Run npm run review for all calculators. These checks cannot confirm medical meaning or linguistic quality.
4. Current translations are assistant-authored candidates. All seven tracked human reviews are pending. The food directory pair also needs manual review before promotion. A reviewer who verifies the actual copy, formula labels, numbers, legal scope and regional terminology can record approved with reviewer and evidence on the matching revision. Evidence must be a non-sensitive review reference. The preview build accepts pending work. Review release eligibility separately before publishing.

## Preferences and privacy

The visitor may explicitly set preferred market, current country and country of origin. The fields accept the ISO 3166-1 alpha-2 codes BR, US, IL and SA, independently of page language. Empty is the default. The priority list uses this field order and removes duplicates. Example: a Portuguese reader with current US and origin BR sees the US first and Brazil second. Selecting BR manually moves it first. Nothing infers nationality. Neither geolocation, IP nor browser locale sets a market. The only persistent preference is the three codes in local storage under macrosecret.market.v1. Clear all selections to remove it. Nothing is sent to the server. If storage is unavailable the current page still works. The catalog has no production records yet. Preferences preview priority and do not alter SEO or unlock data.

## Public data and market shards

Each public projection passes publication.js before rendering. Its record digest covers the market, language, license and original name as well as the existing source fields. Each record needs an independent, verified redistribution decision. The approved display name must equal the supplied original. The reviewer must verify the authentic name against the stated source edition.

| Market | Source language | Source and rights | Status |
| --- | --- | --- | --- |
| BR | pt-BR | [TACO 4, NEPA/UNICAMP](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf#page=5) allows reproduction with attribution. TACO-4-attribution is an internal policy identifier. | Eligible for review. Keep original Portuguese. |
| US | en-US | [USDA FoodData Central](https://fdc.nal.usda.gov/) publishes its data under CC0-1.0 and requests attribution. | Eligible for review. Retain the edition and credit. |
| IL | — | No verified publication profile. | Blocked. |
| SA | — | No verified publication profile. | Blocked. |

The existing versioned catalog retains the v1 foods array for compatibility. Its shards array describes independently addressable immutable objects grouped by market, source locale, source and edition. Sort by stable ID and split at 250 records. Each descriptor includes inclusive first and last IDs, count, SHA-256 version and same-origin path. Empty or blocked groups produce no shard. Select matching descriptors by explicit market order, validate object digests and retain original language labels. Keep market filtering separate from the language of the interface. The current search.json and legacy foods array remain unpartitioned and are unsuitable for mass ingestion. Before scaling, move consumers to bounded manifests and paginated indexes, then retire the compatibility projection under a new schema. See [publication contract](public-catalog.md) for atomic promotion, withdrawal and cache constraints. No production data has been imported. See [preview coverage](catalog-preview.md) for the separately pinned local sample.
