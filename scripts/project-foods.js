import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const bytes = readFileSync(process.argv[2]);
assert.equal(
  createHash("sha256").update(bytes).digest("hex"),
  "a9d9894495679e3f90ddda27009a1615d6c73c0fe3895a1015912810d5f6d40d",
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
