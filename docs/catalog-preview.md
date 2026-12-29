# Food and activity preview

## What ships

Use Node 22.24 with npm ci and npm test in a fresh checkout. Run npm run verify and serve dist on localhost:8080. Open Alimentos, Receitas or Exercícios from the home page. The English home exposes Foods, Recipes and Exercises. Run npm run review:foods and npm run review:guides with Chrome and Python 3 installed. These checks navigate through links and use the actual forms.

The local 726-page build has noindex on every page. It contains 30 existing pages, 686 catalog pages and 10 guide pages. The production candidate excludes the new routes, assets, search shards and links. Always move the preview directory aside before building with SITE_ORIGIN=https://macrosecret.com. Run npm run verify -- --production. Expect 30 pages. A push runs CI only. Promotion requires separate rights and content review and an explicit release change.

## Source ledger

- NEPA/UNICAMP. Tabela Brasileira de Composição de Alimentos (TACO). 4ª ed. rev. e ampl., Campinas, 2011, Tabela 1. [Credit requirements](https://nepa.unicamp.br/publicacoes/). Preserve Portuguese display names, accents and all 15 categories. Of 597 rows, 587 are included. Withhold 288, 322, 337 and 400 for negative calculated carbohydrate, 450, 457, 458 and 591 for pending analyses and 516 and 517 for four unavailable values. Never infer zero from absence.
- USDA Agricultural Research Service, [FoodData Central](https://fdc.nal.usda.gov/api-guide/), CC0. The US sample contains six Foundation, four Survey (FNDDS) and six Branded records. Only the latter have explicit US retail market evidence, gram servings and validated commercial GTINs. Keep leading zeros. Label dates matter. This sample cannot establish current availability or national coverage.
- Each candidate carries its edition, source key, evidence, original file digest, country, language, preparation, basis and attribution. The reviewed field list excludes private staging state. Run node scripts/project-foods.js with a private audited input path and redirect stdout to a temporary file outside the checkout. Compare its SHA-256 with sourceDigest in market-data.js. The input and output are independently pinned. Inspect source rights, names, numeric conversions, exclusions and the full diff before changing either pin. Never stage original responses or private files.
- The preview is separate from approvedFoods and the live database. There are no partner, Israeli or Saudi records. Releasing a future edition requires an independent decision per source and record, human review of localized text and a new immutable snapshot. Keep the prior manifest available for rollback.

## Reading and checking values

Per 100 g edible weight, divide integer milligrams and millikilocalories by 1,000 before scaling by grams / 100. The workbook has more precision than the printed table. For TACO 3 and 561 use 128.258 and 76.424 kcal at 100 g each. The workbook sum is 204.682 kcal versus 204 from adding the individually rounded printed entries. Keep these checks distinct. Unavailable cells remain null. Preparation and original IDs must agree for each recipe. The three original recipes use weighed ingredients and two portions. Reject ambiguous or absent links. A missing nutrient propagates to the corresponding total. Never guess a replacement ingredient.

The 15 activity rows cite the [2024 Adult Compendium](https://pacompendium.com/) by activity code. Compare each speed, intensity and MET with the linked section before release. The educational example estimates gross kcal as MET × kg × minutes / 60. At 3.8 MET, 70 kg and 30 minutes this gives 133 kcal. Pounds use 0.45359237 kg. The site limits this example to nonpregnant adults aged 20–59. It does not measure individual expenditure.

## Discovery and integrity

Original food pages have one canonical in the source language. Only genuine pairs have reciprocal alternates. English recipe copy links to Portuguese ingredient names marked with the source language. Keep market selection independent of UI language. Explicit filters restrict the candidate set. Exact GTIN, normalized exact name and preparation precede preferred, current and home market. Ties keep stable index order. Search ignores accents and case. A mobile screen shows at most 20 results per page.

The preview index at /catalog/markets.json has a separate schema from the approved export. Each market lists at most 150 records per shard. Revalidate both mutable pointers. Cache SHA-256 paths for a year as immutable. Browser checks reject changed bytes, unknown versions, mismatched markets and invalid detail paths. Failed loads retain category navigation and retry. For this small sample the browser loads all five shards. Before expanding coverage, partition queries and measure transfer and memory budgets on lower-end phones. Local header assertions do not establish edge behavior.

## Product lookup regression and preview history

The [previous build](https://github.com/sampaio-tech/cal-web/actions/runs/52427257489)
at e8224a7 had 602 foods. Its ZIP SHA-256 was
2bd1696622aee0c36281e6c009da02fe4fd5e69255ca525530f539ebe9b94870.
All 759 checksum entries passed and the extracted output matched the local
preview. Chrome reproduced no result for the chocolate and a successful
TACO 561 lookup. Keep this regression distinct from the new snapshot.

The current preview and the native database test use identical input bytes
pinned in scripts/project-foods.js. The 590-row historical database fixture
predated 12 additional US details. The current 603 include those 12 and
[USDA Branded 1879205](https://fdc.nal.usda.gov/food-details/1879205/nutrients)
published July 29, 2021. This historical label identifies the United States
as market. Its UPC 016346132626, EAN 0016346132626 and GTIN 00016346132626
identify the same item. Keep digits as text, check length and check digit,
then pad to 14 characters for comparison only. Never derive market from
the prefix or create a generic food for an unknown code. The recovery
action clears restrictive filters and focuses name search.

Ingredient links on food pages require the original TACO key and matching
preparation. Exercise filters accept localized activity names or published
reference codes. Clearing the filter restores all 15 rows. Without scripts,
all entries remain available. Browser checks use viewport screenshots for
interactive search to preserve scroll position across pointer events.
