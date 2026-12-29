import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { candidate, loadSnapshot, webFoods } from "../market-data.js";
import { gtin, amount, portion, filterFoods } from "../public/food-model.js";
import { marketArtifacts, generateFoods } from "../food-pages.js";
const rows = JSON.parse(readFileSync("data/food-candidates.json"));
const rice = webFoods.find((item) => item.id === "taco-3");

test("snapshot counts, quarantine and identities stay exact", () => {
  assert.equal(webFoods.filter((item) => item.market === "BR").length, 587);
  assert.equal(webFoods.filter((item) => item.market === "US").length, 16);
  assert.equal(new Set(webFoods.map((item) => item.path)).size, 603);
  assert.equal(rice.name, "Arroz, tipo 1, cozido");
  assert.equal(rice.energy, 128.258);
  assert.equal(webFoods.find((item) => item.id === "taco-561").energy, 76.424);
  assert.equal(
    webFoods.find((item) => item.id === "fdc-2346402").protein,
    2.063,
  );
  assert.ok(!webFoods.some((item) => item.id === "taco-288"));
  assert.ok(
    !rows.some((item) =>
      ["permission", "quality", "verifiedAliases"].some((key) =>
        Object.hasOwn(item, key),
      ),
    ),
  );
});
test("reject cross-market relabeling, altered content and incomplete rights", () => {
  assert.throws(() => loadSnapshot(JSON.stringify(rows.slice(1))));
  for (const market of ["BR", "US"]) {
    const reference = rows.find((item) => item.country === market);
    for (const override of [
      { country: "IL" },
      { country: "SA" },
      { terms: "" },
      { source: "https://example.org" },
      { attribution: "" },
      { sourceSha256: "" },
      { edition: "" },
      { language: "ar-SA" },
      { permission: "partner-only" },
      { basis: "per_serving" },
      { category: "" },
      { fatMilligrams: -1 },
      { proteinMilligrams: 100001 },
      { marketEvidence: "" },
    ]) {
      assert.throws(() => candidate({ ...reference, ...override }));
    }
  }
});
test("edible portions retain nulls, zero and source precision", () => {
  assert.equal(portion(rice, 50).energy, 64.129);
  assert.equal(portion(rice, 200).carbohydrate, 56.12);
  assert.equal(
    portion(
      webFoods.find((item) => item.id === "taco-258"),
      150,
    ).protein,
    null,
  );
  assert.equal(
    portion(
      webFoods.find((item) => item.id === "fdc-333374"),
      150,
    ).carbohydrate,
    0,
  );
  assert.equal(amount(null, "pt-BR", "g"), "—");
  for (const mass of [0, -1, Infinity, NaN, 10001])
    assert.equal(portion(rice, mass), null);
});
test("search ranks markets without hiding secondary sources", () => {
  assert.equal(filterFoods(webFoods, { order: ["US", "BR"] })[0].market, "US");
  assert.equal(filterFoods(webFoods, { order: ["BR", "US"] })[0].market, "BR");
  assert.ok(
    filterFoods(webFoods, { market: "BR", text: "feijao carioca" }).some(
      (food) => food.id === "taco-561",
    ),
  );
  assert.equal(
    filterFoods(webFoods, { market: "US", category: "Cereais e derivados" })
      .length,
    0,
  );
  assert.equal(filterFoods(webFoods, { text: "%%%" }).length, 0);
});
test("indexes and all static pages remain linked and unpromoted", () => {
  const files = marketArtifacts();
  const manifest = JSON.parse(files.get("catalog/markets.json"));
  for (const market of manifest.markets) {
    assert.equal(
      market.search.reduce((count, part) => count + part.count, 0),
      market.count,
    );
    assert.ok(market.search.every((part) => part.count <= 150));
  }
  const pages = generateFoods();
  for (const food of webFoods) {
    assert.equal(pages.get(food.path), food.locale);
    const html = readFileSync("dist" + food.path + "index.html", "utf8");
    assert.match(html, /name="robots" content="noindex"/);
    assert.ok(html.includes(food.attribution));
  }
});
test("GTIN preserves zeros and exact product matches precede regional preferences", () => {
  const products = webFoods.filter((row) => row.barcode);
  assert.equal(products.length, 6);
  for (const product of products) {
    const decoy = { market: "BR", name: product.barcode };
    assert.equal(
      filterFoods([decoy, ...webFoods], {
        text: product.barcode,
        order: ["BR"],
      })[0],
      product,
    );
  }
  const row = rows.find((item) => item.barcode === "082063199112");
  assert.throws(() => candidate({ ...row, barcode: "082063199113" }));
  assert.throws(() => candidate({ ...rows[0], barcode: "082063199112" }));
  assert.equal(
    filterFoods(
      [
        { name: "Rice flour", market: "BR" },
        { name: "Rice", market: "US" },
      ],
      { text: "rice", order: ["BR"] },
    )[0].market,
    "US",
  );
});
test("immutable paths match exact payloads and mutable indexes require revalidation", async () => {
  const { createHash } = await import("node:crypto");
  const files = marketArtifacts();
  assert.deepEqual(files, marketArtifacts());
  for (const market of JSON.parse(files.get("catalog/markets.json")).markets) {
    for (const part of [market, ...market.search]) {
      const bytes = files.get(part.path.slice(1));
      assert.equal(
        part.version,
        createHash("sha256").update(bytes).digest("hex"),
      );
      assert.equal(part.path, "/catalog/objects/" + part.version + ".json");
    }
  }
  const headers = readFileSync("dist/_headers", "utf8");
  assert.ok(
    headers.includes(
      "/catalog/objects/*\n  Cache-Control: public, max-age=31536000, immutable",
    ),
  );
  for (const path of ["markets", "manifest"])
    assert.ok(
      headers.includes(
        "/catalog/" +
          path +
          ".json\n  Cache-Control: public, max-age=0, must-revalidate",
      ),
    );
});
test("USDA 1879205 is identified by product, independent of region or UI language", () => {
  for (const text of ["016346132626", "0016346132626", "00016346132626"]) {
    assert.equal(gtin(text), "00016346132626");
    const results = filterFoods(webFoods, { text, order: ["BR", "US"] });
    assert.equal(results.length, 1);
    const [row] = results;
    assert.deepEqual(
      [row.id, row.market, row.name, row.energy],
      ["fdc-1879205", "US", "THORNTONS, 70% DARK CHOCOLATE", 567],
    );
    assert.deepEqual(filterFoods(webFoods, { text, market: "BR" }), []);
  }
  for (const text of ["016346132627", "012345678905", "000016346132626"])
    assert.deepEqual(filterFoods(webFoods, { text }), []);
  assert.equal(gtin(16346132626), null);
});
