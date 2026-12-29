import { readdirSync } from "node:fs";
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
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const files = readdirSync("pages/cal-web", { recursive: true }).filter(
      (f) => f.endsWith(".html"),
    );
    for (const width of [390, 1366, 320, 768]) {
      await page.setViewportSize({ width, height: 900 });
      let count = 0;
      for (const f of files) {
        await page.goto(base + f);
        if (f.endsWith("/faixa-de-peso/index.html")) {
          await page.locator("input[value=metric]").focus();
          await page.keyboard.press("ArrowRight");
          assert.ok(await page.locator("input[value=imperial]").isChecked());
          await page.keyboard.press("ArrowLeft");
          await page
            .locator(".panel")
            .screenshot({ path: output + "/Weight" + width + ".png" });
        }
        await page.evaluate(() => document.fonts.ready);
        const check = await page.evaluate(() => {
          const rect = (n) => n.getBoundingClientRect();
          const problems = [];
          for (const radio of document.querySelectorAll("input[type=radio]")) {
            const r = rect(radio),
              l = rect(radio.closest("label"));
            if (
              r.width !== 18 ||
              r.height !== 18 ||
              l.height < 48 ||
              Math.abs(r.y + r.height / 2 - l.y - l.height / 2) > 1
            )
              problems.push(["radio", r.width, r.height, l.height]);
          }
          const estimate = document.querySelector(".estimate");
          if (estimate) {
            const button = rect(document.querySelector(".parameters button")),
              box = rect(estimate);
            if (
              (innerWidth <= 760
                ? box.top - button.bottom
                : box.left - button.right) < 23
            )
              problems.push(["result gap", box.top - button.bottom]);
          }
          for (const n of document.querySelectorAll(
            "select,input:not([type=radio],[type=checkbox])",
          )) {
            if (rect(n).height && rect(n).height < 48)
              problems.push(["small control", n.name, rect(n).height]);
          }

          if (document.documentElement.scrollWidth > innerWidth)
            problems.push("overflow");
          for (const n of document.querySelectorAll("svg,img")) {
            const r = rect(n);
            if (!r.width) continue;
            const v = n.viewBox?.baseVal;
            const aspect = v
              ? v.width / v.height
              : n.naturalWidth / n.naturalHeight;
            if (!aspect || Math.abs(r.width - r.height * aspect) > 1)
              problems.push([
                n.outerHTML.slice(0, 65),
                r.width,
                r.height,
                aspect,
              ]);
          }
          for (const p of document.querySelectorAll(".recipe-copy p")) {
            const gap = rect(p).top - rect(p.previousElementSibling).bottom;
            if (gap < 11.9 || gap > 12.1) problems.push(["gap", gap]);
          }
          return problems;
        });
        assert.deepEqual(check, [], f + " " + width);
        count++;
        if (f === "en-us/recipes/index.html" || f === "receitas/index.html")
          await page.screenshot({
            path:
              output +
              "/list" +
              width +
              (f.startsWith("en") ? "en" : "pt") +
              ".png",
            fullPage: true,
          });
        if (f === "en-us/exercises/index.html") {
          const input = page.locator("#activity-filter input");
          await input.fill("17190");
          assert.ok(
            await input.evaluate((n) => {
              const icon = n.parentElement
                  .querySelector("svg")
                  .getBoundingClientRect(),
                box = n.getBoundingClientRect();
              return (
                Math.abs(icon.y + icon.height / 2 - box.y - box.height / 2) <
                  1 &&
                document.fonts.check("16px Inter") &&
                getComputedStyle(n).outlineStyle === "none" &&
                document
                  .querySelector("#activity-filter p")
                  .getBoundingClientRect().top -
                  box.bottom >=
                  12
              );
            }),
          );
          await input.scrollIntoViewIfNeeded();
          await page.evaluate(() =>
            document.querySelector("#effort").scrollIntoView(),
          );
          console.log(
            width,
            await input.evaluate((n) => [
              getComputedStyle(n).font,
              document.fonts.check("16px Inter"),
              getComputedStyle(n).outlineStyle,
              document
                .querySelector("#activity-filter p")
                .getBoundingClientRect().top - n.getBoundingClientRect().bottom,
            ]),
          );
          await page.screenshot({ path: output + "/filter" + width + ".png" });
        }
      }
      console.log(width, count);
    }
  } finally {
    await browser.close();
  }
} finally {
  server?.kill();
}
