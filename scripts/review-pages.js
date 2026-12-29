import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const [dest, mode = "local"] = process.argv.slice(2);
const before = mode === "before",
  live = mode === "live";
const output = dest + "/" + mode;
mkdirSync(output, { recursive: true });
const server = live
  ? null
  : spawn("python3", [
      "-u",
      "-m",
      "http.server",
      "0",
      "--bind",
      "127.0.0.1",
      "--directory",
      before ? dest + "/../gtin/current/dist" : "pages",
    ]);
server?.stderr.resume();
try {
  const base = live
    ? "https://sampaio-tech.github.io/cal-web/"
    : "http://127.0.0.1:" +
      (await once(server.stdout, "data"))[0].toString().match(/port (\d+)/)[1] +
      (before ? "/" : "/cal-web/");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 1366, 320]) {
      const height = width === 1366 ? 900 : 844;
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
        ...(!before && width !== 320 && !live
          ? { recordVideo: { dir: output, size: { width, height } } }
          : {}),
      });
      page.setDefaultTimeout(live ? 15000 : 5000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      async function capture(name) {
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(done)),
            ),
        );
        await page.waitForFunction(
          () =>
            !CSS.supports("selector(:active-view-transition)") ||
            !document.documentElement.matches(":active-view-transition"),
        );
        await page.waitForTimeout(120);
        await page.evaluate(() =>
          Promise.all(
            document
              .getAnimations()
              .filter((animation) => animation.timeline === document.timeline)
              .map((animation) => animation.finished.catch(() => {})),
          ),
        );
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
          name,
        );
        if (!before) {
          const overflow = await page
            .locator("a,button,input,select,h1,h2,p")
            .evaluateAll((nodes) =>
              nodes
                .filter((n) => {
                  const r = n.getBoundingClientRect();
                  return (
                    r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)
                  );
                })
                .map((n) => n.textContent.slice(0, 40)),
            );
          assert.deepEqual(overflow, [], name);
          assert.equal(
            await page.locator("meta[name=robots]").getAttribute("content"),
            "noindex, nofollow",
          );
          assert.ok(
            await page
              .locator("header img")
              .evaluate((i) => i.complete && i.naturalWidth > 0),
          );
          assert.ok(
            await page.evaluate(() => document.fonts.check("600 16px Inter")),
          );
          assert.ok(
            await page.evaluate(() =>
              [...document.images].every((i) => i.naturalWidth > 0),
            ),
          );
        }
        await page.screenshot({ path: output + "/" + name + width + ".png" });
      }
      await page.goto(base);
      await capture("home");
      if (before) {
        for (const [path, name] of [
          ["alimentos/", "foods"],
          ["calculadoras/imc/", "bmi"],
          ["receitas/arroz-feijao-vinagrete/", "dish"],
          ["exercicios/", "effort"],
        ]) {
          await page.goto(base + path);
          await capture(name);
        }
        await page.close();
        continue;
      }
      await page.keyboard.press("Tab");
      assert.ok(
        await page.evaluate(() =>
          document.activeElement.matches("header a:focus-visible"),
        ),
      );
      for (let i = 0; i < 9; i++) {
        await page.mouse.wheel(0, 76);
        await page.waitForTimeout(62);
      }
      await capture("scroll");
      await page.locator(".shortcuts a").first().click();
      const field = page.locator("[data-food=query]");
      await page.locator("[data-food=results] a").first().waitFor();
      await capture("foods");
      await field.pressSequentially("arroz", { delay: 100 });
      await page.waitForTimeout(260);
      await page.locator("[data-food=results] a").first().click();
      await page.getByRole("button", { name: "50 g", exact: true }).click();
      assert.equal(await page.locator("#energy").innerText(), "64,129 kcal");
      await capture("rice");
      await page
        .getByRole("link", { name: "Arroz e feijão com tomate e salsa" })
        .click();
      await capture("dish");
      await page.locator("header nav a").nth(2).click();
      await capture("effort");
      await page.locator("#activity-filter input").fill("17190");
      assert.equal(await page.locator(".efforts tbody tr:visible").count(), 1);
      await page.locator("header>a").click();
      await page.locator(".secondary-link").click();
      await capture("bmi");
      await page.locator("summary").click();
      assert.equal(
        await page
          .locator('bdi[lang="ar-SA"]')
          .evaluate((e) => getComputedStyle(e).direction),
        "rtl",
      );
      await page.getByRole("link", { name: "English", exact: true }).click();
      await capture("english");
      await page.locator("header nav a").first().click();
      await field.fill("0016346132626");
      await page.locator("[data-food=results] a").first().click();
      assert.match(page.url(), /fdc-1879205/);
      await capture("chocolate");
      assert.deepEqual(errors, []);
      await page.close();
      console.log(mode, width, "passed");
    }
    if (live) {
      const response = await browser
        .newPage()
        .then((p) => p.goto(base + "not-a-real-page/"));
      assert.equal(response.status(), 404);
      assert.match(await response.text(), /noindex, nofollow/);
    }
  } finally {
    await browser.close();
  }
} finally {
  server?.kill();
}
