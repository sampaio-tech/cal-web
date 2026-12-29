export function calculate({ age, weight, height, units }) {
  if (!Number.isSafeInteger(age) || age < 1) return { error: "age" };
  if (age < 20) return { error: "percentile" };
  if (!["metric", "imperial"].includes(units)) return { error: "invalid" };
  const kilograms = units === "metric" ? weight : weight * 0.45359237;
  const meters = units === "metric" ? height / 100 : height * 0.0254;
  const index = kilograms / meters ** 2;
  const prime = index / 25;
  const ponderal = kilograms / meters ** 3;
  const lower = 18.5 * meters ** 2;
  const upper = 25 * meters ** 2;
  if (
    ![weight, height, index, prime, ponderal, lower, upper].every(
      (value) => Number.isFinite(value) && value > 0,
    )
  )
    return { error: "invalid" };
  const category = [18.5, 25, 30, 35, 40].filter(
    (limit) => index >= limit,
  ).length;
  return { index, prime, ponderal, category, lower, upper };
}
