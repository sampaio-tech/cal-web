import test from "node:test";
import assert from "node:assert/strict";
import { calculateNutrition } from "../public/nutrition.js";
const sample = {
  population: "adult",
  age: 30,
  sex: "female",
  units: "metric",
  weight: 60,
  height: 160,
  level: 1.85,
  activity: "active",
  energy: 1800,
  carbohydrate: 50,
  protein: 20,
  fat: 30,
};
const solve = (id, override = {}) =>
  calculateNutrition(id, { ...sample, ...override });
const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.00001, actual + " vs " + expected);

test("Schofield changes at ages 30 and 60 for both equation sets", () => {
  for (const [age, female, male] of [
    [19, 1375.68, 1595.62],
    [29, 1375.68, 1595.62],
    [30, 1333.16, 1561.42],
    [59, 1333.16, 1561.42],
    [60, 1203.42, 1290.36],
  ]) {
    close(solve("bmr", { age }).headline, female);
    close(solve("bmr", { age, sex: "male" }).headline, male);
  }
});
test("FAO example and physical activity limits", () => {
  const example = solve("tdee", { age: 25, weight: 55 });
  assert.equal(Math.round(example.headline / 10) * 10, 2410);
  for (const level of [1.4, 2.4]) {
    const result = solve("tdee", { level });
    close(result.rows[0].value + result.rows[1].value, result.headline);
  }
  for (const level of [1.399, 2.401, NaN])
    assert.equal(solve("tdee", { level }).error, "level");
});
test("Health Canada adult equations across categories", () => {
  for (const [sex, expected] of [
    ["female", [1992.4, 2149.87, 2286.75, 2506.33]],
    ["male", [2314.17, 2480.97, 2677.72, 2801.42]],
  ]) {
    for (const [index, activity] of [
      "inactive",
      "low",
      "active",
      "very",
    ].entries()) {
      close(solve("calorie", { sex, activity }).headline, expected[index]);
    }
  }
});
test("international pounds and inches match SI", () => {
  for (const id of ["bmr", "calorie", "tdee"]) {
    close(
      solve(id, { units: "imperial", weight: 150, height: 70 }).headline,
      solve(id, { weight: 68.0388555, height: 177.8 }).headline,
    );
  }
});
test("adult scope and invalid data suppress outputs", () => {
  for (const id of [
    "bmr",
    "calorie",
    "tdee",
    "macro",
    "protein",
    "fat",
    "carbohydrate",
  ]) {
    for (const override of [
      { age: 18 },
      { age: 19.1 },
      { age: 121 },
      { population: "other" },
    ])
      assert.ok(solve(id, override).error);
  }
  for (const override of [
    { weight: 0 },
    { height: Infinity },
    { sex: "" },
    { activity: "" },
    { units: "unknown" },
  ])
    assert.ok(solve("calorie", override).error);
});
test("macronutrients conserve energy and enforce reference boundaries", () => {
  assert.deepEqual(
    solve("macro").rows.map((row) => row.value),
    [225, 90, 60],
  );
  assert.equal(solve("macro", { protein: 19 }).error, "sum");
  for (const [id, low, high, grams] of [
    ["protein", 10, 35, 90],
    ["fat", 20, 35, 60],
    ["carbohydrate", 45, 65, 225],
  ]) {
    close(solve(id).headline, grams);
    for (const percentage of [low, high])
      assert.ok(solve(id, { [id]: percentage }).headline);
    for (const percentage of [low - 0.01, high + 0.01])
      assert.equal(solve(id, { [id]: percentage }).error, "percentage");
    assert.ok(solve(id, { energy: 0 }).error);
  }
});
