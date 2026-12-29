import test from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../public/body-mass.js";

const sample = { age: 20, weight: 80, height: 200, units: "metric" };

test("adult reference interval excludes its upper bound", () => {
  assert.deepEqual(calculate(sample), {
    index: 20,
    prime: 0.8,
    ponderal: 10,
    category: 1,
    lower: 74,
    upper: 100,
  });
});
test("exact boundaries and values immediately below", () => {
  for (const [position, weight] of [74, 100, 120, 140, 160].entries()) {
    assert.equal(calculate({ ...sample, weight }).category, position + 1);
    assert.equal(
      calculate({ ...sample, weight: weight - 0.001 }).category,
      position,
    );
  }
});
test("imperial units use exact SI conversions", () => {
  const result = calculate({
    ...sample,
    units: "imperial",
    weight: 150,
    height: 70,
  });
  assert.ok(Math.abs(result.index - 21.5225) < 0.001);
});
test("age-specific assessment is separate", () => {
  for (const age of [1, 2, 19]) {
    assert.deepEqual(calculate({ ...sample, age }), { error: "percentile" });
  }
});
test("invalid input returns no estimate", () => {
  for (const field of ["height", "weight", "age"]) {
    for (const value of [0, -1, Infinity, NaN]) {
      assert.ok(calculate({ ...sample, [field]: value }).error);
    }
  }
});
