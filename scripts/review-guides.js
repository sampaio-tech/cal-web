import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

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
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    mkdirSync("node_modules/.review", { recursive: true });
    for (const width of [320, 390, 768, 1366]) {
      for (const en of [false, true]) {
        const page = await browser.newPage({
          viewport: { width, height: 844 },
          reducedMotion: "reduce",
        });
        page.setDefaultTimeout(3200);
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        const inspect = async (name) => {
          assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            width,
            name,
          );
          if (width === 320 || width === 1366)
            await page.screenshot({
              path:
                "node_modules/.review/" +
                name +
                (en ? "-en" : "-pt") +
                width +
                ".png",
              fullPage: true,
            });
        };
        const open = async (path) => {
          await page.goto(origin + (en ? "/en-us/" : "/"));
          await page
            .locator('a[href="' + path + '"]')
            .first()
            .click();
        };
        await open(en ? "/en-us/recipes/" : "/receitas/");
        await inspect("recipes");
        await page.locator(".recipe-list a").first().click();
        await inspect("dish");
        assert.equal(
          await page.locator(".portion h2").innerText(),
          en ? "242.95 kcal" : "242,95 kcal",
        );
        assert.equal(await page.locator(".ingredient-list a").count(), 5);
        await page.locator(".ingredient-list a").first().click();
        assert.ok(page.url().endsWith("/alimentos/taco-3/"));
        await open(en ? "/en-us/exercises/" : "/exercicios/");
        const row = page.locator('.efforts tr[data-met="3.8"] td').last();
        assert.equal(await row.innerText(), "133");
        await inspect("effort");
        const filter = page.locator("#activity-filter input");
        await filter.fill(en ? "walk" : "caminhada");
        assert.equal(
          await page.locator(".efforts tbody tr:visible").count(),
          3,
        );
        await filter.fill("17190");
        assert.equal(
          await page.locator(".efforts tbody tr:visible").count(),
          1,
        );
        await filter.fill("99999");
        assert.equal(
          await page.locator(".efforts tbody tr:visible").count(),
          0,
        );
        await filter.fill("");
        assert.equal(
          await page.locator(".efforts tbody tr:visible").count(),
          15,
        );
        const mass = page.locator("[name=mass]");
        const minutes = page.locator("[name=minutes]");
        await mass.fill(en ? "70.5" : "70,5");
        assert.equal(await row.innerText(), "—");
        await minutes.press("Enter");
        assert.equal(await row.innerText(), en ? "133.95" : "133,95");
        await page.selectOption("[name=unit]", "lb");
        assert.equal(await mass.inputValue(), "");
        await mass.fill("100");
        await mass.press("Enter");
        assert.equal(await row.innerText(), en ? "86.18" : "86,18");
        await minutes.fill("0");
        await minutes.press("Enter");
        assert.equal(await row.innerText(), "—");
        assert.ok(
          (await page.locator("#effort-status").innerText()).length > 0,
        );
        await page
          .locator('.efforts tr[data-met="3.8"] .activity-name')
          .first()
          .click();
        assert.ok(
          page
            .url()
            .endsWith(
              en
                ? "/en-us/exercises/moderate-walk/"
                : "/exercicios/caminhada-moderada/",
            ),
        );
        assert.equal(await row.innerText(), "133");
        await mass.fill("100");
        await minutes.press("Enter");
        assert.equal(await row.innerText(), "190");
        await inspect("detail");
        assert.deepEqual(errors, []);
        await page.close();
      }
      console.log("Guides passed", width);
    }
    const plain = await browser.newPage({ javaScriptEnabled: false });
    for (const path of ["/exercicios/", "/en-us/exercises/"]) {
      await plain.goto(origin + path);
      assert.equal(await plain.locator(".efforts tbody tr").count(), 15);
      assert.ok(await plain.locator("form").isHidden());
    }
    await plain.close();
  } finally {
    await browser.close();
  }
} finally {
  server.kill();
}
