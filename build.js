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

export function build(destination, records = [], reviews = []) {
  if (
    existsSync(destination + "/alimentos") ||
    (records.length &&
      existsSync(destination) &&
      readdirSync(destination).length)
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
  const routes = ["/", "/calculadoras/imc/", "/calculadoras/ritmo/"];
  const write = (file, content) =>
    writeFileSync(destination + "/" + file, content);
  cpSync("public", destination, { recursive: true });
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
  function render(route, template, title, description, type, food, markup) {
    const url = origin + route;
    const content =
      markup ??
      readFileSync("locales/" + template + ".html", "utf8")
        .replace("{{groups}}", directory)
        .replace("{{categories}}", rows)
        .replace(/{{(\w+)}}/g, (_, field) => escape(food[field]));
    const schema = {
      "@context": "https://schema.org",
      "@type": type,
      name: title,
      description,
      url,
      inLanguage: "pt-BR",
    };
    mkdirSync(destination + route, { recursive: true });
    write(
      route.slice(1) + "index.html",
      `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="form-action 'none'">
<title>${escape(title)} | MacroSecret</title>
<meta name="description" content="${escape(description)}">
${preview ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${url}">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
</head>
<body>
<header><a href="/">MacroSecret</a><a href="/#ferramentas">Calculadoras</a></header>
<main>${content}</main>
<footer>MacroSecret <a href="/">Início ↑</a></footer>
</body></html>`,
    );
  }
  render(
    routes[0],
    "home",
    "Calculadoras de saúde e nutrição",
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
  for (const food of foods) {
    routes.push(food.path);
    render(food.path, "food", food.name, food.attribution, "WebPage", food);
  }
  write(
    "search.json",
    JSON.stringify({
      schemaVersion: 1,
      foods: foods.map(({ name, path, attribution }) => ({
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
  write(
    "sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes
        .map((route) => "<url><loc>" + origin + route + "</loc></url>")
        .join("") +
      "</urlset>",
  );
  const catalog = JSON.stringify({
    schemaVersion: 1,
    foods,
    tools,
  });
  const version = createHash("sha256").update(catalog).digest("hex");
  mkdirSync(destination + "/catalog/objects", { recursive: true });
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
/catalog/manifest.json
  Cache-Control: public, max-age=0, must-revalidate
`,
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  build("dist");
}
