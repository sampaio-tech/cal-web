import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dishes, activities } from "../guide-data.js";
import { webFoods } from "../market-data.js";
import { totals, guidePairs } from "../guides.js";
const html = (path) => readFileSync("dist" + path + "index.html", "utf8");
test("recipe portions use edible mass, original keys, source precision and a final division", () => {
  const [rice, fruit, avocado] = dishes;
  const bowl = totals(rice, webFoods);
  assert.equal(bowl.portion, 283);
  assert.deepEqual(bowl.values, [242.94582, 8.61791, 49.88898, 0.9272]);
  const fruitTotals = totals(fruit, webFoods);
  assert.equal(fruitTotals.portion, 200);
  assert.ok(
    Math.abs(
      fruitTotals.values[0] - (1.2 * 40.157 + 0.6 * 91.529 + 0.2 * 393.823),
    ) < 1e-8,
  );
  assert.equal(totals(avocado, webFoods).values[3], 6.8227);
  assert.deepEqual(
    totals({ ...rice, ingredients: rice.ingredients.toReversed() }, webFoods)
      .values,
    bowl.values,
  );
});
test("missing, duplicate, wrong-market and raw ingredients stop rendering", () => {
  const ingredient = webFoods.find((r) => r.id === "taco-3");
  const other = webFoods.filter((r) => r !== ingredient);
  for (const addition of [
    [],
    [ingredient, ingredient],
    [{ ...ingredient, market: "US" }],
    [{ ...ingredient, preparation: "raw" }],
    [{ ...ingredient, fat: -0.5 }],
  ]) {
    assert.throws(() => totals(dishes[0], other.concat(addition)));
  }
  for (const g of [0, -3, Infinity, 1.5])
    assert.throws(() =>
      totals({ servings: 2, ingredients: [["3", g, "cooked"]] }, webFoods),
    );
  const unknown = totals(
    dishes[0],
    other.concat({ ...ingredient, protein: null }),
  );
  assert.equal(unknown.values[1], null);
  assert.equal(unknown.values[0], 242.94582);
});
test("real editorial pairs and structured ingredients link to original records", () => {
  assert.equal(guidePairs.length, 5 + activities.length);
  for (const pair of guidePairs) {
    const pt = html(pair.source),
      en = html(pair.path);
    assert.notEqual(pt, en);
    for (const content of [pt, en]) {
      for (const [lang, path] of [
        ["pt-BR", pair.source],
        ["en-US", pair.path],
        ["x-default", pair.source],
      ]) {
        assert.ok(
          content.includes(
            'hreflang="' +
              lang +
              '" href="' +
              (process.env.SITE_ORIGIN ?? "http://localhost:8080") +
              path +
              '"',
          ),
        );
      }
      const schema = JSON.parse(
        content.match(
          /<script type="application\/ld\+json">([^<]+)<\/script>/,
        )[1],
      );
      const dish = dishes.find((d) => d.id === pair.id);
      if (!dish) continue;
      assert.equal(schema["@type"], "Recipe");
      assert.equal(schema.recipeInstructions.length, 4);
      assert.equal(schema.recipeIngredient.length, dish.ingredients.length);
      for (const [id] of dish.ingredients) {
        const food = webFoods.find((row) => row.id === "taco-" + id);
        assert.ok(content.includes('href="' + food.path + '"'));
        assert.ok(schema.recipeIngredient.some((s) => s.endsWith(food.name)));
        assert.ok(html(food.path).includes(food.name));
      }
    }
  }
});
test("exercise references preserve individual Compendium values and static estimates", () => {
  const expected = {
    17152: 2.8,
    17190: 3.8,
    17200: 4.8,
    12020: 7.5,
    12030: 8.5,
    "01010": 4,
    "01016": 7,
    "02054": 3.5,
    "02103": 1.8,
    "03040": 3,
    "03030": 5.5,
    18240: 5.8,
    18230: 9.8,
    18255: 4.8,
    18355: 5.5,
  };
  assert.equal(activities.length, 15);
  assert.deepEqual(
    Object.fromEntries(activities.map(([id, met]) => [id, met])),
    expected,
  );
  for (const path of ["/exercicios/", "/en-us/exercises/"]) {
    const page = html(path);
    assert.equal((page.match(/data-met=/g) ?? []).length, 15);
    assert.match(page, /<td>133<\/td>/);
    for (const [code, , slug] of activities) {
      assert.ok(page.includes("https://pacompendium.com/" + slug + "/"));
      assert.ok(page.includes("· " + code));
    }
  }
});

test("one linked bilingual exercise pair per source code", () => {
  for (const [code, met, group, pt, en] of activities) {
    const pair = guidePairs.find((x) => x.id === "activity-" + code);
    for (const [root, path, name] of [
      ["/exercicios/", pair.source, pt],
      ["/en-us/exercises/", pair.path, en],
    ]) {
      assert.ok(html(root).includes('href="' + path + '"'));
      const body = html(path);
      assert.ok(
        body.includes(name) &&
          body.includes('data-met="' + met + '"') &&
          body.includes("https://pacompendium.com/" + group + "/"),
      );
      assert.equal((body.match(/data-met=/g) ?? []).length, 1);
    }
  }
});
