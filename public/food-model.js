export const pageSize = 20;
export const nutrientKeys = ["energy", "protein", "carbohydrate", "fat"];
export function portion(food, grams) {
  if (!Number.isFinite(grams) || grams <= 0 || grams > 10000) return null;
  return Object.fromEntries(
    nutrientKeys.map((key) => [
      key,
      food[key] === null ? null : (food[key] * grams) / 100,
    ]),
  );
}
export function normalize(text) {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function filterFoods(
  records,
  { text = "", market = "", category = "", order = [] } = {},
) {
  const tokens = normalize(text).split(" ").filter(Boolean);
  if (text.trim() && !tokens.length) return [];
  const query = normalize(text);
  const exact = (r) =>
    query && r.barcode === query ? 2 : normalize(r.name) === query ? 1 : 0;
  const prepared = (r) =>
    Number(Boolean(r.preparation && tokens.includes(r.preparation)));
  const rank = (code) =>
    order.includes(code) ? order.indexOf(code) : order.length;
  return records
    .filter(
      (record) =>
        (!market || market === record.market) &&
        (!category || record.category === category) &&
        (exact(record) === 2 ||
          tokens.every((token) => normalize(record.name).includes(token))),
    )
    .sort(
      (first, second) =>
        exact(second) - exact(first) ||
        prepared(second) - prepared(first) ||
        rank(first.market) - rank(second.market),
    );
}
export function amount(value, locale, unit) {
  if (value === null) return "—";
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  if (value > 0 && value < 0.001)
    return "< " + number.format(0.001) + " " + unit;
  return number.format(value) + " " + unit;
}
