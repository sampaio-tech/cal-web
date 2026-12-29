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
const scenarios = {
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
    await page.locator("input").first().fill("");
    assert.equal(await result.innerText(), "");
  }
}
