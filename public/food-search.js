import { gtin, filterFoods, amount, pageSize } from "./food-model.js";
import { marketOrder } from "./locale.js";

const root = new URL(".", import.meta.url);
const sitePath = (path) => new URL(path.slice(1), root).pathname;
const field = (name) => document.querySelector('[data-food="' + name + '"]');
const locale = document.documentElement.lang;
const messages = field("search").dataset;
let records = [];
let page = 0;
const controls = Array.from(document.querySelectorAll("#markets select"));
function update() {
  const order = marketOrder(
    Object.fromEntries(
      controls.map((element) => [element.name, element.value]),
    ),
  );
  const matches = filterFoods(records, {
    text: field("query").value,
    market: field("market").value,
    category: field("category").value,
    order,
  });
  const pages = Math.ceil(matches.length / pageSize);
  const rows = matches
    .slice(page * pageSize, (page + 1) * pageSize)
    .map((food) => {
      const link = document.createElement("a");
      const title = document.createElement("b");
      const description = document.createElement("span");
      const value = document.createElement("strong");
      title.textContent = food.name;
      title.lang = food.locale;
      description.textContent = food.market + " · " + food.category;
      description.lang = food.locale;
      value.textContent = amount(food.energy, locale, "kcal");
      link.href = sitePath(food.path);
      link.append(title, description, value);
      return link;
    });
  field("results").replaceChildren(...rows);
  const raw = field("query").value.trim();
  const missing = !matches.length && /^[0-9]{8,}$/.test(raw);
  field("by-name").hidden = !missing;
  field("reset").hidden = missing;
  field("status").textContent = missing
    ? gtin(raw)
      ? messages.unknown
      : messages.invalid
    : matches.length
      ? matches.length +
        " " +
        (matches.length === 1 ? messages.single : messages.count) +
        " · " +
        (page + 1) +
        " / " +
        pages
      : messages.empty;
  field("previous").disabled = page === 0;
  field("next").disabled = page + 1 >= pages;
  field("paging").hidden = pages < 2;
}
const reset = () => {
  page = 0;
  update();
};
async function load() {
  try {
    const index = await fetch(sitePath("/catalog/markets.json"));
    if (!index.ok) throw new Error();
    const { schemaVersion, markets } = await index.json();
    if (
      schemaVersion !== 1 ||
      !Array.isArray(markets) ||
      markets.length !== 2 ||
      new Set(markets.map((m) => m.market)).size !== 2
    )
      throw new Error();
    for (const m of markets) {
      if (
        !["BR", "US"].includes(m.market) ||
        !Array.isArray(m.search) ||
        m.search.length > 32 ||
        m.search.reduce((n, s) => n + s.count, 0) !== m.count
      )
        throw new Error();
    }
    const entries = await Promise.all(
      markets.flatMap((market) =>
        market.search.map(async (shard) => {
          if (
            shard.count < 1 ||
            shard.count > 150 ||
            shard.path !== "/catalog/objects/" + shard.version + ".json" ||
            !/^\/catalog\/objects\/[a-f0-9]{64}\.json$/.test(shard.path)
          )
            throw new Error();
          const response = await fetch(sitePath(shard.path));
          if (!response.ok) throw new Error();
          const bytes = await response.arrayBuffer();
          const digest = Array.from(
            new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
            (byte) => byte.toString(16).padStart(2, "0"),
          ).join("");
          if (shard.path !== "/catalog/objects/" + digest + ".json")
            throw new Error();
          const payload = JSON.parse(new TextDecoder().decode(bytes));
          if (
            payload.schemaVersion !== 1 ||
            payload.market !== market.market ||
            payload.records.some(
              (r) =>
                r.market !== market.market ||
                r.locale !== market.locale ||
                !(
                  r.market === "BR"
                    ? /^[/]alimentos[/]taco-[0-9]+[/]$/
                    : /^[/]en-us[/]foods[/]fdc-[0-9]+[/]$/
                ).test(r.path),
            ) ||
            payload.records.length !== shard.count
          )
            throw new Error();
          return payload.records;
        }),
      ),
    );
    records = entries.flat();
    if (!records.length) throw new Error();
    field("controls").disabled = false;
    field("fallback").hidden = true;
    field("retry").hidden = true;
    reset();
  } catch {
    field("status").textContent = messages.error;
    field("retry").hidden = false;
  }
}
for (const input of [
  field("query"),
  field("market"),
  field("category"),
  ...controls,
])
  input.addEventListener("input", reset);
for (const [key, increment] of [
  ["next", 1],
  ["previous", -1],
])
  field(key).onclick = () => {
    page += increment;
    update();
    field("status").focus();
  };
field("retry").onclick = load;
field("reset").onclick = () => {
  for (const key of ["query", "market", "category"]) field(key).value = "";
  reset();
  field("query").focus();
};
field("by-name").onclick = field("reset").onclick;
field("search").hidden = false;
load();
