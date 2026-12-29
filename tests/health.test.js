import test from "node:test";
import assert from "node:assert/strict";
import { calculateHealth } from "../public/health.js";
import { healthPages } from "../locales/health.js";

const examples = {
  egfr: {
    population: "stable",
    assay: "idms",
    age: 50,
    sex: "female",
    creatinine: 0.7,
    creatinineUnit: "mgdl",
  },
  bodyType: { units: "metric", waist: 80, hip: 100 },
  bsa: { units: "metric", weight: 80, height: 180 },
  bac: { sample: "whole", concentration: 4, concentrationUnit: "mgdl" },
};
const calculate = (id, changes = {}) =>
  calculateHealth(id, Object.freeze({ ...examples[id], ...changes }));
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, actual + " vs " + expected);
}

test("CKD-EPI 2021 independent reference values below, at and above both pivots", () => {
  for (const [sex, creatinine, expected] of [
    ["female", 0.35, 124.4419209025],
    ["female", 0.7, 105.2976011491],
    ["female", 1.4, 45.8334429971],
    ["male", 0.45, 128.2770676309],
    ["male", 0.9, 104.0490129932],
    ["male", 1.8, 45.2899634358],
  ]) {
    near(calculate("egfr", { sex, creatinine }).headline, expected);
    near(
      calculate("egfr", {
        sex,
        creatinine: creatinine * 88.4,
        creatinineUnit: "umol",
      }).headline,
      expected,
    );
  }
  near(
    calculate("egfr", { age: 51 }).headline / calculate("egfr").headline,
    0.9938,
  );
  assert.equal(calculate("egfr").unit, "mL/min/1,73 m²");
});
test("unsupported contexts and specimen units fail closed", () => {
  for (const age of [17, 18.5, 121])
    assert.equal(calculate("egfr", { age }).error, "age");
  for (const age of [18, 120]) assert.ok(calculate("egfr", { age }).headline);
  for (const data of [
    { sex: "unknown" },
    { population: "other" },
    { assay: "unknown" },
    { creatinineUnit: "mg/L" },
    { creatinine: 0.01 },
    { creatinine: 31 },
  ])
    assert.ok(calculate("egfr", data).error);
  for (const sample of ["serum", "breath", "plasma", "other"])
    assert.equal(calculate("bac", { sample }).error, "sample");
});
test("circumferences are geometry only with a shared chart unit", () => {
  assert.deepEqual(calculate("bodyType").rows, [
    { key: "waist", value: 80, unit: "cm" },
    { key: "hip", value: 100, unit: "cm" },
  ]);
  assert.equal(calculate("bodyType").headline, 80);
  assert.equal(calculate("bodyType", { waist: 110 }).headline, 110);
  assert.equal(
    calculate("bodyType", { units: "imperial", waist: 32, hip: 40 }).headline,
    80,
  );
  near(
    calculate("bodyType", { units: "imperial", waist: 32, hip: 40 }).rows[0]
      .value,
    81.28,
  );
  for (const hip of [0, 19, 301])
    assert.equal(calculate("bodyType", { hip }).error, "tape");
});
test("Mosteller and imperial equivalence", () => {
  assert.equal(calculate("bsa").headline, 2);
  near(
    calculate("bsa", {
      units: "imperial",
      weight: 80 / 0.45359237,
      height: 180 / 2.54,
    }).headline,
    2,
  );
  for (const weight of [19, 501])
    assert.equal(calculate("bsa", { weight }).error, "weight");
  for (const height of [1.8, 251])
    assert.equal(calculate("bsa", { height }).error, "height");
});
test("blood unit conversion preserves sub-centigram values in two-decimal renderer", () => {
  for (const [concentrationUnit, concentration] of [
    ["mgdl", 4],
    ["mgl", 40],
    ["gl", 0.04],
    ["gdl", 0.004],
  ]) {
    const result = calculate("bac", { concentration, concentrationUnit });
    assert.equal(result.headline, 4);
    assert.deepEqual(
      result.rows.map((row) => row.value),
      [40, "0,04", "0,004"],
    );
  }
  assert.deepEqual(
    calculate("bac", { concentration: 0.01 }).rows.map((row) => row.value),
    [0.1, "0,0001", "0,00001"],
  );
  assert.equal(calculate("bac", { concentration: 0 }).headline, 0);
  assert.equal(calculate("bac", { concentration: 1000 }).headline, 1000);
  for (const concentration of [-1, 0.001, 1001, 1e-50])
    assert.equal(calculate("bac", { concentration }).error, "concentration");
});
test("registry and translated result labels, errors and mandatory fields", () => {
  assert.deepEqual(
    healthPages.map((page) => page.index),
    [5, 6, 7, 8],
  );
  assert.equal(calculateHealth("__proto__", {}).error, "invalid");
  for (const page of healthPages) {
    const { id, fields, labels, errors, sources } = page;
    assert.equal(page.group, 2);
    assert.ok(page.scope && page.paragraphs.length >= 2);
    assert.ok(
      sources.length >= 2 &&
        sources.every(([, url]) => new URL(url).protocol === "https:"),
    );
    for (const row of calculate(id).rows)
      assert.ok(labels[row.key] && row.unit);
    assert.deepEqual(
      fields.map((f) => f.name).sort(),
      Object.keys(examples[id]).sort(),
    );
    for (const field of fields) {
      for (const value of [
        undefined,
        null,
        "",
        NaN,
        Infinity,
        "__proto__",
        "constructor",
      ]) {
        const failure = calculate(id, { [field.name]: value });
        assert.ok(errors[failure.error], id + " " + field.name + " " + value);
        assert.equal(failure.headline, undefined);
      }
    }
  }
});
