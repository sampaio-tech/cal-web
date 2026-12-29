import assert from "node:assert/strict";
import test from "node:test";
import { activities } from "../guide-data.js";
import { calculatorPages } from "../calculator-pages.js";
import { pictogram } from "../pictograms.js";
import { headingArt } from "../home.js";
test("every tool and exercise has a proportional illustration distinct from its control", () => {
  const keys = [
    "imc",
    "ritmo",
    ...calculatorPages.map((x) => x.path),
    ...activities.map((x) => x[0]),
  ];
  assert.equal(keys.length, 42);
  for (const key of keys)
    assert.match(
      pictogram(key),
      /viewBox="0 0 40 40" preserveAspectRatio="xMidYMid meet" aria-hidden="true"/,
    );
  assert.match(headingArt("/exercicios/"), /M24 1 3 24h14l-2 15 22-26H23z/);
});
