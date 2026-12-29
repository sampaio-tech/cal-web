import { reviewFoods } from "./food-review.js";
import { reviewLanguages } from "./languages.js";
import { reviewAdditional } from "./additional.js";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";

const server = spawn("python3", [
  "-u",
  "-m",
  "http.server",
  "0",
  "--bind",
  "127.0.0.1",
  "--directory",
  "dist",
]);
server.stderr.resume();
try {
  const [message] = await once(server.stdout, "data");
  const origin =
    "http://127.0.0.1:" + message.toString().match(/port (\d+)/)[1];
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    mkdirSync("node_modules/.review", { recursive: true });
    for (const width of [320, 390, 768, 1366]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(3000);
      const check = async (name) => {
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        await page.screenshot({
          path: "node_modules/.review/" + name + width + ".png",
          fullPage: !["unknown", "gtin", "food-search", "food-detail"].includes(
            name,
          ),
        });
      };
      if (process.argv.includes("--foods")) {
        await reviewFoods(page, origin, check);
        await page.close();
        console.log("Foods passed", width);
        continue;
      }
      if (process.argv.includes("--languages")) {
        await reviewLanguages(page, origin, check);
        await page.close();
        console.log("Languages passed", width);
        continue;
      }
      await page.goto(origin);
      assert.equal(await page.locator("li").count(), 27);
      await check("home");
      await page.getByText("Calcular meu IMC").click();
      await page.getByLabel("Idade em anos completos").fill("30");
      await page.getByLabel("Peso").fill("70,5");
      await page.getByLabel("Altura").fill("175");
      await page.getByRole("button").click();
      const result = page.locator("output");
      assert.match(await result.innerText(), /23,02.*Peso saudável/);
      assert.match(await result.innerText(), /IMC Prime 0,92.*ponderal 13,15/);
      assert.equal(await result.locator(".category-scale .current").count(), 1);
      await check("result");
      await page.getByLabel("Idade em anos completos").fill("19");
      assert.equal(await result.innerText(), "");
      await page.getByRole("button").click();
      assert.match(await result.innerText(), /Antes dos 20/);
      await page.locator("[name=units][value=imperial]").check();
      assert.equal(await page.getByLabel("Peso").inputValue(), "");
      await page.getByLabel("Idade em anos completos").fill("20");
      await page.getByLabel("Peso").fill("150");
      await page.getByLabel("Altura").fill("70");
      await page.getByLabel("Altura").press("Enter");
      assert.match(await result.innerText(), /21,52/);
      await page.goto(origin);
      await page.getByRole("link", { name: /Ritmo de corrida/ }).click();
      await page.locator('[name="distance"]').fill("5");
      await page.locator('[name="duration"]').fill("00:25:00");
      await page.getByRole("button").click();
      assert.match(await result.innerText(), /05:00 min\/km/);
      assert.ok(await page.locator("[name=pace]").isHidden());
      assert.match(await result.innerText(), /00:12:30/);
      await check("pace");
      await page.getByLabel("Quero calcular").selectOption("distance");
      await page.locator('[name="pace"]').fill("05:00");
      await page.getByRole("button").click();
      assert.match(await result.innerText(), /5 km/);
      await page.getByLabel("Quero calcular").selectOption("duration");
      await page.getByRole("button").click();
      assert.match(await result.innerText(), /00:25:00/);
      const values = {
        population: "adult",
        age: "30",
        sex: "female",
        weight: "60",
        height: "160",
        activity: "active",
        level: "1,85",
        energy: "1800",
        protein: "20",
        carbohydrate: "50",
        fat: "30",
      };
      for (const [title, slug, expected] of [
        ["Metabolismo basal", "basal", "1.333,16"],
        ["Gasto energético diário total", "total", "2.466,35"],
        ["Calorias diárias", "energy", "2.286,75"],
        ["Macronutrientes", "macro", "1.800"],
        ["Gorduras", "fat", "60 g"],
        ["Proteínas", "protein", "90 g"],
        ["Carboidratos", "carbohydrate", "225 g"],
      ]) {
        await page.goto(origin);
        await page.getByRole("link", { name: title, exact: true }).click();
        for (const input of await page
          .locator("form input,form select")
          .all()) {
          const name = await input.getAttribute("name");
          if (name === "units") continue;
          if (await input.evaluate((element) => element.tagName === "SELECT"))
            await input.selectOption(values[name]);
          else await input.fill(values[name]);
        }
        await page.getByRole("button").press("Enter");
        assert.ok(
          (await result.innerText()).includes(expected),
          await result.innerText(),
        );
        await check(slug);
        if (slug === "macro") {
          await page.locator("[name=protein]").fill("19");
          await page.getByRole("button").click();
          assert.match(await result.innerText(), /100%/);
        }
        await page.locator("[name=population]").selectOption("other");
        await page.getByRole("button").click();
        assert.match(await result.innerText(), /gestação/);
      }
      await reviewAdditional(page, origin, check);
      await reviewFoods(page, origin, check);
      await reviewLanguages(page, origin, check);
      await page.close();
      console.log("Passed", width);
    }
    const staticPage = await browser.newPage({ javaScriptEnabled: false });
    await staticPage.goto(origin + "/calculadoras/imc/");
    assert.equal(await staticPage.locator("tbody tr").count(), 6);
    assert.ok(await staticPage.locator("button").isDisabled());
    await staticPage.goto(origin + "/en-us/calculators/bmi/");
    assert.equal(await staticPage.locator("tbody tr").count(), 6);
    assert.ok(await staticPage.locator("button").isDisabled());
    await staticPage.goto(origin + "/alimentos/taco-3/");
    assert.equal(
      await staticPage.locator("#energy").innerText(),
      "128,258 kcal",
    );
    await staticPage.goto(origin + "/alimentos/brasil/");
    assert.equal(await staticPage.locator(".listing a").count(), 20);
    console.log("Static English and Portuguese tables and food pages passed");
  } finally {
    await browser.close();
  }
} finally {
  server.kill();
}
