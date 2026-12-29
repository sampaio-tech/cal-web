const pounds = 0.45359237;
const invalid = { error: "invalid" };
const within = (value, low, high) =>
  Number.isFinite(value) && value >= low && value <= high;
const row = (key, value, unit) => ({ key, value, unit });
export function calculateFitness(id, input) {
  const { age, units, sex, repetitions, minutes, met, target, population } =
    input;
  if (!Number.isInteger(age) || age < 20 || age > 120 || population !== "adult")
    return { error: "population" };
  if (id === "heartRate") {
    const peak = 208 - 0.7 * age;
    return {
      headline: Math.round(peak),
      unit: "bpm",
      rows: [
        row("start", Math.round(peak * 0.5), "bpm"),
        row("middle", Math.round(peak * 0.7), "bpm"),
        row("end", Math.round(peak * 0.85), "bpm"),
      ],
      note: "Máxima prevista. As barras representam os limites das faixas, não metas individuais.",
    };
  }
  if (!["metric", "imperial"].includes(units)) return invalid;
  const imperial = units === "imperial";
  const factor = imperial ? pounds : 1;
  const unit = imperial ? "lb" : "kg";
  const weight = input.weight * factor;
  const height = input.height * (imperial ? 0.0254 : 0.01);
  if (id === "singleLift") {
    if (
      !Number.isInteger(repetitions) ||
      !within(repetitions, 1, 10) ||
      !within(weight, 0.1, 700) ||
      !Number.isFinite(input.weight)
    )
      return invalid;
    const maximum = input.weight / (1.0278 - 0.0278 * repetitions);
    return {
      headline: maximum,
      unit,
      rows: [
        row("observed", input.weight, unit),
        row("maximum", maximum, unit),
      ],
    };
  }
  if (id === "activity") {
    if (age > 59) return { error: "activityAge" };
    if (
      !within(weight, 20, 500) ||
      !Number.isFinite(input.weight) ||
      !within(met, 1, 30) ||
      !within(minutes, 1, 1440)
    )
      return invalid;
    const rest = (weight * minutes) / 60;
    return {
      headline: met * rest,
      unit: "kcal",
      rows: [row("rest", rest, "kcal"), row("extra", (met - 1) * rest, "kcal")],
      note: "Total bruto no intervalo informado. As duas parcelas somam o total antes do arredondamento.",
    };
  }
  if (!within(height, 1, 2.5) || !Number.isFinite(input.height)) return invalid;
  const reference = (value) => (value * height ** 2) / factor;
  if (id === "weightRange" || id === "referenceWeight") {
    if (id === "referenceWeight" && !within(target, 18.5, 24.99))
      return invalid;
    const low = reference(18.5);
    const high = reference(25);
    const rows = [row("low", low, unit), row("high", high, unit)];
    if (id === "referenceWeight")
      rows.splice(1, 0, row("reference", reference(target), unit));
    return {
      headline:
        id === "weightRange" ? "Intervalo de referência" : reference(target),
      unit: id === "weightRange" ? "" : unit,
      rows,
      note: "Limite inferior incluído e superior excluído. Valores exibidos arredondados.",
    };
  }
  if (
    !["fatPercentage", "leanMass"].includes(id) ||
    !["male", "female"].includes(sex) ||
    !Number.isFinite(input.weight)
  )
    return invalid;
  const index = weight / height ** 2;
  if (age > 83 || !within(index, 13.9, 40.9)) return { error: "sample" };
  const fat = 1.2 * index + 0.23 * age - (sex === "male" ? 10.8 : 0) - 5.4;
  if (fat <= 0 || fat >= 100) return { error: "sample" };
  const fatMass = (input.weight * fat) / 100;
  const lean = input.weight - fatMass;
  return {
    headline: id === "fatPercentage" ? fat : lean,
    unit: id === "fatPercentage" ? "%" : unit,
    rows: [row("fat", fatMass, unit), row("lean", lean, unit)],
    note: "Partes estimadas do peso corporal. Massa livre de gordura inclui água, ossos e órgãos.",
  };
}
