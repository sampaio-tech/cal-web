import assert from "node:assert/strict";
import { calculatorPages } from "../calculator-pages.js";
const sample = {
  population: "adult",
  height: "200",
  weight: "100",
  age: "40",
  sex: "male",
  repetitions: "1",
  target: "22",
  met: "4",
  minutes: "30",
};
const cycle = {
  lastPeriod: "2024-01-01",
  regular: "yes",
  cycleDays: "28",
  asOf: "2024-02-01",
};
const scenarios = {
  gestationalAge: [cycle, "4 sem + 3 d"],
  gestationalWeightGain: [
    { adult: "yes", singleton: "yes", prePregnancyKg: "60", heightCm: "160" },
    "12 kg",
  ],
  conceptionInPregnancy: [{ dueDate: "2024-10-07" }, "15/01/2024"],
  dueDate: [cycle, "07/10/2024"],
  ovulation: [cycle, "14/01/2024"],
  conceptionWindow: [cycle, "09/01/2024"],
  menstrualCycle: [cycle, "29/01/2024"],
  egfr: [
    {
      age: "50",
      sex: "female",
      population: "stable",
      assay: "idms",
      creatinine: "0,7",
      creatinineUnit: "mgdl",
    },
    "105,3",
  ],
  bodyType: [{ waist: "80", hip: "100" }, "80 %"],
  bsa: [{ height: "180", weight: "80" }, "2 m²"],
  bac: [
    { sample: "whole", concentration: "0,004", concentrationUnit: "gdl" },
    "4 mg/dL",
  ],
  fatPercentage: [sample, "23 %"],
  leanMass: [sample, "77 kg"],
  activity: [sample, "200 kcal"],
  singleLift: [sample, "100 kg"],
  referenceWeight: [sample, "88 kg"],
  weightRange: [sample, "74 kg"],
  heartRate: [sample, "180 bpm"],
};
export async function reviewAdditional(page, origin, check) {
  for (const definition of calculatorPages.filter(
    (entry) => entry.family !== "nutrition",
  )) {
    const { id, slug, path, fields } = definition;
    const [values, expected] = scenarios[id];
    await page.goto(origin);
    await page
      .locator('a[href="' + path + '"]')
      .first()
      .click();
    for (const field of fields) {
      if (field.initial && !values[field.name]) continue;
      const element = page.locator('[name="' + field.name + '"]');
      if (field.options) await element.selectOption(values[field.name]);
      else await element.fill(values[field.name]);
    }
    await page.getByRole("button").press("Enter");
    const result = page.locator("output");
    const output = await result.innerText();
    assert.ok(output.includes(expected), slug + " " + output);
    assert.doesNotMatch(output, /undefined|NaN|Infinity/);
    assert.ok((await result.locator(".comparison").count()) >= 2, slug);
    await check(slug);
    if (id === "bac") {
      await page.locator("[name=concentration]").fill("0");
      await page.getByRole("button").press("Enter");
      assert.equal(await result.locator("strong").innerText(), "0 mg/dL");
    }
    if (id === "egfr") {
      await page.locator("[name=assay]").selectOption("unknown");
      await page.getByRole("button").press("Enter");
      assert.match(await result.innerText(), /Confirme com o laboratório/);
      assert.equal(await result.locator("strong").count(), 0);
    }
    await page.locator("input:not([type=radio])").first().fill("");
    assert.equal(await result.innerText(), "");
  }
}
