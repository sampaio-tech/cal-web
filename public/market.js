import { marketKeys, marketOrder, markets } from "./locale.js";
const panel = document.querySelector("#markets");
const key = "macrosecret.market.v1";
const status = panel.querySelector('[role="status"]');
const regionNames = new Intl.DisplayNames(document.documentElement.lang, {
  type: "region",
});
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}
function update(save) {
  const preferences = Object.fromEntries(
    marketKeys.map((name) => [
      name,
      panel.querySelector('[name="' + name + '"]').value,
    ]),
  );
  const order = marketOrder(preferences);
  status.textContent = order.length
    ? panel.dataset.order +
      " " +
      order.map((code) => regionNames.of(code)).join(" → ")
    : panel.dataset.empty;
  if (save) {
    try {
      if (order.length) localStorage.setItem(key, JSON.stringify(preferences));
      else localStorage.removeItem(key);
    } catch {
      status.textContent += " " + panel.dataset.temporary;
    }
  }
}
function restore() {
  const saved = read();
  for (const name of marketKeys) {
    const code = saved[name];
    panel.querySelector('[name="' + name + '"]').value = markets.includes(code)
      ? code
      : "";
  }
  update(false);
}
restore();
window.addEventListener("pageshow", restore);
panel.addEventListener("change", () => update(true));
panel.hidden = false;
