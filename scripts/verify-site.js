import { guidePairs } from "../guides.js";
import { generateFoods, marketArtifacts } from "../food-pages.js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "parse5";
import { translations } from "../locales/international.js";
import { direction } from "../public/locale.js";

const production = process.argv.includes("--production");
const origin = production ? "https://macrosecret.com" : "http://localhost:8080";
const read = (file) => readFileSync(join("dist", file), "utf8");
const json = (file) => JSON.parse(read(file));
const files = new Set();
for (const item of readdirSync("dist", {
  withFileTypes: true,
  recursive: true,
})) {
  const file = relative("dist", join(item.parentPath, item.name));
  assert.ok(
    !item.isSymbolicLink() &&
      !file.split("/").some((part) => part.startsWith(".")),
    file,
  );
  if (item.isFile()) files.add(file);
}
const manifest = json("catalog/manifest.json");
assert.match(manifest.version, /^[a-f0-9]{64}$/);
assert.equal(manifest.path, "/catalog/objects/" + manifest.version + ".json");
const payload = read(manifest.path);
assert.equal(
  createHash("sha256").update(payload).digest("hex"),
  manifest.version,
);
const catalog = JSON.parse(payload);
assert.deepEqual(catalog.foods, []);
assert.deepEqual(catalog.shards, []);
assert.deepEqual(json("search.json").foods, []);
assert.equal(catalog.tools.length, 27);
const expected = new Map([
  ["/", "pt-BR"],
  ...catalog.tools.map((tool) => [tool.path, "pt-BR"]),
  ...translations.map((item) => [item.path, "en-US"]),
]);
assert.equal(expected.size, 30);
const foodFiles = production ? new Map() : marketArtifacts();
if (production) assert.equal(catalog.markets, undefined);
if (!production) {
  for (const item of guidePairs) {
    expected.set(item.source, "pt-BR");
    expected.set(item.path, "en-US");
  }
  assert.equal(catalog.markets, "/catalog/markets.json");
  for (const [file, body] of foodFiles) assert.equal(read(file), body, file);
  for (const [route, locale] of generateFoods()) expected.set(route, locale);
}

const languages = [...new Set(expected.values())];
const locations = (file) =>
  Array.from(
    read(file).matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => match[1],
  ).sort();
assert.deepEqual(
  locations("sitemap.xml"),
  languages.map((locale) => origin + "/sitemap-" + locale + ".xml").sort(),
);
for (const language of languages) {
  assert.deepEqual(
    locations("sitemap-" + language + ".xml"),
    Array.from(expected)
      .filter(([, locale]) => locale === language)
      .map(([path]) => origin + path)
      .sort(),
  );
}
assert.equal(
  read("robots.txt"),
  production
    ? "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
);
const assets = new Set([
  "style.css",
  "editorial.css",
  "mark.svg",
  "plate.svg",
  "inter.woff2",
  "inter-license.txt",
  "baseweb-icons-MIT.txt",
  ...(production
    ? []
    : [
        "guide.css",
        "exercise-table.js",
        "foods.css",
        "food-model.js",
        "food-search.js",
        "portion.js",
      ]),
  "body-mass.js",
  "calculator.js",
  "calendar.js",
  "clinical.js",
  "fitness.js",
  "health.js",
  "interaction.js",
  "locale.js",
  "market.js",
  "nutrition.js",
  "pace.js",
  "running.js",
]);
const htmlFile = (path) => path.slice(1) + "index.html";
const allowed = new Set([
  ...assets,
  ...foodFiles.keys(),
  ...Array.from(expected.keys(), htmlFile),
  "_headers",
  "robots.txt",
  "search.json",
  "catalog/manifest.json",
  manifest.path.slice(1),
  "sitemap.xml",
  ...languages.map((tag) => "sitemap-" + tag + ".xml"),
]);
assert.deepEqual(
  files,
  allowed,
  "Unexpected or missing files. Verify in a fresh checkout.",
);
for (const asset of assets) {
  const text = read(asset);
  assert.ok(text.trim(), asset);
  for (const [, source] of text.matchAll(/from\s+["']([^"']+)["']/g)) {
    assert.ok(source.startsWith("./") && assets.has(source.slice(2)), source);
  }
}

function collect(node, items) {
  if (node.tagName)
    items.push({
      tag: node.tagName,
      ...Object.fromEntries(
        node.attrs.map((attribute) => [attribute.name, attribute.value]),
      ),
      text: node.childNodes?.[0]?.value,
    });
  for (const child of node.childNodes ?? []) collect(child, items);
}
for (const [route, language] of expected) {
  const page = read(htmlFile(route));
  const errors = [];
  const document = parse(page, {
    onParseError: (error) => errors.push(error.code),
  });
  assert.deepEqual(errors, [], route);
  assert.doesNotMatch(page, /\{\{|\bundefined\b|\bNaN\b/);
  const items = [];
  collect(document, items);
  function single(tag, attributes = {}) {
    const matches = items.filter(
      (item) =>
        item.tag === tag &&
        Object.entries(attributes).every(([key, value]) => item[key] === value),
    );
    assert.equal(
      matches.length,
      1,
      route + " " + tag + " " + JSON.stringify(attributes),
    );
    return matches[0];
  }
  single("html", { lang: language, dir: direction(language) });
  single("h1");
  assert.ok(single("title").text?.trim());
  assert.ok(single("meta", { name: "description" }).content?.trim());
  assert.equal(single("link", { rel: "canonical" }).href, origin + route);
  assert.equal(
    items.filter((item) => item.name === "robots" && item.content === "noindex")
      .length,
    production ? 0 : 1,
  );
  const schema = JSON.parse(
    single("script", { type: "application/ld+json" }).text,
  );
  assert.equal(schema.inLanguage, language);
  assert.equal(schema.url, origin + route);
  const pair = [
    ...translations,
    ...guidePairs,
    { source: "/alimentos/", path: "/en-us/foods/" },
  ].find((item) => item.source === route || item.path === route);
  const alternates = items.filter((item) => item.rel === "alternate");
  assert.equal(alternates.length, pair ? 3 : 0);
  if (pair)
    for (const [tag, path] of [
      ["pt-BR", pair.source],
      ["en-US", pair.path],
      ["x-default", pair.source],
    ]) {
      single("link", { rel: "alternate", hreflang: tag, href: origin + path });
    }
  for (const item of items) {
    const link = item.href ?? item.src;
    if (link === undefined) continue;
    const url = new URL(link, origin + route);
    if (url.origin !== origin) {
      assert.ok(item.tag === "a" && url.protocol === "https:", link);
      continue;
    }
    if (assets.has(url.pathname.slice(1))) continue;
    assert.ok(expected.has(url.pathname), route + " references " + link);
    if (url.hash)
      assert.ok(
        read(htmlFile(url.pathname)).includes('id="' + url.hash.slice(1) + '"'),
        link,
      );
  }
}
const configuration = JSON.parse(readFileSync("wrangler.json", "utf8"));
assert.deepEqual(Object.keys(configuration).sort(), [
  "$schema",
  "assets",
  "compatibility_date",
  "name",
  "preview_urls",
  "workers_dev",
]);
assert.equal(configuration.workers_dev, false);
assert.equal(configuration.preview_urls, false);
assert.equal(configuration.name, "macrosecret-web");
assert.deepEqual(configuration.assets, {
  directory: "./dist",
  html_handling: "force-trailing-slash",
  not_found_handling: "none",
});
console.log(
  "Verified",
  expected.size,
  "pages and",
  assets.size,
  "assets for",
  origin,
);
