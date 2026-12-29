import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { groups, categories } from "./locales/pt-BR.js";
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
const write = (file, content) => writeFileSync("dist/" + file, content);
cpSync("public", "dist", { recursive: true });
const directory = groups
  .map(
    ([title, items], group) =>
      `<section><h3>${title}</h3><ul>${items
        .map(
          (name, index) =>
            "<li>" +
            (group || ![0, 5].includes(index)
              ? name
              : '<a href="' +
                routes[index === 0 ? 1 : 2] +
                '">' +
                name +
                "<span>↗</span></a>") +
            "</li>",
        )
        .join("")}</ul></section>`,
  )
  .join("");
const rows = categories
  .map(
    ([label, range]) =>
      `<tr><th scope="row">${label}</th><td>${range}</td></tr>`,
  )
  .join("");
function render(route, template, title, description, type) {
  const url = origin + route;
  const content = readFileSync("locales/" + template + ".html", "utf8")
    .replace("{{groups}}", directory)
    .replace("{{categories}}", rows);
  const schema = {
    "@context": "https://schema.org",
    "@type": type,
    name: title,
    description,
    url,
    inLanguage: "pt-BR",
  };
  mkdirSync("dist" + route, { recursive: true });
  write(
    route.slice(1) + "index.html",
    `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="form-action 'none'">
<title>${title} | MacroSecret</title>
<meta name="description" content="${description}">
${preview ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${url}">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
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
  tools: [
    {
      id: "running-pace",
      locale: "pt-BR",
      path: routes[2],
      name: groups[0][1][5],
    },
    {
      id: "adult-bmi",
      locale: "pt-BR",
      path: routes[1],
      name: groups[0][1][0],
    },
  ],
});
const version = createHash("sha256").update(catalog).digest("hex");
mkdirSync("dist/catalog/objects", { recursive: true });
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
