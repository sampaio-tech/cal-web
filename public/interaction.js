import { calculate } from "./body-mass.js";

const form = document.querySelector("form");
const output = document.querySelector("output");
const messages = document.querySelector("#messages").dataset;
const categories = document.querySelectorAll("tbody th");
const format = (value) =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const number = (field) => Number(form.elements[field].value.replace(",", "."));

form.addEventListener("input", () => output.replaceChildren());
form.elements.units.addEventListener("change", () => {
  const metric = form.elements.units.value === "metric";
  for (const field of ["weight", "height"]) {
    form.elements[field].value = "";
    const label = document.querySelector("#" + field);
    label.textContent = metric ? label.dataset.metric : label.dataset.imperial;
  }
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = calculate({
    age: number("age"),
    weight: number("weight"),
    height: number("height"),
    units: form.elements.units.value,
  });
  if (result.error) {
    output.textContent = messages[result.error];
    output.scrollIntoView({ block: "nearest" });
    return;
  }
  const heading = document.createElement("strong");
  heading.textContent =
    "IMC " +
    format(result.index) +
    " · " +
    categories[result.category].textContent;
  output.replaceChildren(
    heading,
    messages.range
      .replace("{lower}", format(result.lower))
      .replace("{upper}", format(result.upper)) +
      " IMC Prime " +
      format(result.prime) +
      " · Índice ponderal " +
      format(result.ponderal) +
      " kg/m³",
  );
  const scale = document.createElement("span");
  scale.className = "category-scale";
  scale.setAttribute("aria-hidden", "true");
  categories.forEach((_, index) => {
    const segment = document.createElement("span");
    if (index === result.category) segment.className = "current";
    scale.append(segment);
  });
  heading.after(
    scale,
    "Faixa " +
      (result.category + 1) +
      " de " +
      categories.length +
      " na tabela. ",
  );
  output.scrollIntoView({ block: "nearest" });
});
form.querySelector("button").disabled = false;
