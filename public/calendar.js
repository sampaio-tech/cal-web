import * as models from "./clinical.js";
const date = (value) => value.split("-").reverse().join("/");
function timeline(headline, pairs, note) {
  return {
    headline,
    diagram: "timeline",
    rows: pairs.map(([key, value]) => ({ key, value: date(value) })),
    note,
  };
}
export function calculateCalendar(id, values) {
  if (!Object.hasOwn(models, id)) return { error: "invalid" };
  const inputs = {
    ...values,
    adult: values.adult === "yes",
    singleton: values.singleton === "yes",
    regular: values.regular === "yes",
  };
  try {
    const result = models[id](inputs);
    const start = ["period", inputs.lastPeriod];
    const caution = "Datas aproximadas. Não use para evitar gravidez.";
    switch (id) {
      case "gestationalAge":
        return timeline(
          result.weeks + " sem + " + result.days + " d",
          [start, ["asOf", inputs.asOf]],
          "Semanas completas e dias adicionais.",
        );
      case "gestationalWeightGain":
        return {
          headline: "Até a semana " + result.throughWeek,
          rows: [
            { key: "lower", value: result.minimumKg, unit: "kg" },
            { key: "upper", value: result.maximumKg, unit: "kg" },
          ],
          note: "Faixa acumulada de referência. Consulte a equipe de pré-natal.",
        };
      case "conceptionInPregnancy":
        return timeline(
          date(result.estimatedConception),
          [
            ["conception", result.estimatedConception],
            ["due", inputs.dueDate],
          ],
          "Estimativa de fecundação. Não identifica uma relação sexual.",
        );
      case "dueDate":
        return timeline(
          date(result.estimatedDueDate),
          [start, ["due", result.estimatedDueDate]],
          "Referência de 40 semanas. Confirme no pré-natal.",
        );
      case "menstrualCycle":
        return timeline(
          date(result.nextPeriod),
          [start, ["next", result.nextPeriod]],
          caution,
        );
      case "ovulation":
        return timeline(
          date(result.estimatedOvulation),
          [start, ["ovulation", result.estimatedOvulation]],
          result.cycleDay + "º dia do ciclo. " + caution,
        );
      case "conceptionWindow":
        return timeline(
          "Janela de seis dias",
          [start, ["windowStart", result.start], ["windowEnd", result.end]],
          caution,
        );
    }
  } catch (error) {
    if (error instanceof RangeError)
      return { error: "invalid", message: error.message };
    throw error;
  }
}
