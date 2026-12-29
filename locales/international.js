import { icon } from "../icons.js";
import { guidePairs } from "../guides.js";
import { markets, marketKeys, direction } from "../public/locale.js";
export const translations = [
  {
    id: "home",
    source: "/",
    path: "/en-us/",
    template: "home-en-US",
    title: "Health and nutrition calculators",
    description: "Calculate adult BMI and learn how to interpret your results.",
    type: "CollectionPage",
  },
  {
    id: "adult-bmi",
    source: "/calculadoras/imc/",
    path: "/en-us/calculators/bmi/",
    template: "en-US",
    title: "Adult BMI calculator",
    description:
      "Calculate your body mass index and explore CDC categories for adults aged 20 and over.",
    type: "WebPage",
  },
];
const english = {
  language: "Language",
  name: "English",
  tools: "Calculators",
  home: "Home",
  directory: "/en-us/#tools",
  root: "/en-us/",
  title: "Language and markets",
  market: "Food markets",
  labels: ["Preferred market", "Current country", "Country of origin"],
  empty: "No preference",
  order: "Priority",
  temporary: "Saved only until you leave this page.",
  note: "These optional choices set your preferred order for food sources. We do not use location services. Clear all three choices to forget them.",
  unavailable: "This page is available in English only.",
};
const portuguese = {
  language: "Idioma",
  name: "Português",
  tools: "Calculadoras",
  home: "Início",
  directory: "/#ferramentas",
  root: "/",
  title: "Idioma e mercados",
  market: "Mercados de alimentos",
  labels: ["Mercado preferido", "País atual", "País de origem"],
  empty: "Sem preferência",
  order: "Prioridade",
  temporary: "Disponível apenas nesta página.",
  note: "As escolhas são opcionais e ordenam a preferência pelas fontes de alimentos. Não usamos localização. Para apagar a seleção, deixe os três campos sem preferência.",
  unavailable: "Esta página está disponível apenas em português.",
};
const nativeNames = [
  ["pt-BR", "BR"],
  ["en-US", "US"],
  ["he-IL", "IL"],
  ["ar-SA", "SA"],
];
export function navigation(route, locale, origin, previewCatalog = false) {
  const copy = locale === "en-US" ? english : portuguese;
  const pair = [
    ...translations,
    ...(previewCatalog
      ? [...guidePairs, { source: "/alimentos/", path: "/en-us/foods/" }]
      : []),
  ].find((item) => item.source === route || item.path === route);
  const alternates = pair
    ? [
        ["pt-BR", pair.source],
        ["en-US", pair.path],
        ["x-default", pair.source],
      ]
    : [];
  const metadata = alternates
    .map(
      ([tag, path]) =>
        `<link rel="alternate" hreflang="${tag}" href="${origin}${path}">`,
    )
    .join("\n");
  const names = new Intl.DisplayNames(locale, { type: "region" });
  const native = nativeNames
    .map(
      ([language, code]) =>
        `<bdi lang="${language}" dir="${direction(language)}">${new Intl.DisplayNames(language, { type: "region" }).of(code)}</bdi>`,
    )
    .join(" · ");
  const options = markets
    .map((code) => `<option value="${code}">${names.of(code)}</option>`)
    .join("");
  const controls = marketKeys
    .map(
      (key, index) =>
        `<label>${copy.labels[index]}<select name="${key}"><option value="">${copy.empty}</option>${options}</select></label>`,
    )
    .join("");
  const settings = `<details class="preferences">
 <summary aria-label="${copy.title}"><svg aria-hidden="true" class="globe" width="20" height="20" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.2" ry="10"/><path d="M2 12h20"/></svg><span>${copy.title}</span>${icon("chevron-down")}</summary>
 <nav aria-label="${copy.language}"><a lang="pt-BR" href="${pair?.source ?? "/"}">Português${!pair && locale === "en-US" ? " (início)" : ""}</a> · <a lang="en-US" href="${pair?.path ?? "/en-us/"}">English${pair || locale === "en-US" ? "" : " (home)"}</a></nav>
 ${pair ? "" : "<p>" + copy.unavailable + "</p>"}
 <section hidden id="markets" data-order="${copy.order}" data-empty="${copy.empty}" data-temporary="${copy.temporary}">
 <h3>${copy.market}</h3><p>${copy.note}</p>
 <p>${native}</p>
 <div class="market-fields">${controls}</div>
 <p role="status"></p>
 </section></details>
 <script type="module" src="/market.js"></script>`;
  return { metadata, settings, copy };
}
