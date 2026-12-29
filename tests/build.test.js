import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { groups } from "../locales/pt-BR.js";

test("directory contains the three agreed groups", () => {
  assert.deepEqual(
    groups.map(([, items]) => items.length),
    [11, 7, 9],
  );
});

test("only implemented public tools have indexable documents", () => {
  const read = (path) => readFileSync("dist" + path, "utf8");
  const manifest = JSON.parse(read("/catalog/manifest.json"));
  const payload = read(manifest.path);
  assert.equal(
    createHash("sha256").update(payload).digest("hex"),
    manifest.version,
  );
  const catalog = JSON.parse(payload);
  assert.equal(catalog.tools.length, 27);
  assert.equal(new Set(catalog.tools.map((tool) => tool.path)).size, 27);
  assert.equal(new Set(catalog.tools.map((tool) => tool.id)).size, 27);
  for (const tool of catalog.tools) {
    const html = read(tool.path + "index.html");
    assert.ok(read("/index.html").includes('href="' + tool.path + '"'));
    assert.doesNotMatch(html, /undefined|NaN/);
    assert.match(html, /https:\/\//);
  }
  for (const path of ["/", ...catalog.tools.map((tool) => tool.path)]) {
    const page = read(path + "index.html");
    const canonical = page.match(/rel="canonical" href="([^"]+)"/)[1];
    assert.ok(read("/sitemap-pt-BR.xml").includes("<loc>" + canonical + "</loc>"));
    assert.equal(new URL(canonical).pathname, path);
    assert.equal(
      JSON.parse(page.match(/json">(.+?)<\/script>/)[1]).url,
      canonical,
    );
    assert.doesNotMatch(page, /\{\{/);
  }
});
