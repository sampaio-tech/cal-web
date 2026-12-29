import { icon } from "./icons.js";
import { createHash } from "node:crypto";
import {
  pageSize,
  amount,
  normalize,
  nutrientKeys,
} from "./public/food-model.js";
import { dishes } from "./guide-data.js";
import { webFoods } from "./market-data.js";

const copy = {
  BR: {
    locale: "pt-BR",
    root: "/alimentos/",
    country: "Brasil",
    region: "brasil",
    category: "categoria",
    page: "pagina",
    title: "Alimentos",
    description:
      "Consulte os valores por 100 g da parte comestível. Os nomes e as categorias seguem as fontes originais.",
    search: "Alimento ou código de barras",
    market: "País",
    filter: "Categoria",
    all: "Todos",
    any: "Todas",
    clear: "Limpar",
    previous: "Anterior",
    next: "Próxima",
    count: "resultados",
    single: "resultado",
    unknown: "Código não encontrado com estes filtros.",
    invalidCode: "Confira os dígitos do código de barras.",
    byName: "Buscar pelo nome",
    empty: "Nenhum alimento encontrado. Tente outro nome ou remova os filtros.",
    error:
      "Não foi possível carregar a busca. Navegue pelas categorias abaixo.",
    retry: "Tentar de novo",
    countries: "Explorar por país",
    categories: "Categorias",
    energy: "Energia",
    protein: "Proteínas",
    carbohydrate: "Carboidratos",
    fat: "Gorduras",
    portion: "Porção em gramas",
    result: "Valores para",
    invalid: "Informe uma porção acima de 0 e até 10.000 g.",
    facts: "Informação nutricional",
    missing:
      "O traço indica ausência de valor numérico na fonte. Não significa zero.",
    notes:
      "Valores proporcionais à massa comestível. A energia é a informada pela fonte, sem recálculo pelos macros.",
    source: "Fonte",
    record: "Identificador original",
    release: "Edição",
    rights: "Condições de reprodução",
    edition: "4ª edição revisada e ampliada, 2011",
    loading: "Carregando a busca…",
    emptyInitial:
      "Busque alimentos nas duas tabelas ou explore as categorias abaixo.",
    summary: "alimentos",
    method: "Nome e preparo conforme a descrição original.",
    reference: "Referência nutricional. Não indica disponibilidade comercial.",
  },
  US: {
    locale: "en-US",
    root: "/en-us/foods/",
    country: "United States",
    region: "united-states",
    category: "category",
    page: "page",
    title: "Foods",
    description:
      "Compare values per 100 g of edible food. Names and categories remain in their original language.",
    search: "Food or barcode",
    market: "Country",
    filter: "Category",
    all: "All",
    any: "All",
    clear: "Clear",
    previous: "Previous",
    next: "Next",
    count: "results",
    single: "result",
    unknown: "No barcode match with these filters.",
    invalidCode: "Check the barcode digits.",
    byName: "Search by name",
    empty: "No matching foods. Try another term or clear the filters.",
    error: "Search could not load. Browse categories below.",
    retry: "Try again",
    countries: "Explore by country",
    categories: "Categories",
    energy: "Energy",
    protein: "Protein",
    carbohydrate: "Carbohydrate",
    fat: "Fat",
    portion: "Portion in grams",
    result: "Values for",
    invalid: "Enter a portion above 0 and up to 10,000 g.",
    facts: "Nutrition facts",
    missing:
      "A dash means no numerical value is available. It does not mean zero.",
    notes:
      "Values scale with edible mass. Energy comes from the source and is not recomputed from the macros.",
    source: "Source",
    record: "Original identifier",
    release: "Release",
    rights: "Reuse terms",
    loading: "Loading search…",
    emptyInitial: "Search both datasets or browse the categories below.",
    summary: "foods",
    method: "Name and preparation follow the original description.",
    reference:
      "Nutritional reference only. A listing does not establish retail availability.",
  },
};
const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const regionalRoot = (c) => c.root + c.region + "/";
const categoryPath = (c, category) =>
  regionalRoot(c) +
  c.category +
  "/" +
  normalize(category).replaceAll(" ", "-") +
  "/";
const listing = (foods, locale) =>
  foods
    .map(
      (food) =>
        `<a href="${food.path}"><b lang="${food.locale}">${escape(food.name)}</b><span lang="${food.locale}">${food.market} · ${escape(food.category)}</span><strong>${escape(amount(food.energy, locale, "kcal"))}</strong></a>`,
    )
    .join("");
