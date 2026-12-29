import { guidePairs } from "../guides.js";
import { generateFoods } from "../food-pages.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  direction,
  decimal,
  parseDecimal,
  marketOrder,
} from "../public/locale.js";
const read = (path) => readFileSync("dist/" + path, "utf8");

test("formats and directions follow language and script, never market", () => {
  assert.equal(direction("he-IL"), "rtl");
  assert.equal(direction("ar-SA"), "rtl");
  assert.equal(direction("ar-Latn"), "ltr");
  assert.equal(direction("en-IL"), "ltr");
  assert.equal(decimal(70.5, "pt-BR", "kilogram"), "70,5 kg");
  assert.equal(decimal(70.5, "en-US", "kilogram"), "70.5 kg");
  for (const locale of ["ar-SA-u-nu-arab", "he-IL", "en-US", "pt-BR"]) {
    assert.equal(parseDecimal(decimal(70.5, locale), locale), 70.5);
  }
  assert.ok(Number.isNaN(parseDecimal("1,000.50", "en-US")));
});
test("explicit markets outrank current and origin without inferred defaults", () => {
  assert.deepEqual(marketOrder({ language: "en-US" }), []);
  assert.deepEqual(
    marketOrder({ selected: "BR", current: "US", origin: "BR" }),
    ["BR", "US"],
  );
  assert.deepEqual(
    marketOrder({ current: "SA", origin: "IL", selected: "XX" }),
    ["SA", "IL"],
  );
});
test("reciprocal alternates only for translated pages", () => {
  const count = (locale) =>
    guidePairs.length +
    Array.from(generateFoods().values()).filter((value) => value === locale)
      .length;
  const english = read("sitemap-en-US.xml");
  assert.equal(english.match(/<url>/g).length, 2 + count("en-US"));
  assert.equal(
    read("sitemap-pt-BR.xml").match(/<url>/g).length,
    28 + count("pt-BR"),
  );
  assert.equal(read("sitemap.xml").match(/<sitemap>/g).length, 2);
  for (const [source, target] of [
    ["", "en-us/"],
    ["calculadoras/imc/", "en-us/calculators/bmi/"],
  ]) {
    for (const path of [source, target]) {
      const html = read(path + "index.html");
      const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
      const base = new URL(canonical).origin;
      assert.equal(canonical, base + "/" + path);
      for (const [tag, name] of [
        ["pt-BR", source],
        ["en-US", target],
        ["x-default", source],
      ]) {
        assert.ok(
          html.includes(
            'hreflang="' + tag + '" href="' + base + "/" + name + '"',
          ),
        );
      }
    }
  }
  assert.doesNotMatch(read("calculadoras/ritmo/index.html"), /hreflang=/);
});
