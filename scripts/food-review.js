import assert from "node:assert/strict";
export async function reviewFoods(page, origin, check) {
  await page.goto(origin);
  await page.getByRole("link", { name: "Alimentos", exact: true }).click();
  const field = (name) => page.locator('[data-food="' + name + '"]');
  const links = field("results").locator("a");
  await links.first().waitFor();
  assert.equal(await links.count(), 20);
  await field("next").click();
  assert.match(await field("status").innerText(), /2 \/ 31/);
  await field("previous").click();
  await page.locator("summary").click();
  await page.getByLabel("País atual").selectOption("US");
  assert.match(await links.first().getAttribute("href"), /en-us\/foods\/fdc-/);
  await page.getByLabel("País atual").selectOption("");
  await page.locator("summary").click();
  for (const code of ["016346132626", "0016346132626", "00016346132626"]) {
    await field("query").fill(code);
    assert.equal(await links.count(), 1);
    assert.equal(
      await links.first().getAttribute("href"),
      "/en-us/foods/fdc-1879205/",
    );
  }
  await check("gtin");
  await field("query").fill("012345678905");
  assert.equal(await links.count(), 0);
  await check("unknown");
  await field("by-name").click();
  assert.ok(
    await field("query").evaluate((input) => input === document.activeElement),
  );
  await field("query").fill("082063199112");
  assert.equal(await links.count(), 1);
  assert.match(
    await links.first().getAttribute("href"),
    /en-us[/]foods[/]fdc-/,
  );
  await field("query").fill("feijao carioca");
  await page.locator('a[href="/alimentos/taco-561/"]').waitFor();
  await field("market").selectOption("US");
  assert.match(await field("status").innerText(), /Nenhum/);
  await field("reset").click();
  await field("category").selectOption({ label: "Cereais e derivados" });
  await field("query").fill("arroz tipo 1");
  await check("food-search");
  await page.locator('a[href="/alimentos/taco-3/"]').click();
  await page.waitForURL("**/alimentos/taco-3/", {
    waitUntil: "load",
    timeout: 10000,
  });
  await page.getByRole("button", { name: "50 g", exact: true }).click();
  assert.equal(await page.locator("#energy").innerText(), "64,129 kcal");
  await page.locator("#grams").fill("0");
  assert.equal(await page.locator("#energy").innerText(), "—");
  await page.locator("#grams").fill("100");
  await check("food-detail");
  await page
    .getByRole("link", { name: "Arroz e feijão com tomate e salsa" })
    .click();
  assert.match(page.url(), /receitas[/]arroz-feijao/);
  await page.goBack();
  await page
    .getByRole("link", { name: "Cereais e derivados", exact: true })
    .click();
  await page.getByRole("link", { name: "Próxima", exact: true }).click();
  assert.match(page.url(), /pagina\/2\/$/);
  await page.goto(origin + "/en-us/foods/");
  await field("query").fill("dirty rice");
  await page.locator('a[href="/en-us/foods/fdc-2709078/"]').click();
  assert.equal(await page.locator("#energy").innerText(), "112 kcal");
  await check("food-us");
  await page.route("**/catalog/markets.json", (route) => route.abort());
  await page.goto(origin + "/alimentos/");
  await field("retry").waitFor();
  assert.ok(await page.getByRole("link", { name: /Brasil 587/ }).isVisible());
  await page.unroute("**/catalog/markets.json");
  await field("retry").click();
  await links.first().waitFor();

  await page.route("**/catalog/objects/*.json", (route) =>
    route.fulfill({ body: "{}" }),
  );
  await page.reload();
  await field("retry").waitFor();
  assert.ok(await field("query").isDisabled());
  await page.unroute("**/catalog/objects/*.json");
  await field("retry").click();
  await links.first().waitFor();
}
