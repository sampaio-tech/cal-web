import { solve, clock } from "./pace.js";
const form = document.querySelector("form");
const output = form.querySelector("output");
const fields = form.elements;
function update() {
  for (const key of ["distance", "duration", "pace"]) {
    const field = fields[key];
    field.disabled = fields.target.value === key;
    field.closest("label").hidden = field.disabled;
  }
  output.replaceChildren();
}
form.addEventListener("input", update);
fields.unit.onchange = () => (fields.distance.value = "");
fields.basis.onchange = () => (fields.pace.value = "");
form.onsubmit = (event) => {
  event.preventDefault();
  const unit = fields.unit.value;
  const basis = fields.basis.value;
  const result = solve({
    target: fields.target.value,
    unit,
    basis,
    distance: Number(fields.distance.value.replace(",", ".")),
    duration: fields.duration.value,
    pace: fields.pace.value,
  });
  if (!result) output.textContent = output.dataset.error;
  else {
    const format = (value) =>
      value.toLocaleString("pt-BR", { maximumSignificantDigits: 5 });
    const labels = {
      distance: format(result.distance) + " " + unit,
      duration: clock(result.duration, true) + " (hh:mm:ss)",
      pace: clock(result.pace) + " min/" + basis,
    };
    const heading = document.createElement("strong");
    heading.textContent = labels[fields.target.value];
    output.replaceChildren(heading, format(result.speed) + " km/h");
    for (const fraction of [0.25, 0.5, 0.75, 1]) {
      const point = document.createElement("span");
      point.className = "comparison milestone";
      const time = document.createElement("b");
      time.textContent = clock(result.duration * fraction, true);
      point.append(format(result.distance * fraction) + " " + unit, time);
      output.append(point);
    }
  }
  output.scrollIntoView({ block: "nearest" });
};
update();
form.querySelector("button").disabled = false;
