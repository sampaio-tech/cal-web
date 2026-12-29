import assert from "node:assert/strict";
export async function reviewLanguages(page, origin, check) {
  await page.goto(origin);
  await page.locator("summary").click();
  await page.getByLabel("País atual").selectOption("US");
  await page.getByLabel("País de origem").selectOption("BR");
  await page.getByLabel("Mercado preferido").selectOption("IL");
  assert.match(
    await page.locator("#markets [role=status]").innerText(),
    /Israel → Estados Unidos → Brasil/,
  );
  for (const tag of ["ar-SA", "he-IL"]) {
    assert.equal(
      await page
        .locator('bdi[lang="' + tag + '"]')
        .evaluate((element) => getComputedStyle(element).direction),
      "rtl",
    );
  }
  await check("markets");
  await page.getByRole("link", { name: "English", exact: true }).click();
  await page.getByText("Calculate my BMI").click();
  await page.locator("summary").click();
  assert.equal(await page.getByLabel("Current country").inputValue(), "US");
  assert.match(
    await page.locator("#markets [role=status]").innerText(),
    /Israel → United States → Brazil/,
  );
  await page.locator("summary").click();
  await page.getByLabel("Age in completed years").fill("30");
  await page.getByLabel("Weight").fill("70.5");
  await page.getByLabel("Height").fill("175");
  await page.getByRole("button").click();
  assert.match(
    await page.locator("output").innerText(),
    /BMI 23.02.*Healthy weight/,
  );
  await check("english");
  await page.getByLabel("Age in completed years").fill("19");
  await page.getByRole("button").click();
  assert.match(await page.locator("output").innerText(), /below age 20/);
  await page.locator("summary").click();
  for (const field of [
    "Current country",
    "Country of origin",
    "Preferred market",
  ])
    await page.getByLabel(field).selectOption("");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("macrosecret.market.v1")),
    null,
  );
  await page.getByRole("link", { name: "Português", exact: true }).click();
  assert.equal(page.url(), origin + "/calculadoras/imc/");
}