const credit = (market) =>
  market === "BR"
    ? '<a href="https://nepa.unicamp.br/publicacoes/">NEPA/UNICAMP · TACO 4 · 2011</a>'
    : '<a href="https://fdc.nal.usda.gov/">USDA FoodData Central · CC0 1.0</a>';
const categories = (foods) =>
  [...new Set(foods.map((food) => food.category))].sort();
const recordsByCountry = Object.fromEntries(
  Object.entries(copy).map(([market, c]) => [
    market,
    webFoods
      .filter((food) => food.market === market)
      .sort((a, b) => a.name.localeCompare(b.name, c.locale)),
  ]),
);

function search(c) {
  return `<div hidden data-food="search" data-invalid="${c.invalidCode}" data-single="${c.single}" data-unknown="${c.unknown}" data-count="${c.count}" data-empty="${c.empty}" data-error="${c.error}">
 <div class="search-panel">
 <fieldset disabled data-food="controls">
 <div class="filters">
 <label>${c.search}<span class="search-field">${icon("search")}<input type="search" data-food="query" maxlength="90" autocomplete="off"></span></label>
 <label>${c.market}<select data-food="market"><option value="">${c.all}</option><option value="BR">Brasil</option><option value="US">United States</option></select></label>
 <label>${c.filter}<select data-food="category"><option value="">${c.any}</option>${categories(
   webFoods,
 )
   .map((category) => "<option>" + escape(category) + "</option>")
   .join("")}</select></label></div>
 <div class="actions"><p data-food="status" tabindex="-1" role="status">${c.loading}</p><button class="secondary" data-food="reset">${c.clear}</button></div>
 <button hidden type="button" data-food="by-name">${c.byName}</button></fieldset>
 <button hidden data-food="retry">${c.retry}</button></div>
 <div class="listing" data-food="results"></div>
 <div hidden class="pagination" data-food="paging"><button data-food="previous">${c.previous}</button><button data-food="next">${c.next}</button></div>
 </div><p data-food="fallback">${c.emptyInitial}</p><script type="module" src="/food-search.js"></script>`;
}
function detail(food, c) {
  const related = dishes.filter((d) =>
    d.ingredients.some(
      ([key, , prep]) => food.id === "taco-" + key && food.preparation === prep,
    ),
  );
  const recipes = related.length
    ? '<h2>Receitas com este alimento</h2><div class="categories">' +
      related
        .map(
          (d) =>
            '<a href="/receitas/' +
            d.pt.slug +
            '/">' +
            escape(d.pt.title) +
            "</a>",
        )
        .join("") +
      "</div>"
    : "";
  const nutrients = Object.fromEntries(
    nutrientKeys.map((key) => [key, food[key]]),
  );
  return `<nav class="kicker"><a href="${c.root}">${c.title}</a> / <a href="${regionalRoot(c)}">${c.country}</a> / <a href="${categoryPath(c, food.category)}">${escape(food.category)}</a></nav>
 <h1>${escape(food.name)}</h1><p>${c.method}</p>
 <div class="columns">
 <section class="portion"><h2>${c.facts}</h2>
 <div hidden id="portion-controls"><label>${c.portion}<input id="grams" inputmode="decimal" maxlength="10" value="100" aria-describedby="portion-status"></label>
 <div class="actions">${[50, 100, 150, 200].map((value) => '<button type="button" data-grams="' + value + '">' + value + " g</button>").join("")}</div></div>
 <table id="nutrients" data-nutrients="${escape(JSON.stringify(nutrients))}" data-result="${c.result}" data-error="${c.invalid}"><caption id="portion-status" aria-live="polite">${c.result} 100 g</caption><tbody>
 ${nutrientKeys.map((key) => '<tr><th scope="row">' + c[key] + '</th><td><span id="' + key + '">' + escape(amount(food[key], food.locale, key === "energy" ? "kcal" : "g")) + "</span></td></tr>").join("")}
 </tbody></table>
 <p>${c.notes}</p>${Object.values(nutrients).includes(null) ? "<p>" + c.missing + "</p>" : ""}
 </section>
 <section><h2>${c.source}</h2><p><a href="${escape(food.sourceUrl)}">${escape(food.attribution)}</a></p>
 <dl>${food.barcode ? "<dt>GTIN</dt><dd>" + food.barcode + "</dd>" : ""}<dt>${c.record}</dt><dd>${escape(food.sourceId)}</dd><dt>${c.release}</dt><dd>${escape(c.edition ?? food.edition)}</dd></dl>
 <p>${c.reference}</p><a href="${escape(food.terms)}">${c.rights}</a></section>
 </div>${recipes}<script type="module" src="/portion.js"></script>`;
}
export function generateFoods(render) {
  const paths = new Map();
  for (const [market, c] of Object.entries(copy)) {
    const foods = recordsByCountry[market];
    const add = (
      path,
      title,
      body,
      description = c.description,
      type = "CollectionPage",
    ) => {
      if (paths.has(path)) throw new Error("Duplicate food path " + path);
      paths.set(path, c.locale);
      if (render)
        render(
          path,
          null,
          title,
          description,
          type,
          null,
          '<article class="food">' + body + "</article>",
          c.locale,
        );
    };
    const countries = Object.entries(copy)
      .map(
        ([key, item]) =>
          '<a href="' +
          regionalRoot(item) +
          '" lang="' +
          item.locale +
          '">' +
          item.country +
          " <span>" +
          recordsByCountry[key].length +
          "</span></a>",
      )
      .join("");
    const groups = categories(foods).map((category) => [
      category,
      foods.filter((food) => food.category === category),
    ]);
    const links =
      "<h2>" +
      c.categories +
      '</h2><div class="categories">' +
      groups
        .map(
          ([name, items]) =>
            '<a href="' +
            categoryPath(c, name) +
            '">' +
            escape(name) +
            " <span>" +
            items.length +
            "</span></a>",
        )
        .join("") +
      "</div>";
    add(
      c.root,
      c.title,
      `<h1>${c.title}</h1><p>${c.description}</p>${search(c)}<h2>${c.countries}</h2><div class="categories">${countries}</div><p class="credit">${credit("BR")} · ${credit("US")}</p>`,
    );
    for (const [name, items] of [[null, foods], ...groups]) {
      const root = name ? categoryPath(c, name) : regionalRoot(c);
      const path = (number) =>
        number === 1 ? root : root + c.page + "/" + number + "/";
      const pages = Math.ceil(items.length / pageSize);
      for (let current = 1; current <= pages; current++) {
        const title =
          (name ?? c.title) +
          " · " +
          c.country +
          (current > 1 ? " · " + current : "");
        const previous =
          current > 1
            ? '<a rel="prev" href="' +
              path(current - 1) +
              '">' +
              c.previous +
              "</a>"
            : "";
        const next =
          current < pages
            ? '<a rel="next" href="' +
              path(current + 1) +
              '">' +
              c.next +
              "</a>"
            : "";
        const start = (current - 1) * pageSize;
        add(
          path(current),
          title,
          `<nav class="kicker"><a href="${c.root}">${c.title}</a> / ${name ? '<a href="' + regionalRoot(c) + '">' + c.country + "</a>" : '<span class="country">' + c.country + "</span>"}</nav><h1>${escape(name ?? c.country)}</h1><p>${items.length} ${c.summary} · ${c.description}</p>${!name && current === 1 ? links : ""}<div class="listing">${listing(items.slice(start, start + pageSize), c.locale)}</div><nav class="pagination">${previous}<span>${current} / ${pages}</span>${next}</nav><p class="credit">${credit(market)}</p>`,
          title + " · " + c.description,
        );
      }
    }
    for (const food of foods)
      add(
        food.path,
        food.name,
        render ? detail(food, c) : "",
        food.name + " · " + c.facts + " · 100 g · " + food.attribution,
        "WebPage",
      );
  }
  return paths;
}
export function marketArtifacts() {
  const files = new Map();
  const markets = Object.entries(recordsByCountry).map(([market, foods]) => {
    const search = [];
    for (let offset = 0; offset < foods.length; offset += 150) {
      const records = foods
        .slice(offset, offset + 150)
        .map(
          ({
            name,
            path,
            market,
            category,
            locale,
            energy,
            barcode,
            preparation,
          }) => ({
            barcode,
            preparation,
            name,
            path,
            market,
            category,
            locale,
            energy,
          }),
        );
      const payload = JSON.stringify({ schemaVersion: 1, market, records });
      const version = createHash("sha256").update(payload).digest("hex");
      const path = "/catalog/objects/" + version + ".json";
      files.set(path.slice(1), payload);
      search.push({ path, version, count: records.length });
    }
    const summary = {
      market,
      locale: copy[market].locale,
      count: foods.length,
      search,
    };
    const payload = JSON.stringify({ schemaVersion: 1, ...summary });
    const version = createHash("sha256").update(payload).digest("hex");
    files.set("catalog/objects/" + version + ".json", payload);
    return {
      ...summary,
      version,
      path: "/catalog/objects/" + version + ".json",
    };
  });
  files.set(
    "catalog/markets.json",
    JSON.stringify({ schemaVersion: 1, markets }),
  );
  return files;
}
