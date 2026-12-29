import test from "node:test";
import assert from "node:assert/strict";
import * as models from "../public/clinical.js";
import { clinicalContent, clinicalTools } from "../locales/clinical.js";

const {
  gestationalAge,
  gestationalWeightGain,
  conceptionInPregnancy,
  dueDate,
  ovulation,
  conceptionWindow,
  menstrualCycle,
} = models;
const cycle = Object.freeze({
  lastPeriod: "2024-01-01",
  regular: true,
  cycleDays: 28,
});
const weight = Object.freeze({
  adult: true,
  singleton: true,
  prePregnancyKg: 60,
  heightCm: 160,
});

test("elapsed gestation uses day zero and full weeks", () => {
  for (let elapsed = 0; elapsed <= 294; elapsed++) {
    const asOf = new Date(Date.UTC(2024, 0, 1 + elapsed))
      .toISOString()
      .slice(0, 10);
    const { weeks, days } = gestationalAge({ ...cycle, asOf });
    assert.equal(weeks * 7 + days, elapsed);
    assert.ok(days >= 0 && days < 7);
  }
  for (const asOf of ["2023-12-31", "2024-10-22", null]) {
    assert.throws(() => gestationalAge({ ...cycle, asOf }), RangeError);
  }
});

test("civil dates survive leap years, DST and year changes", () => {
  assert.deepEqual(
    gestationalAge({ lastPeriod: "2024-02-28", asOf: "2024-03-01" }),
    { weeks: 0, days: 2 },
  );
  assert.deepEqual(
    gestationalAge({ lastPeriod: "2024-03-09", asOf: "2024-03-11" }),
    { weeks: 0, days: 2 },
  );
  assert.deepEqual(dueDate(cycle), { estimatedDueDate: "2024-10-07" });
  assert.deepEqual(dueDate({ lastPeriod: "2023-01-01" }), {
    estimatedDueDate: "2023-10-08",
  });
  assert.deepEqual(conceptionInPregnancy({ dueDate: "2024-10-07" }), {
    estimatedConception: "2024-01-15",
  });
  assert.deepEqual(menstrualCycle({ ...cycle, lastPeriod: "2023-12-16" }), {
    nextPeriod: "2024-01-13",
  });
});

test("strict ISO dates and calendar overflow", () => {
  for (const lastPeriod of [
    null,
    undefined,
    12,
    {},
    "",
    "2024-1-1",
    "2024-01-01Z",
    "2024-02-30",
    "2023-02-29",
    "2024-04-31",
    "2024-00-01",
    "2024-01-01T00:00:00Z",
  ]) {
    assert.throws(() => dueDate({ lastPeriod }), RangeError);
    assert.throws(() => menstrualCycle({ ...cycle, lastPeriod }), RangeError);
  }
  assert.throws(() => dueDate({ lastPeriod: "9999-12-31" }), RangeError);
  assert.throws(
    () => conceptionInPregnancy({ dueDate: "1000-01-01" }),
    RangeError,
  );
});

test("ASRM calendar examples use one-based cycle days", () => {
  assert.deepEqual(ovulation(cycle), {
    estimatedOvulation: "2024-01-14",
    cycleDay: 14,
  });
  assert.deepEqual(conceptionWindow(cycle), {
    start: "2024-01-09",
    end: "2024-01-14",
  });
  assert.deepEqual(conceptionWindow({ ...cycle, cycleDays: 30 }), {
    start: "2024-01-11",
    end: "2024-01-16",
  });
  for (let cycleDays = 24; cycleDays <= 38; cycleDays++) {
    const data = { ...cycle, cycleDays };
    const { start, end } = conceptionWindow(data);
    assert.equal(end, ovulation(data).estimatedOvulation);
    assert.equal(Date.parse(end) - Date.parse(start), 5 * 86400000);
    assert.equal(
      Date.parse(menstrualCycle(data).nextPeriod) - Date.parse(data.lastPeriod),
      cycleDays * 86400000,
    );
  }
});

test("cycle forecasts require regularity and integer days in scope", () => {
  for (const model of [menstrualCycle, ovulation, conceptionWindow]) {
    for (const cycleDays of [23, 39, 28.1, NaN, Infinity, "28", null]) {
      assert.throws(() => model({ ...cycle, cycleDays }), RangeError);
    }
    for (const regular of [false, "yes", "no", 1, undefined]) {
      assert.throws(() => model({ ...cycle, regular }), RangeError);
    }
  }
});

test("Brazilian Ministry table 9, all cutoffs at 1.60 m before rounding", () => {
  for (const [prePregnancyKg, minimumKg, maximumKg] of [
    [47.35, 9.7, 12.2],
    [47.36, 8, 12],
    [63.99, 8, 12],
    [64, 7, 9],
    [76.79, 7, 9],
    [76.8, 5, 7.2],
  ]) {
    assert.deepEqual(gestationalWeightGain({ ...weight, prePregnancyKg }), {
      minimumKg,
      maximumKg,
      throughWeek: 40,
    });
  }
  assert.equal(
    gestationalWeightGain({ ...weight, heightCm: 180, prePregnancyKg: 81 })
      .minimumKg,
    7,
  );
});

test("unsupported population, invalid numbers, precision and unit errors", () => {
  for (const key of ["adult", "singleton"]) {
    for (const value of [undefined, false, "true", "no", 1]) {
      assert.throws(
        () => gestationalWeightGain({ ...weight, [key]: value }),
        RangeError,
      );
    }
  }
  for (const key of ["heightCm", "prePregnancyKg"]) {
    for (const value of [
      undefined,
      NaN,
      Infinity,
      -1,
      0,
      1.6,
      1000,
      "160",
      81.001,
    ]) {
      assert.throws(
        () => gestationalWeightGain({ ...weight, [key]: value }),
        RangeError,
      );
    }
  }
});

test("registry exposes seven callable tools, warnings and HTTPS sources", () => {
  assert.equal(clinicalTools.length, 7);
  assert.equal(new Set(clinicalTools.map((tool) => tool.slug)).size, 7);
  assert.deepEqual(
    Object.keys(models).sort(),
    Object.keys(clinicalContent).sort(),
  );
  clinicalTools.forEach((tool, index) => {
    assert.equal(tool.index, index);
    assert.equal(tool.group, 1);
    assert.ok(tool.paragraphs.join(" ").includes("Estimativa educativa"));
    assert.ok(tool.sources.length);
    for (const [, url] of tool.sources)
      assert.equal(new URL(url).protocol, "https:");
    assert.throws(() => models[tool.id](), RangeError);
    const values = {
      ...cycle,
      ...weight,
      asOf: "2024-02-01",
      dueDate: "2024-10-07",
    };
    const input = Object.fromEntries(
      tool.fields.map(({ name }) => [name, values[name]]),
    );
    assert.doesNotThrow(() => models[tool.id](input));
  });
});
