const kilometers = { km: 1, mi: 1.609344, m: 0.001 };

function seconds(value, duration) {
  const pattern = duration ? /^\d+:[0-5]\d:[0-5]\d$/ : /^\d+:[0-5]\d$/;
  if (!pattern.test(value)) return NaN;
  return value.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

export function clock(value, duration = false) {
  const rounded = Math.round(value);
  const pad = (number) => String(number).padStart(2, "0");
  const minutes = Math.floor(rounded / 60);
  return (
    (duration
      ? pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60)
      : pad(minutes)) +
    ":" +
    pad(rounded % 60)
  );
}

export function solve({ target, unit, basis, distance, duration, pace }) {
  if (
    !["distance", "duration", "pace"].includes(target) ||
    !["km", "mi"].includes(basis) ||
    !Object.hasOwn(kilometers, unit)
  )
    return null;
  const length = distance * kilometers[unit];
  const time = seconds(duration, true);
  const rate = seconds(pace, false) / kilometers[basis];
  const total = target === "duration" ? length * rate : time;
  const route = target === "distance" ? time / rate : length;
  const average = (total / route) * kilometers[basis];
  const speed = (route * 3600) / total;
  const result = {
    distance: route / kilometers[unit],
    duration: total,
    pace: average,
    speed,
  };
  return Object.values(result).every(
    (value) => value > 0 && value <= Number.MAX_SAFE_INTEGER,
  ) &&
    total >= 0.5 &&
    average >= 0.5
    ? result
    : null;
}
