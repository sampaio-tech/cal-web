import test from "node:test";
import assert from "node:assert/strict";
import { solve, clock } from "../public/pace.js";
const sample = {
  target: "pace",
  distance: 5,
  unit: "km",
  basis: "km",
  duration: "00:25:00",
  pace: "05:00",
};
test("all three modes agree", () => {
  for (const target of ["distance", "duration", "pace"]) {
    assert.deepEqual(solve({ ...sample, target, [target]: undefined }), {
      distance: 5,
      duration: 1500,
      pace: 300,
      speed: 12,
    });
  }
});
test("meters and international miles", () => {
  assert.equal(solve({ ...sample, unit: "m", distance: 5000 }).pace, 300);
  assert.equal(clock(solve({ ...sample, basis: "mi" }).pace), "08:03");
  assert.equal(
    clock(
      solve({ ...sample, target: "duration", unit: "mi", distance: 1 })
        .duration,
      true,
    ),
    "00:08:03",
  );
  assert.equal(clock(3599.7, true), "01:00:00");
});
test("rejects malformed durations, zero and invalid units", () => {
  for (const change of [
    { duration: "00:60:00" },
    { duration: "00:00:00" },
    { distance: 0 },
    { unit: "ft" },
    { target: "duration", pace: "05:60" },
  ])
    assert.equal(solve({ ...sample, ...change }), null);
});
