import { calculateFitness } from "./fitness.js";
import { calculateNutrition } from "./nutrition.js";
const calculators = {
  nutrition: calculateNutrition,
  fitness: calculateFitness,
};
const { id, labels, errors, family } = JSON.parse(
  document.querySelector("#definition").textContent,
);
const form = document.querySelector("form");
const output = form.querySelector("output");
const fields = Array.from(form.querySelectorAll("input,select"));
const format = (value) =>
  typeof value === "number"
    ? value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })
    : value;

function display(result) {
  output.replaceChildren();
  if (result.error) {
    output.textContent = errors[result.error] ?? errors.invalid;
    return;
  }
  const heading = document.createElement("strong");
  heading.textContent = [format(result.headline), result.unit]
    .filter(Boolean)
    .join(" ");
  output.append(heading);
  const rows = result.rows ?? [];
  const numeric = rows.every(
    (row) =>
      Number.isFinite(row.value) && row.value >= 0 && row.unit === rows[0].unit,
  );
  const maximum = numeric ? Math.max(...rows.map((row) => row.value)) : 0;
  for (const row of rows) {
    const line = document.createElement("span");
    line.className = "comparison";
    const label = document.createElement("span");
    label.textContent =
      labels[row.key] +
      (row.percentage === undefined
        ? ""
        : " · " + format(row.percentage) + "%");
    const value = document.createElement("b");
    value.textContent = [format(row.value), row.unit]
      .filter((part) => part !== undefined)
      .join(" ");
    line.append(label, value);
    if (rows.length > 1 && maximum > 0) {
      const track = document.createElement("span");
      track.className = "track";
      track.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.style.width = (row.percentage ?? (row.value / maximum) * 100) + "%";
      track.append(fill);
      line.append(track);
    }
    output.append(line);
  }
  if (result.note) output.append(document.createTextNode(result.note));
}

form.addEventListener("input", (event) => {
  output.replaceChildren();
  event.target.setCustomValidity("");
  if (event.target.name !== "units") return;
  for (const label of form.querySelectorAll("[data-imperial]")) {
    label.textContent = label.dataset[event.target.value];
    const input = label.nextElementSibling;
    input.value = "";
    input.setCustomValidity("");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = {};
  for (const field of fields) {
    const { min, max, step, number } = field.dataset;
    const value = number ? Number(field.value.replace(",", ".")) : field.value;
    if (
      number &&
      (!Number.isFinite(value) ||
        value < Number(min) ||
        value > Number(max) ||
        (step && Math.abs(value / step - Math.round(value / step)) > 1e-7))
    ) {
      const limits = [
        min !== undefined ? "mínimo " + format(Number(min)) : "",
        max !== undefined ? "máximo " + format(Number(max)) : "",
        step !== undefined ? "incremento " + format(Number(step)) : "",
      ].filter(Boolean);
      field.setCustomValidity("Confira o valor. " + limits.join(", ") + ".");
      field.reportValidity();
      return;
    }
    values[field.name] = value;
  }
  display(calculators[family](id, values));
  output.scrollIntoView({ block: "nearest" });
});
form.querySelector("button").disabled = false;
