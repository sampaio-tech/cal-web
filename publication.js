import { createHash } from "node:crypto";

const profiles = {
  BR: {
    source: "TACO",
    locale: "pt-BR",
    license: "TACO-4-attribution",
    edition: "4",
    host: "nepa.unicamp.br",
    credit: "NEPA/UNICAMP",
  },
  US: {
    source: "USDA FoodData Central",
    locale: "en-US",
    license: "CC0-1.0",
    host: "fdc.nal.usda.gov",
    credit: "FoodData Central",
  },
};
function verifiedProfile(record) {
  if (!Object.hasOwn(profiles, record.market)) return false;
  const profile = profiles[record.market];
  return (
    record.source === profile.source &&
    record.locale === profile.locale &&
    record.license === profile.license &&
    (!profile.edition || record.edition === profile.edition) &&
    new URL(record.terms).hostname === profile.host &&
    record.attribution.includes(profile.credit) &&
    record.name === record.originalName
  );
}
const fields = [
  "market",
  "locale",
  "license",
  "originalName",
  "id",
  "name",
  "source",
  "sourceId",
  "edition",
  "terms",
  "measurementBasis",
  "preparation",
  "attribution",
];

function validText(value) {
  return (
    typeof value === "string" &&
    value.trim() === value &&
    value.length > 0 &&
    value.length <= 512 &&
    !/^(unknown|unverified|pending|none|null|n\/a|-)$/i.test(value) &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}

function validTerms(value) {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
}

export function reviewDigest(record) {
  const values = fields.map((field) => record[field]);
  return createHash("sha256").update(JSON.stringify(values)).digest("hex");
}

export function approvedFoods(records, reviews) {
  const permitted = new Set();
  const seen = new Set();
  for (const review of reviews) {
    if (!review) continue;
    if (seen.has(review.digest)) permitted.delete(review.digest);
    else if (
      review.permission === "public-redistribution" &&
      review.verified === true &&
      validText(review.evidenceId)
    )
      permitted.add(review.digest);
    seen.add(review.digest);
  }
  const identifiers = new Set();
  const duplicates = new Set();
  for (const record of records) {
    if (identifiers.has(record?.id)) duplicates.add(record?.id);
    identifiers.add(record?.id);
  }
  return records
    .filter(
      (record) =>
        record?.permission === "public-redistribution" &&
        !duplicates.has(record.id) &&
        fields.every(
          (field) => Object.hasOwn(record, field) && validText(record[field]),
        ) &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.id) &&
        record.id.length <= 96 &&
        validTerms(record.terms) &&
        verifiedProfile(record) &&
        record.measurementBasis === "100 g" &&
        permitted.has(reviewDigest(record)),
    )
    .map((record) => ({
      ...Object.fromEntries(fields.map((field) => [field, record[field]])),
      path:
        (record.locale === "en-US" ? "/en-us/foods/" : "/alimentos/") +
        record.id +
        "/",
    }))
    .sort((left, right) => (left.id < right.id ? -1 : 1));
}
