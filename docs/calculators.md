# Static calculator modules

Each first-party definition in locales/nutrition.js is registered through calculator-pages.js. The slug identifies a persistent route. The zero-based group and index select a directory entry. A page also provides title, description, scope, fields, paragraphs, sources, labels and errors. The registry feeds static HTML, canonical metadata, structured data, sitemap and versioned tool discovery. Only reviewed repository text belongs here. Never insert user or catalog values into templates.

Fields have a stable name and label. Use type number for comma or dot decimals with optional min, max and step. Use date for ISO dates. Option lists are pairs of machine values and labels, with an optional initial choice. Keep eligibility questions unselected. An imperial label swaps when units change, clearing affected measurements.

The public/calculator.js adapter passes a page id and parsed values into a pure domain function. Return an error key or a headline with optional unit, rows and note. Rows provide a label key, numeric or text value and optional unit and percentage. Numeric bars use a shared zero baseline relative to the largest value, or the absolute energy percentage when provided. The row text is the accessible equivalent. All calculations remain in browser memory. Add regression cases in tests and traverse new pages in scripts/browser.js before publishing. The generic renderer does not decide clinical eligibility.

## Energy and nutrient methods

- [FAO/WHO/UNU, Human energy requirements, tables 5.2 and 5.3](https://www.fao.org/4/y5686e/y5686e07.htm) give the Schofield weight equations and habitual activity bands. Switch coefficients at 30 and 60 completed years. Daily expenditure multiplies basal expenditure by a user-entered factor from 1.40 to 2.40. The [55 kg example](https://www.fao.org/4/y5686e/y5686e08.htm) rounds to 2,410 kcal/day at 1.85. Do not treat the difference from basal as exercise alone.
- [Health Canada adult energy equations](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html) estimate maintenance energy using age, sex category, height in centimeters, mass in kilograms and one of four activity categories. Their categories differ from the FAO bands. No deficit or weight change target is inferred.
- [Health Canada, table 2](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html) gives adult energy shares for carbohydrate (45–65%), protein (10–35%) and fat (20–35%). The combined page requires a 100% sum. Individual pages show the selected value and endpoints. General factors of 4, 4 and 9 kcal/g follow [21 CFR 101.9(c)(1)(i)(B)](https://www.law.cornell.edu/cfr/text/21/101.9). These are approximate energy conversions. They do not assess nutrient adequacy.
- These seven tools deliberately share the 19+ adult scope and exclude pregnancy and lactation. Age up to 120, weight 20–500 kg, height 100–250 cm and energy input 1–99,999 kcal are application input guards, not evidence of accuracy at extremes or clinical recommendations. International pounds multiply by 0.45359237 and inches by 2.54 per [NIST](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors). Percentages and activity accept hundredths. Presentation rounds after calculation.

Verify with npm test and npm run review. Include independent expected values, both unit systems, unsupported populations, exact boundaries, invalid percentage totals, visible labels, keyboard submission, stale output clearing and multiple viewport widths. Headless review does not establish clinical suitability or screen reader behavior.

## Body composition and training

The seven fitness pages use adults aged at least 20 outside pregnancy. Supported inputs are engineering guards. Use the cited study populations when interpreting the estimates. Weight references use the exact inverse of BMI, with a user-selected point inside the CDC interval. The upper endpoint is excluded even if display rounding hides the difference. The site avoids treating a reference weight as a universal prescription.

Deurenberg et al. (1991, PMID 2043597) provide the adult regression for body fat. Fat-free mass is the residual, not measured muscle. Extrapolation beyond the observed age and index envelope is blocked. For activity, the 2024 adult Compendium provides the standard MET convention. The user supplies an intensity. The gross total includes resting expenditure. Brzycki estimates are restricted to one through ten repetitions with the decimal coefficients printed by the Royal College of Physicians. Tanaka et al. (PMID 11153730) supply predicted maximal rate. AHA percentages use this unrounded estimate, so the illustrative boundaries differ from tables using 220 minus age.

Each result exposes a numeric text equivalent to the relative bars. Values do not leave browser memory. Exercise and anthropometric pages link their source material in the generated static HTML.

## Calendar and pregnancy

Seven pages cover gestational age, total gestational weight gain, estimated conception from a due date, due date from last period, ovulation, fertile window and next period. Calendar arithmetic uses civil dates at UTC midnight. Invalid dates fail a round trip. A last period beginning 1 January 2024 yields 4 weeks and 3 days on 1 February and a 40-week estimate on 7 October. Subtracting 266 days from that estimate gives 15 January. These are approximate dates, unsuitable for determining paternity or replacing clinical dating.

For a regular 28-day cycle starting on 1 January, the cycle model uses day 14 (14 January), five preceding days plus that day for the window, and 29 January for the next period. The cycle-day convention and the gestational dating model have different anchors. Neither identifies an observed ovulation. Do not use the estimates for contraception. See the [ASRM committee opinion](https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/) and [Wilcox et al.](https://pubmed.ncbi.nlm.nih.gov/7477165/).

Weight gain uses pre-pregnancy measurements and the Brazilian Ministry of Health ranges for adult singleton pregnancies. It presents cumulative bounds, with no weekly interpolation. The exact ministry documents, page anchors and clinical references are kept alongside the localized copy in locales/clinical.js and rendered into HTML.

## Measurements and laboratory values

- The 2021 creatinine CKD-EPI estimate requires an adult with stable kidney function, no pregnancy or dialysis and a confirmed IDMS-traceable assay. Convert serum creatinine from µmol/L by dividing by 88.4. Preserve indexed units. See [NIDDK equations](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults). No diagnosis or dosing advice is generated.
- Body proportions report the waist relative to the hip without assigning a somatotype. Body surface area uses the Mosteller square root of height in cm times mass in kg divided by 3600. At 180 cm and 80 kg this gives 2 square meters.
- Whole-blood ethanol is a concentration conversion. The input must represent hundredths of mg/dL within the supported range. For example, 0.004 g/dL is 4 mg/dL. Do not infer a value from drinks, time or breath measurements. The page makes no driving or clearance prediction.

## Visual and behavioral verification

The directory links to 27 interactive pages. BMI highlights a table category with an ordinal text equivalent. Pace displays elapsed time at four equal distance intervals. Calendar diagrams show sequence without implying a proportional time axis. Mixed units use connected labels, avoiding magnitude comparisons across dimensions. Numeric results remain available as text.

Run npm test for deterministic examples and boundary tests, then npm run review for browser checks at 320, 390, 768 and 1366 CSS pixels. Check unknown assay rejection, measured zero, unit changes and result invalidation after edits. Inspect the rendered Portuguese copy, sources and warnings when changing a method. Keep all personal inputs local. These checks do not replace clinical review or assistive technology testing.
