import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

export const sourceDigest =
  "eea13788357b238758a6be4e00091425a83b60409013361e7a2f27f9fe748139";
const taco = "a66b8ec528daeabc63bc2b015fc9bd8c6d76b941c2fc0ed93a4311d449302d14";
const batch =
  "aa49a31287fe6d48fc2c808dbb71328d359d74c80d888ea40896485e92b9d4c1";
const originals = {
  1879205: "532814c6b9c71b1f982bb43895804ca87f5deeed884e38a4011d517a124938a4",
  2346402: "65e17f1ad95e9c5dbb042ec4d0a5e9dc4898cd771c94dfc994e58c990e8b9403",
  356554: "c99132e7a46a52af4e406b7c0d5288b663b2dead2cc272295f48d77566d9aa8e",
  2709078: "c2d9498abab8fc88a43685e7b1acfd2a92aa11126594bb3890f53505f4defdd0",
};
const marketEvidence = {
  Foundation: "USDA Foundation, US analytical reference only",
  Branded: "marketCountry: United States",
  "Survey (FNDDS)": "US dietary survey, WWEIA/NHANES",
  "TACO Table 1": "Brazilian national reference table",
};
const basis = "edible_100g";
const terms =
  "https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf#page=5";
const workbook =
  "https://www.nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/Taco-4a-Edicao.xlsx";
const attribution =
  "NEPA/UNICAMP. Tabela Brasileira de Composição de Alimentos (TACO). Campinas, 2011. Table 1.";
function measure(value, maximum) {
  if (value === null) return null;
  assert.ok(Number.isSafeInteger(value) && value >= 0 && value <= maximum);
  return value / 1000;
}
export function candidate(record) {
  const {
    dataset,
    recordKey: sourceId,
    name,
    preparation,
    category,
    language: locale,
    country: market,
    edition,
    dataType,
  } = record;
  assert.ok(dataset === "TACO" || dataset === "FDC");
  const brazil = dataset === "TACO";
  assert.match(sourceId, /^[1-9][0-9]{0,9}$/);
  assert.ok(
    !Object.hasOwn(record, "permission") &&
      !Object.hasOwn(record, "verifiedAliases"),
  );
  if (dataType === "Branded") {
    assert.equal(market, "US");
    assert.equal(typeof record.barcode, "string");
    assert.match(record.barcode, /^[0-9]{12,13}$/);
    assert.equal(
      [...record.barcode]
        .reverse()
        .reduce((sum, digit, i) => sum + Number(digit) * (i % 2 ? 3 : 1), 0) %
        10,
      0,
    );
  } else assert.ok(!Object.hasOwn(record, "barcode"));
  assert.equal(record.basis, basis);
  assert.ok(
    ["raw", "cooked", "grilled", "roasted", "fried", "unknown"].includes(
      preparation,
    ),
  );
  for (const text of [name, category])
    assert.ok(
      typeof text === "string" &&
        text.trim() === text &&
        text.length > 0 &&
        text.length < 512 &&
        !/[<>\u0000-\u001f]/.test(text),
    );
  assert.ok(Object.hasOwn(marketEvidence, dataType));
  assert.equal(record.marketEvidence, marketEvidence[dataType]);
  assert.equal(market, brazil ? "BR" : "US");
  assert.equal(locale, brazil ? "pt-BR" : "en-US");
  if (brazil) {
    assert.ok(
      Number(sourceId) <= 597 &&
        ![288, 322, 337, 400, 450, 457, 458, 516, 517, 591].includes(
          Number(sourceId),
        ),
    );
    assert.equal(dataType, "TACO Table 1");
    assert.equal(record.sourceSha256, taco);
    assert.equal(record.source, workbook);
    assert.equal(record.evidence, terms);
    assert.equal(
      record.terms,
      "Partial or full reproduction with source attribution",
    );
    assert.equal(record.attribution, attribution);
    assert.equal(edition, "4th revised and expanded edition, 2011");
  } else {
    assert.notEqual(dataType, "TACO Table 1");
    assert.equal(record.sourceSha256, originals[sourceId] ?? batch);
    assert.equal(
      record.source,
      "https://api.nal.usda.gov/fdc/v1/food/" + sourceId,
    );
    assert.equal(
      record.evidence,
      "https://fdc.nal.usda.gov/food-details/" + sourceId + "/nutrients",
    );
    assert.equal(record.terms, "CC0 1.0 Universal");
    const date = edition.split(" / ")[1];
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(edition, dataType + " / " + date);
    assert.equal(
      record.attribution,
      "USDA Agricultural Research Service. FoodData Central. " +
        dataType +
        ". " +
        date +
        ".",
    );
  }
  const energy = measure(record.millikilocalories, 1000000);
  const protein = measure(record.proteinMilligrams, 100000);
  const fat = measure(record.fatMilligrams, 100000);
  const carbohydrate = measure(record.carbohydrateMilligrams, 100000);
  assert.ok(
    energy !== null &&
      record.proteinMilligrams +
        record.fatMilligrams +
        record.carbohydrateMilligrams <=
        100000,
  );
  const id = dataset.toLowerCase() + "-" + sourceId;
  return {
    id,
    sourceId,
    barcode: record.barcode,
    name,
    locale,
    market,
    category,
    preparation,
    energy,
    protein,
    fat,
    carbohydrate,
    path: (brazil ? "/alimentos/" : "/en-us/foods/") + id + "/",
    source: brazil ? "TACO" : "USDA FoodData Central",
    edition,
    sourceUrl: brazil
      ? "https://nepa.unicamp.br/publicacoes/"
      : record.evidence,
    terms: brazil ? terms : "https://fdc.nal.usda.gov/",
    attribution: record.attribution,
    license: brazil ? "TACO-4-attribution" : "CC0-1.0",
    measurementBasis: "100 g",
    sourceSha256: record.sourceSha256,
  };
}
export function loadSnapshot(bytes) {
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    sourceDigest,
    "Catalog snapshot changed. Revalidate original sources.",
  );
  const foods = JSON.parse(bytes).map(candidate);
  assert.equal(new Set(foods.map((food) => food.id)).size, 603);
  assert.equal(foods.length, 603);
  return foods;
}
const fullSnapshot = loadSnapshot(
  readFileSync(new URL("./data/food-candidates.json", import.meta.url)),
);

const previewIds = new Set([
  "taco-3",
  "taco-561",
  "taco-157",
  "taco-107",
  "taco-153",
  "taco-226",
  "taco-179",
  "taco-7",
  "taco-163",
  "fdc-1879205",
]);
export const webFoods =
  process.env.CAL_WEB_PAGES === "1"
    ? fullSnapshot.filter(
        (food) =>
          previewIds.has(food.id) &&
          ["TACO-4-attribution", "CC0-1.0"].includes(food.license) &&
          food.measurementBasis === "100 g" &&
          food.attribution &&
          [food.energy, food.protein, food.fat, food.carbohydrate].every(
            Number.isFinite,
          ),
      )
    : fullSnapshot;
