import { fitnessPages } from "./locales/fitness.js";
import { nutritionPages } from "./locales/nutrition.js";
export const calculatorPages = [...nutritionPages, ...fitnessPages].map(
  (page) => ({
    ...page,
    family: fitnessPages.includes(page) ? "fitness" : "nutrition",
    path: "/calculadoras/" + page.slug + "/",
  }),
);

function input(field) {
  const { name, options, type, min, max, step, initial, label, imperial } =
    field;
  const caption =
    "<span" +
    (imperial
      ? ' data-metric="' + label + '" data-imperial="' + imperial + '"'
      : "") +
    ">" +
    label +
    "</span>";
  const control = options
    ? '<select required name="' +
      name +
      '">' +
      (initial ? "" : '<option value="">Escolha uma opção</option>') +
      options
        .map(
          ([value, text]) =>
            '<option value="' +
            value +
            '"' +
            (initial === value ? " selected" : "") +
            ">" +
            text +
            "</option>",
        )
        .join("") +
      "</select>"
    : '<input required name="' +
      name +
      '" type="' +
      (type === "number" ? "text" : type) +
      '"' +
      (type === "number"
        ? ' inputmode="' +
          (step === 1 ? "numeric" : "decimal") +
          '" pattern="[0-9]+([.,][0-9]+)?" data-number="true"'
        : "") +
      Object.entries({ min, max, step })
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => " data-" + key + '="' + value + '"')
        .join("") +
      ">";
  return "<label>" + caption + control + "</label>";
}

export function calculatorContent(page) {
  const {
    id,
    labels,
    errors,
    title,
    description,
    scope,
    fields,
    paragraphs,
    sources,
  } = page;
  return `<a href="/#ferramentas">← Todas as ferramentas</a>
 <h1>${title}</h1>
 <p>${description}</p>
 <div class="columns">
 <section class="panel">
 <h2>Dados para o cálculo</h2>
 <noscript>Ative o JavaScript para calcular. O método e as referências estão disponíveis abaixo.</noscript>
 <form autocomplete="off" method="post">
 ${fields.map(input).join("")}
 <button disabled>Calcular <span aria-hidden="true">→</span></button>
 <output aria-live="polite" aria-atomic="true"></output>
 </form>
 </section>
 <section class="method">
 <h2>Como interpretar</h2>
 ${paragraphs.map((text) => "<p>" + text + "</p>").join("")}
 <p class="scope">${scope}</p>
 <h3>Fontes</h3>
 ${sources.map(([text, url]) => '<a href="' + url + '">' + text + "</a>").join("")}
 </section></div>
 <script id="definition" type="application/json">${JSON.stringify({ id, labels, errors, family: page.family }).replaceAll("<", "\\u003c")}</script>
 <script type="module" src="/calculator.js"></script>`;
}
