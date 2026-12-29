import { pictogram } from "./pictograms.js";
import { icon, withSymbols } from "./icons.js";
import { home, headingArt } from "./home.js";
import { renderGuides } from "./guides.js";
import { webFoods } from "./market-data.js";
import { generateFoods, marketArtifacts } from "./food-pages.js";
import { exportShards } from "./shards.js";
import { navigation, translations } from "./locales/international.js";
import { direction } from "./public/locale.js";
import { calculatorPages, calculatorContent } from "./calculator-pages.js";
import {
  existsSync,
  readdirSync,
  cpSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { groups, categories } from "./locales/pt-BR.js";
import { approvedFoods } from "./publication.js";
import { pathToFileURL } from "node:url";

function escape(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function build(
  destination,
  records = [],
  reviews = [],
  previewCatalog = false,
) {
  if (
    !previewCatalog &&
    (existsSync(destination + "/alimentos") ||
      existsSync(destination + "/en-us/foods") ||
      (records.length &&
        existsSync(destination) &&
        readdirSync(destination).length))
  ) {
    throw new Error("Food builds require a clean destination");
  }
  const foods = approvedFoods(records, reviews);
  const origin = process.env.SITE_ORIGIN ?? "http://localhost:8080";
  const address = new URL(origin);
  if (
    address.origin !== origin ||
    (address.protocol !== "https:" && address.hostname !== "localhost")
  ) {
    throw new Error("Provide an HTTPS origin without a trailing slash");
  }
  const preview = address.hostname === "localhost";
  if (previewCatalog && (!preview || records.length || reviews.length))
    throw new Error("Food candidates are local preview only");
  const routes = ["/", "/calculadoras/imc/", "/calculadoras/ritmo/"];
  const write = (file, content) =>
    writeFileSync(destination + "/" + file, content);
  const candidateAssets = new Set([
    "foods.css",
    "exercise-table.js",
    "guide.css",
    "food-model.js",
    "food-search.js",
    "portion.js",
  ]);
  cpSync("public", destination, {
    recursive: true,
    filter: (source) =>
      previewCatalog || !candidateAssets.has(source.split("/").at(-1)),
  });
  const entries = [
    { id: "adult-bmi", group: 0, index: 0, path: routes[1] },
    { id: "running-pace", group: 0, index: 5, path: routes[2] },
    ...calculatorPages,
  ];
  const tools = entries.map(({ id, group, index, path }) => ({
    id,
    locale: "pt-BR",
    path,
    name: groups[group][1][index],
  }));
  const links = new Map(tools.map((tool) => [tool.name, tool.path]));
  const directory = groups
    .map(
      ([title, items]) =>
        "<section><h3>" +
        title +
        "</h3><ul>" +
        items
          .map(
            (name) =>
              "<li>" +
              (links.has(name)
                ? '<a href="' +
                  links.get(name) +
                  '">' +
                  pictogram(links.get(name)) +
                  name +
                  '<span aria-hidden="true">↗</span></a>'
                : name) +
              "</li>",
          )
          .join("") +
        "</ul></section>",
    )
    .join("");
  const rows = categories
    .map(
      ([label, range]) =>
        `<tr><th scope="row">${label}</th><td>${range}</td></tr>`,
    )
    .join("");
  const coverage = new Map();
  function render(
    route,
    template,
    title,
    description,
    type,
    food,
    markup,
    locale = "pt-BR",
    extraSchema = {},
  ) {
    if (!coverage.has(locale)) coverage.set(locale, []);
    coverage.get(locale).push(route);
    const { metadata, settings, copy } = navigation(
      route,
      locale,
      origin,
      previewCatalog,
    );

    const url = origin + route;
    let content =
      markup ??
      readFileSync("locales/" + template + ".html", "utf8")
        .replace("{{scale}}", readFileSync("locales/scale.svg", "utf8"))
        .replace("{{groups}}", directory)
        .replace("{{categories}}", rows)
        .replace(/{{(\w+)}}/g, (_, field) => escape(food[field]));
    const english = locale === "en-US";
    const mark = '<img src="/mark.svg" width="40" height="40" alt="">';
    if (previewCatalog && (route === "/" || route === "/en-us/")) {
      content =
        home(english) +
        content
          .slice(content.indexOf("<section id="))
          .replace("<section id=", '<section class="directory" id=');
    }
    if (/^\/(calculadoras|en-us\/calculators)\//.test(route))
      content = content
        .replace("<h1>", pictogram(route, "tool-art") + "<h1>")
        .replace(
          '<div class="estimate"><h3>',
          '<div class="estimate">' + pictogram(route, "result-art") + "<h3>",
        );
    if (route === "/en-us/")
      content = content.replace(
        `<li><a href="/en-us/calculators/bmi/">`,
        (link) => link + pictogram("bmi"),
      );
    const chapter = headingArt(route);
    if (chapter) content = content.replace("<h1>", chapter + "<h1>");
    const schema = {
      publisher: {
        "@type": "Organization",
        name: "MacroSecret",
        logo: origin + "/mark.svg",
      },
      "@context": "https://schema.org",
      "@type": type,
      name: title,
      description,
      url,
      inLanguage: locale,
      ...extraSchema,
    };
    mkdirSync(destination + route, { recursive: true });
    write(
      route.slice(1) + "index.html",
      `<!doctype html>
<html lang="${locale}" dir="${direction(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="form-action 'none'">
<title>${escape(title)} | MacroSecret</title>
<meta name="description" content="${escape(description)}">
${preview ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${url}">
${metadata}
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<meta property="og:image" content="${origin}/mark.svg">
<meta property="og:title" content="${escape(title)} | MacroSecret">
<link rel="stylesheet" href="/style.css">
${previewCatalog ? '<link rel="stylesheet" href="/foods.css"><link rel="stylesheet" href="/guide.css">' : ""}
<link rel="stylesheet" href="/editorial.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
</head>
<body class="${previewCatalog && (route === "/" || route === "/en-us/") ? "landing" : ""}">
<div class="shell"><header><a href="${copy.root}">${mark}MacroSecret</a><nav>${previewCatalog ? (locale === "pt-BR" ? '<a href="/alimentos/">Alimentos</a><a href="/receitas/">Receitas</a><a href="/exercicios/">Exercícios</a> ' : '<a href="/en-us/foods/">Foods</a><a href="/en-us/recipes/">Recipes</a><a href="/en-us/exercises/">Exercises</a> ') : ""}<a href="${copy.directory}">${copy.tools}</a></nav></header>
${settings}</div>
<main>${withSymbols(content)}</main>
<footer><strong>${mark}MacroSecret</strong> <a href="${copy.root}">${copy.home}${icon("arrow-up")}</a></footer>
</body></html>`,
    );
  }
  render(
    routes[0],
    "home",
    previewCatalog
      ? "Alimentos, receitas e calculadoras de saúde"
      : "Calculadoras de saúde e nutrição",
    "Calcule o IMC e explore as ferramentas de saúde, alimentação e treino.",
    "CollectionPage",
  );
  render(
    routes[1],
    "calculator",
    "Calculadora de IMC para adultos",
    "Calcule seu índice de massa corporal e entenda as faixas do CDC a partir de 20 anos.",
    "WebPage",
  );
  render(
    routes[2],
    "pace",
    "Calculadora de ritmo de corrida",
    "Calcule ritmo, distância, tempo e velocidade média em quilômetros ou milhas.",
    "WebPage",
  );
  for (const page of calculatorPages) {
    routes.push(page.path);
    render(
      page.path,
      null,
      page.title,
      page.description,
      "WebPage",
      null,
      calculatorContent(page),
    );
  }
  for (const item of translations)
    render(
      item.path,
      item.template,
      item.title,
      item.description,
      item.type,
      null,
      null,
      "en-US",
    );
  if (previewCatalog) {
    mkdirSync(destination + "/catalog/objects", { recursive: true });
    generateFoods(render);
    renderGuides(render, webFoods);
    for (const [name, payload] of marketArtifacts()) write(name, payload);
  }
  for (const food of foods) {
    routes.push(food.path);
    render(
      food.path,
      food.locale === "en-US" ? "food-en-US" : "food",
      food.name,
      food.attribution,
      "WebPage",
      food,
      null,
      food.locale,
    );
  }
  write(
    "search.json",
    JSON.stringify({
      schemaVersion: 1,
      foods: foods.map(({ name, path, attribution, market, locale }) => ({
        market,
        locale,
        name,
        path,
        attribution,
      })),
    }),
  );
  write(
    "robots.txt",
    "User-agent: *\n" +
      (preview
        ? "Disallow: /"
        : "Allow: /\nSitemap: " + origin + "/sitemap.xml") +
      "\n",
  );
  const maps = [];
  for (const [locale, paths] of coverage) {
    const filename = "sitemap-" + locale + ".xml";
    maps.push(filename);
    write(
      filename,
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        paths
          .sort()
          .map((path) => "<url><loc>" + origin + path + "</loc></url>")
          .join("") +
        "</urlset>",
    );
  }
  write(
    "sitemap.xml",
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      maps
        .sort()
        .map(
          (name) => "<sitemap><loc>" + origin + "/" + name + "</loc></sitemap>",
        )
        .join("") +
      "</sitemapindex>",
  );
  mkdirSync(destination + "/catalog/objects", { recursive: true });
  const shards = exportShards(foods, write);
  const catalog = JSON.stringify({
    ...(previewCatalog ? { markets: "/catalog/markets.json" } : {}),
    shards,
    schemaVersion: 1,
    foods,
    tools,
    translations: translations
      .filter((item) => item.id !== "home")
      .map(({ id, path, title }) => ({
        id,
        path,
        locale: "en-US",
        name: title,
      })),
  });
  const version = createHash("sha256").update(catalog).digest("hex");
  write("catalog/objects/" + version + ".json", catalog);
  write(
    "catalog/manifest.json",
    JSON.stringify({
      schemaVersion: 1,
      version,
      path: "/catalog/objects/" + version + ".json",
    }),
  );
  write(
    "_headers",
    `/catalog/objects/*
  Cache-Control: public, max-age=31536000, immutable
/catalog/markets.json
  Cache-Control: public, max-age=0, must-revalidate
/catalog/manifest.json
  Cache-Control: public, max-age=0, must-revalidate
`,
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  build(
    "dist",
    [],
    [],
    !process.env.SITE_ORIGIN ||
      new URL(process.env.SITE_ORIGIN).hostname === "localhost",
  );
}
