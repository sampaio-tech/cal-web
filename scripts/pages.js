import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
  copyFileSync,
} from "node:fs";
import { parse } from "parse5";
import { createHash } from "node:crypto";
const root = "pages/cal-web";
const base = "/cal-web/";
const host = "https://sampaio-tech.github.io";
const origin = host + "/cal-web";
assert.ok(!process.env.SITE_ORIGIN && !existsSync(root));
process.env.CAL_WEB_PAGES = "1";
const { build } = await import("../build.js");
const { webFoods } = await import("../market-data.js");
assert.equal(webFoods.length, 10);
assert.ok(!existsSync("pages-stage"));
build("pages-stage", [], [], true);
const input = "pages-stage/";
const read = (path) => readFileSync(input + path, "utf8");
function write(path, data) {
  mkdirSync(root + "/" + path.split("/").slice(0, -1).join("/"), {
    recursive: true,
  });
  writeFileSync(root + "/" + path, data);
}
const assets = [
  "style.css",
  "editorial.css",
  "guide.css",
  "foods.css",
  "inter.woff2",
  "inter-license.txt",
  "baseweb-icons-MIT.txt",
  "mark.svg",
  "plate.svg",
  "food-model.js",
  "food-search.js",
  "portion.js",
  "exercise-table.js",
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
];
mkdirSync(root, { recursive: true });
for (const file of assets) copyFileSync(input + file, root + "/" + file);
const revision = createHash("sha256");
for (const file of assets)
  revision.update(file).update(readFileSync(input + file));
const release = revision.digest("hex").slice(0, 16);
const versioned = (html) =>
  html.replace(
    /(href|src)="\/cal-web\/([\w.-]+\.(?:css|js|svg))"/g,
    (_, attr, file) => attr + '="/cal-web/' + file + "?v=" + release + '"',
  );
let count = 0;
const seen = [];
const index = JSON.parse(read("catalog/markets.json"));
for (const group of index.markets) {
  for (const desc of [group, ...group.search]) {
    assert.match(desc.path, /^\/catalog\/objects\/[0-9a-f]{64}\.json$/);
    const path = desc.path.slice(1);
    const body = read(path);
    assert.equal(createHash("sha256").update(body).digest("hex"), desc.version);
    assert.equal(desc.path, "/catalog/objects/" + desc.version + ".json");
    if (desc !== group)
      for (const food of JSON.parse(body).records) seen.push(food.path);
    write(path, body);
  }
}
assert.deepEqual(seen.sort(), webFoods.map((item) => item.path).sort());
write("catalog/markets.json", JSON.stringify(index));
const links = [];
function check(node) {
  const attrs = Object.fromEntries(
    (node.attrs ?? []).map((a) => [a.name, a.value]),
  );
  for (const key of ["href", "src"]) {
    const path = attrs[key];
    if (!path || path.startsWith("#")) continue;
    const u = new URL(path, origin + "/");
    if (u.origin === host) {
      assert.ok(u.pathname.startsWith(base), path);
      links.push(
        u.pathname.slice(base.length) +
          (u.pathname.endsWith("/") ? "index.html" : ""),
      );
    } else assert.ok(node.tagName === "a" && u.protocol === "https:", path);
  }
  for (const child of node.childNodes ?? []) check(child);
}
for (const path of readdirSync(input, { recursive: true }).filter((x) =>
  x.endsWith("index.html"),
)) {
  const html = versioned(
    read(path)
      .replaceAll("http://localhost:8080", origin)
      .replaceAll('href="/', 'href="' + base)
      .replaceAll('src="/', 'src="' + base)
      .replace(
        'name="robots" content="noindex"',
        'name="robots" content="noindex, nofollow"',
      ),
  );
  assert.ok(html.includes('name="robots" content="noindex, nofollow"'));
  assert.ok(
    html.includes(
      'rel="canonical" href="' + origin + "/" + path.slice(0, -10) + '"',
    ),
  );
  assert.doesNotMatch(
    html,
    /localhost|partner_only|unverified|sitemap\.xml|127\.0\.0\.1|file:\/\//,
  );
  assert.match(html, /editorial\.css\?v=[0-9a-f]{16}/);
  check(parse(html));
  write(path, html);
  count++;
}
assert.ok(count > 40 && count < 100);
for (const path of links) assert.ok(existsSync(root + "/" + path), path);
for (const food of webFoods)
  assert.ok(
    readFileSync(root + food.path + "index.html", "utf8").includes(
      food.attribution,
    ),
  );
write("robots.txt", "User-agent: *\nAllow: /\n");
write(
  "404.html",
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Página não encontrada | MacroSecret</title><link rel="icon" href="/cal-web/mark.svg"><link rel="stylesheet" href="/cal-web/style.css"><link rel="stylesheet" href="/cal-web/editorial.css"></head><body><main><img src="/cal-web/mark.svg" alt="MacroSecret" width="56"><h1>Página não encontrada</h1><a href="/cal-web/">Voltar ao início</a> · <a lang="en" href="/cal-web/en-us/">English home</a></main></body></html>`,
);
console.log(
  count,
  "routes plus 404,",
  seen.length,
  "individually checked records,",
  links.length,
  "internal references verified",
);
