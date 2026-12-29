import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateFitness } from "../public/fitness.js";
import { fitnessPages } from "../locales/fitness.js";
const common = {
  units: "metric",
  population: "adult",
  age: 40,
  height: 200,
  weight: 100,
  sex: "male",
};
const run = (id, changes = {}) =>
  calculateFitness(id, { ...common, ...changes });
const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-7, actual + " versus " + expected);
test("body composition uses both branches and reconciles body mass", () => {
  close(run("fatPercentage").headline, 23);
  close(run("leanMass").headline, 77);
  close(run("fatPercentage", { sex: "female" }).headline, 33.8);
  assert.equal(run("leanMass", { age: 84 }).error, "sample");
  assert.equal(run("fatPercentage", { height: 120 }).error, "sample");
});
test("height conversion preserves the open upper reference point", () => {
  assert.deepEqual(
    run("weightRange").rows.map((r) => r.value),
    [74, 100],
  );
  close(run("referenceWeight", { height: 170, target: 22 }).headline, 63.58);
  close(
    run("referenceWeight", { units: "imperial", height: 70, target: 22 })
      .headline,
    153.32764085074888,
  );
  assert.equal(run("referenceWeight", { target: 25 }).error, "invalid");
});
test("activity separates gross and above-rest energy", () => {
  const values = run("activity", { minutes: 30, met: 4 });
  assert.deepEqual(
    values.rows.map((row) => row.value),
    [50, 150],
  );
  assert.equal(values.headline, 200);
  close(
    run("activity", { units: "imperial", weight: 100, minutes: 60, met: 1 })
      .headline,
    45.359237,
  );
  for (const met of [0, 31, NaN])
    assert.equal(run("activity", { met, minutes: 30 }).error, "invalid");
  assert.equal(
    run("activity", { age: 60, minutes: 30, met: 4 }).error,
    "activityAge",
  );
});
test("a single rep returns the load and ten use the reference denominator", () => {
  close(run("singleLift", { repetitions: 1 }).headline, 100);
  close(run("singleLift", { weight: 74.98, repetitions: 10 }).headline, 100);
  for (const repetitions of [0, 1.5, 11])
    assert.equal(run("singleLift", { repetitions }).error, "invalid");
});
test("heart rate uses unrounded endpoints", () => {
  assert.deepEqual(
    run("heartRate").rows.map((r) => r.value),
    [90, 126, 153],
  );
  assert.equal(run("heartRate", { age: 20 }).headline, 194);
});
test("all fitness tools gate the declared adult context", () => {
  for (const { id } of fitnessPages) {
    assert.equal(run(id, { population: "other" }).error, "population");
    assert.equal(run(id, { age: 19 }).error, "population");
  }
});
