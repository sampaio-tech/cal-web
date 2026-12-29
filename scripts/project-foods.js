import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const bytes = readFileSync(process.argv[2]);
assert.equal(
  createHash("sha256").update(bytes).digest("hex"),
  "fe998b54e060e9cd6aef3798f5e971c9b942f5e79dd33356e7a8ef4e214b5070",
);
const fields = [
  "dataset",
  "recordKey",
  "name",
  "country",
  "language",
  "category",
  "preparation",
  "basis",
  "millikilocalories",
  "proteinMilligrams",
  "carbohydrateMilligrams",
  "fatMilligrams",
  "edition",
  "terms",
  "attribution",
  "evidence",
  "source",
  "sourceSha256",
  "marketEvidence",
  "dataType",
];
const lines = JSON.parse(bytes).map((row) => {
  assert.equal(row.permission, "unverified");
  assert.deepEqual(row.verifiedAliases, []);
  if (row.barcode) assert.equal(row.dataType, "Branded");
  return JSON.stringify({
    ...Object.fromEntries(fields.map((key) => [key, row[key]])),
    ...(row.barcode ? { barcode: row.barcode } : {}),
  });
});
process.stdout.write("[\n" + lines.join(",\n") + "\n]\n");
