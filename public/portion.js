import { portion, nutrientKeys, amount } from "./food-model.js";
import { parseDecimal } from "./locale.js";
const locale = document.documentElement.lang;
const input = document.querySelector("#grams");
const table = document.querySelector("#nutrients");
const food = JSON.parse(table.dataset.nutrients);
const status = document.querySelector("#portion-status");
function update() {
  const grams = parseDecimal(input.value, locale);
  const result = portion(food, grams);
  for (const option of document.querySelectorAll("[data-grams]")) {
    option.setAttribute(
      "aria-pressed",
      String(result !== null && grams === Number(option.dataset.grams)),
    );
  }
  input.setAttribute("aria-invalid", String(!result));
  for (const key of nutrientKeys) {
    document.querySelector("#" + key).textContent = result
      ? amount(result[key], locale, key === "energy" ? "kcal" : "g")
      : "—";
  }
  status.textContent = result
    ? table.dataset.result + " " + amount(grams, locale, "g")
    : table.dataset.error;
}
input.oninput = update;
document.querySelector("#portion-controls").hidden = false;
for (const option of document.querySelectorAll("[data-grams]"))
  option.onclick = () => {
    input.value = option.dataset.grams;
    update();
  };

update();
