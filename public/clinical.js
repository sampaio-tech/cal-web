const dayInMilliseconds = 86400000;

function epochDay(value) {
  if (typeof value === "string" && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value + "T00:00:00Z");
    if (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    ) {
      return date.getTime() / dayInMilliseconds;
    }
  }
  throw new RangeError("Confira o dia, o mês e o ano da data informada.");
}

function shifted(date, days) {
  const result = new Date((epochDay(date) + days) * dayInMilliseconds);
  const year = result.getUTCFullYear();
  if (year < 1000 || year > 9999) {
    throw new RangeError("O resultado está fora do calendário disponível.");
  }
  return result.toISOString().slice(0, 10);
}

export function gestationalAge({ lastPeriod, asOf } = {}) {
  const elapsed = epochDay(asOf) - epochDay(lastPeriod);
  if (elapsed < 0 || elapsed > 42 * 7) {
    throw new RangeError(
      "Confira as datas. Este exemplo cobre de zero a 42 semanas completas, até 42 semanas e zero dias.",
    );
  }
  return { weeks: Math.floor(elapsed / 7), days: elapsed % 7 };
}

export function dueDate({ lastPeriod } = {}) {
  return { estimatedDueDate: shifted(lastPeriod, 280) };
}

export function conceptionInPregnancy({ dueDate } = {}) {
  return { estimatedConception: shifted(dueDate, -266) };
}

export function gestationalWeightGain({
  prePregnancyKg,
  heightCm,
  adult,
  singleton,
} = {}) {
  if (adult !== true || singleton !== true) {
    throw new RangeError(
      "A tabela exige confirmação de gestante adulta com gestação de um único bebê.",
    );
  }
  if (
    !Number.isFinite(prePregnancyKg) ||
    !Number.isFinite(heightCm) ||
    prePregnancyKg < 20 ||
    prePregnancyKg > 500 ||
    heightCm < 80 ||
    heightCm > 250
  ) {
    throw new RangeError(
      "Confira as unidades. O formulário aceita de 20 a 500 kg e de 80 a 250 cm.",
    );
  }
  const hundredthsKg = Math.round(prePregnancyKg * 100);
  const millimeters = Math.round(heightCm * 10);
  if (hundredthsKg / 100 !== prePregnancyKg || millimeters / 10 !== heightCm) {
    throw new RangeError(
      "Use até duas casas decimais no peso e uma na altura.",
    );
  }
  const mass = hundredthsKg * 10000;
  const area = millimeters * millimeters;
  const [minimumKg, maximumKg] =
    mass < 18.5 * area
      ? [9.7, 12.2]
      : mass < 25 * area
        ? [8, 12]
        : mass < 30 * area
          ? [7, 9]
          : [5, 7.2];
  return { minimumKg, maximumKg, throughWeek: 40 };
}

function validateCycle(cycleDays, regular) {
  if (
    regular !== true ||
    !Number.isInteger(cycleDays) ||
    cycleDays < 24 ||
    cycleDays > 38
  ) {
    throw new RangeError(
      "Este exemplo considera ciclos regulares de 24 a 38 dias inteiros.",
    );
  }
}

export function menstrualCycle({ lastPeriod, cycleDays, regular } = {}) {
  validateCycle(cycleDays, regular);
  return { nextPeriod: shifted(lastPeriod, cycleDays) };
}

export function ovulation({ lastPeriod, cycleDays, regular } = {}) {
  validateCycle(cycleDays, regular);
  const cycleDay = cycleDays - 14;
  return { estimatedOvulation: shifted(lastPeriod, cycleDay - 1), cycleDay };
}

export function conceptionWindow(input) {
  const { estimatedOvulation: end } = ovulation(input);
  return { start: shifted(end, -5), end };
}
