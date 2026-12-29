export const markets = ["BR", "US", "IL", "SA"];
export const marketKeys = ["selected", "current", "origin"];

export function marketOrder(preferences) {
  return [
    ...new Set(
      marketKeys
        .map((key) => preferences?.[key])
        .filter((value) => markets.includes(value)),
    ),
  ];
}

export function direction(tag) {
  const locale = new Intl.Locale(tag).maximize();
  return ["Arab", "Hebr"].includes(locale.script) ? "rtl" : "ltr";
}

export function decimal(value, tag, unit) {
  const options = unit ? { style: "unit", unit, unitDisplay: "short" } : {};
  return new Intl.NumberFormat(tag, {
    ...options,
    maximumFractionDigits: 2,
  }).format(value);
}

export function parseDecimal(value, tag) {
  const formatter = new Intl.NumberFormat(tag, { useGrouping: false });
  const separator = formatter
    .formatToParts(1.1)
    .find((part) => part.type === "decimal").value;
  let normalized = value.trim();
  for (let digit = 0; digit <= 9; digit++) {
    normalized = normalized.replaceAll(formatter.format(digit), String(digit));
  }
  normalized = normalized.replaceAll(separator, ".").replaceAll(",", ".");
  return /^\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
}
