import { parseDecimal } from "./locale.js";
const form = document.querySelector("#effort");
const locale = document.documentElement.lang;
const english = locale === "en-US";
const status = document.getElementById("effort-status");
const caption = document.querySelector(".efforts caption");
const rows = Array.from(document.querySelectorAll(".efforts tbody tr"));
const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
const { unit, mass, minutes } = form.elements;
function clear() {
  for (const row of rows) row.cells[2].textContent = "—";
  status.textContent = "";
  caption.textContent = english
    ? "Enter your example above"
    : "Preencha o exemplo acima";
}
form.addEventListener("input", clear);
unit.addEventListener("change", () => {
  mass.value = "";
  clear();
  mass.focus();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clear();
  const weight = parseDecimal(mass.value, locale);
  const kg = unit.value === "lb" ? weight * 0.45359237 : weight;
  const duration = parseDecimal(minutes.value, locale);
  if (
    !Number.isFinite(kg) ||
    kg < 20 ||
    kg > 500 ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 1440
  ) {
    status.textContent = english
      ? "Use a weight equivalent to 20–500 kg and 1–1,440 whole minutes."
      : "Use um peso equivalente a 20–500 kg e de 1 a 1.440 minutos inteiros.";
    return;
  }
  for (const row of rows)
    row.cells[2].textContent = number.format(
      (Number(row.dataset.met) * kg * duration) / 60,
    );
  caption.textContent =
    number.format(weight) +
    " " +
    unit.value +
    " · " +
    number.format(duration) +
    " min";
  status.textContent = english
    ? "Energy estimates updated."
    : "Estimativas de energia atualizadas.";
});
form.hidden = false;
