const invalid = { error: "invalid" };
const within = (value, low, high) =>
  Number.isFinite(value) && value >= low && value <= high;
const row = (key, value, unit) => ({ key, value, unit });

function filtration({
  age,
  sex,
  creatinine,
  creatinineUnit,
  population,
  assay,
}) {
  if (population !== "stable") return { error: "population" };
  if (assay !== "idms") return { error: "assay" };
  if (!Number.isInteger(age) || !within(age, 18, 120)) return { error: "age" };
  if (
    !["male", "female"].includes(sex) ||
    !["mgdl", "umol"].includes(creatinineUnit)
  )
    return invalid;
  if (!Number.isFinite(creatinine)) return { error: "creatinine" };
  const serum = creatinineUnit === "umol" ? creatinine / 88.4 : creatinine;
  if (!within(serum, 0.1, 30)) return { error: "creatinine" };
  const female = sex === "female";
  const ratio = serum / (female ? 0.7 : 0.9);
  const exponent = female ? -0.241 : -0.302;
  const headline =
    142 *
    Math.min(ratio, 1) ** exponent *
    Math.max(ratio, 1) ** -1.2 *
    0.9938 ** age *
    (female ? 1.012 : 1);
  return {
    headline,
    unit: "mL/min/1,73 m²",
    rows: [
      row("serum", serum, "mg/dL"),
      row("micromoles", serum * 88.4, "µmol/L"),
    ],
  };
}

function proportions({ waist, hip, units }) {
  if (!["metric", "imperial"].includes(units)) return invalid;
  const factor = units === "imperial" ? 2.54 : 1;
  if (
    ![waist, hip].every(
      (value) => Number.isFinite(value) && within(value * factor, 20, 300),
    )
  ) {
    return { error: "tape" };
  }
  return {
    headline: (100 * waist) / hip,
    unit: "% da medida do quadril",
    rows: [row("waist", waist * factor, "cm"), row("hip", hip * factor, "cm")],
  };
}

function surface({ height, weight, units }) {
  if (!["metric", "imperial"].includes(units)) return invalid;
  if (!Number.isFinite(height) || !Number.isFinite(weight)) return invalid;
  const centimeters = units === "imperial" ? height * 2.54 : height;
  const kilograms = units === "imperial" ? weight * 0.45359237 : weight;
  if (!within(centimeters, 100, 250)) return { error: "height" };
  if (!within(kilograms, 20, 500)) return { error: "weight" };
  return {
    headline: Math.sqrt((centimeters * kilograms) / 3600),
    unit: "m²",
    rows: [row("height", centimeters, "cm"), row("weight", kilograms, "kg")],
  };
}

function bloodAlcohol({ sample, concentration, concentrationUnit }) {
  if (sample !== "whole") return { error: "sample" };
  const multipliers = { mgdl: 1, gdl: 1000, gl: 100, mgl: 0.1 };
  if (
    typeof concentrationUnit !== "string" ||
    !Object.hasOwn(multipliers, concentrationUnit)
  )
    return invalid;
  if (!within(concentration, 0, 10000)) return { error: "concentration" };
  const hundredths = concentration * multipliers[concentrationUnit] * 100;
  const ticks = Math.round(hundredths);
  if (
    ticks > 100000 ||
    (ticks === 0 && concentration !== 0) ||
    Math.abs(hundredths - ticks) > 1e-7
  ) {
    return { error: "concentration" };
  }
  return {
    headline: ticks / 100,
    unit: "mg/dL",
    rows: [
      row("perLiter", ticks / 10, "mg/L"),
      row(
        "gramsPerLiter",
        (ticks / 10000).toLocaleString("pt-BR", { maximumFractionDigits: 4 }),
        "g/L",
      ),
      row(
        "gramsPerDeciliter",
        (ticks / 100000).toLocaleString("pt-BR", { maximumFractionDigits: 5 }),
        "g/dL",
      ),
    ],
  };
}

export function calculateHealth(id, values) {
  if (!values || typeof values !== "object") return invalid;
  switch (id) {
    case "egfr":
      return filtration(values);
    case "bodyType":
      return proportions(values);
    case "bsa":
      return surface(values);
    case "bac":
      return bloodAlcohol(values);
    default:
      return invalid;
  }
}
