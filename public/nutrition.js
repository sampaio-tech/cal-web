const basalEquations = {
  female: [
    [14.818, 486.6],
    [8.126, 845.6],
    [9.082, 658.5],
  ],
  male: [
    [15.057, 692.2],
    [11.472, 873.1],
    [11.711, 587.7],
  ],
};
const energyEquations = {
  female: [
    [584.9, -7.01, 5.72, 11.71],
    [575.77, -7.01, 6.6, 12.14],
    [710.25, -7.01, 6.54, 12.34],
    [511.83, -7.01, 9.07, 12.56],
  ],
  male: [
    [753.07, -10.83, 6.5, 14.1],
    [581.47, -10.83, 8.3, 14.94],
    [1004.82, -10.83, 6.52, 15.91],
    [-517.88, -10.83, 15.61, 19.11],
  ],
};
const activityLevels = ["inactive", "low", "active", "very"];
const nutrients = {
  carbohydrate: [45, 65, 4],
  protein: [10, 35, 4],
  fat: [20, 35, 9],
};
const inRange = (value, minimum, maximum) =>
  Number.isFinite(value) && value >= minimum && value <= maximum;
const invalid = { error: "invalid" };

function nutrition(id, values) {
  const { energy } = values;
  if (!inRange(energy, 1, 99999)) return invalid;
  const entries = id === "macro" ? Object.keys(nutrients) : [id];
  const rows = [];
  let total = 0;
  for (const key of entries) {
    if (!Object.hasOwn(nutrients, key)) return invalid;
    const [low, high, factor] = nutrients[key];
    const percentage = values[key];
    if (!inRange(percentage, low, high)) return { error: "percentage" };
    total += percentage;
    const grams = (energy * percentage) / (100 * factor);
    rows.push({ key, value: grams, unit: "g", percentage });
  }
  if (id === "macro" && Math.abs(total - 100) > 1e-8) return { error: "sum" };
  if (id === "macro") return { headline: energy, unit: "kcal", rows };
  const [low, high, factor] = nutrients[id];
  return {
    headline: rows[0].value,
    unit: "g",
    rows: [
      {
        key: "lower",
        value: (energy * low) / (100 * factor),
        unit: "g",
        percentage: low,
      },
      { ...rows[0], key: "selected" },
      {
        key: "upper",
        value: (energy * high) / (100 * factor),
        unit: "g",
        percentage: high,
      },
    ],
  };
}

export function calculateNutrition(id, values) {
  const { age, sex, weight, height, units, activity, level } = values;
  if (values.population !== "adult") return { error: "population" };
  if (!Number.isInteger(age) || !inRange(age, 19, 120)) return { error: "age" };
  if (!["bmr", "tdee", "calorie"].includes(id)) return nutrition(id, values);
  if (
    !["female", "male"].includes(sex) ||
    !["metric", "imperial"].includes(units)
  )
    return invalid;
  const kilograms = units === "metric" ? weight : weight * 0.45359237;
  if (!inRange(kilograms, 20, 500)) return { error: "weight" };
  const [factor, constant] =
    basalEquations[sex][age < 30 ? 0 : age < 60 ? 1 : 2];
  const basal = factor * kilograms + constant;
  const unit = "kcal";
  const baseline = { key: "basal", value: basal, unit };
  if (id === "bmr")
    return {
      headline: basal,
      unit,
      rows: [{ key: "hour", value: basal / 24, unit: "kcal/h" }],
    };
  if (id === "tdee") {
    if (!inRange(level, 1.4, 2.4)) return { error: "level" };
    return {
      headline: basal * level,
      unit,
      rows: [baseline, { key: "additional", value: basal * (level - 1), unit }],
    };
  }
  const centimeters = units === "metric" ? height : height * 2.54;
  if (!inRange(centimeters, 100, 250)) return { error: "height" };
  const selected = activityLevels.indexOf(activity);
  if (selected < 0) return invalid;
  const rows = energyEquations[sex].map(
    ([offset, years, length, mass], index) => ({
      key: activityLevels[index],
      unit,
      value: offset + years * age + length * centimeters + mass * kilograms,
    }),
  );
  if (rows.some((row) => row.value <= 0)) return invalid;
  return { headline: rows[selected].value, unit, rows };
}
