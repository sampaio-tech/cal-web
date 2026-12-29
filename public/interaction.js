import { decimal, parseDecimal } from "./locale.js";
import { calculate } from "./body-mass.js";

const form = document.querySelector("form");
const output = document.querySelector("output");
const messages = document.querySelector("#messages").dataset;
const categories = document.querySelectorAll("tbody th");
const locale = document.documentElement.lang;
const format = (value) => decimal(value, locale);
const number = (field) => parseDecimal(form.elements[field].value, locale);
form.addEventListener("input", () => output.replaceChildren());
form.addEventListener("change", (event) => {
  if (event.target.name !== "units") return;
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
    messages.index +
    " " +
    format(result.index) +
    " · " +
    categories[result.category].textContent;
  output.replaceChildren(
    heading,
    messages.range
      .replace("{lower}", decimal(result.lower, locale, "kilogram"))
      .replace("{upper}", decimal(result.upper, locale, "kilogram")) +
      " " +
      messages.prime +
      " " +
      format(result.prime) +
      " · " +
      messages.ponderal +
      " " +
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
    messages.position
      .replace("{position}", format(result.category + 1))
      .replace("{count}", format(categories.length)) + " ",
  );
  output.scrollIntoView({ block: "nearest" });
});
form.querySelector("button").disabled = false;
