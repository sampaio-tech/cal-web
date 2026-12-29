import { createHash } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../build.js";
import { reviewDigest, approvedFoods } from "../publication.js";

const allowed = {
  id: "open-fixture",
  name: "Open specimen",
  source: "TACO",
  market: "BR",
  locale: "pt-BR",
  license: "TACO-4-attribution",
  originalName: "Open specimen",
  sourceId: "sample-001",
  edition: "4",
  terms: "https://nepa.unicamp.br/publicacoes/",
  measurementBasis: "100 g",
  preparation: "raw",
  attribution: "Open author NEPA/UNICAMP",
  permission: "public-redistribution",
  internalMemo: "secret-memo",
};
const restricted = {
  ...allowed,
  id: "partner-fixture",
  sourceId: "partner-code",
  name: "Partner specimen",
  originalName: "Partner specimen",
  attribution: "Partner author NEPA/UNICAMP",
  permission: "partner-only",
};
const review = (record) => ({
  digest: reviewDigest(record),
  permission: "public-redistribution",
  evidenceId: "review-test-only",
  verified: true,
});

test("unverified or stale approvals and missing provenance fail closed", () => {
  const approval = review(allowed);
  assert.deepEqual(
    approvedFoods([allowed], [approval, { ...approval, verified: false }]),
    [],
  );
  for (const decision of [
    undefined,
    { ...approval, verified: false },
    { ...approval, evidenceId: "" },
    { ...approval, permission: "partner-only" },
  ]) {
    assert.deepEqual(approvedFoods([allowed], [decision]), []);
  }
  for (const field of [
    "source",
    "sourceId",
    "id",
    "name",
    "edition",
    "terms",
    "measurementBasis",
    "preparation",
    "attribution",
    "permission",
  ]) {
    const record = { ...allowed, [field]: " " };
    assert.deepEqual(approvedFoods([record], [review(record)]), []);
    assert.deepEqual(
      approvedFoods([{ ...allowed, [field]: "changed" }], [approval]),
      [],
    );
  }
  for (const override of [
    { terms: "javascript:alert(1)" },
    { measurementBasis: "serving" },
    { id: "../private" },
  ]) {
    const record = { ...allowed, ...override };
    assert.deepEqual(approvedFoods([record], [review(record)]), []);
  }
  assert.deepEqual(approvedFoods([allowed, allowed], [approval]), []);
});

test("only cleared data reaches HTML, metadata, sitemap, search and CDN", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "cal-web-publication-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  build(
    directory,
    [allowed, restricted],
    [review(allowed), review(restricted)],
  );
  const read = (path) => readFileSync(join(directory, path), "utf8");
  assert.throws(() => build(directory), /clean destination/);
  const html = read("alimentos/open-fixture/index.html");
  assert.match(html, /<h1>Open specimen<\/h1>/);
  assert.match(
    html,
    /<meta name="description" content="Open author NEPA\/UNICAMP"/,
  );
  assert.equal(
    JSON.parse(html.match(/json">(.+?)<\/script>/)[1]).name,
    allowed.name,
  );
  assert.match(read("sitemap-pt-BR.xml"), /alimentos\/open-fixture\//);
  const manifest = JSON.parse(read("catalog/manifest.json"));
  for (const file of ["search.json", manifest.path]) {
    assert.deepEqual(
      JSON.parse(read(file)).foods.map((food) => food.name),
      [allowed.name],
    );
  }
  for (const file of readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  })) {
    const path = join(file.parentPath, file.name);
    assert.doesNotMatch(path, /partner-fixture/);
    if (file.isFile())
      assert.doesNotMatch(
        readFileSync(path, "utf8"),
        /partner-fixture|Partner specimen|Partner author|partner-code|secret-memo|review-test-only/,
      );
  }
});

test("market licenses, original names and immutable shards are enforced", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "cal-web-market-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const american = {
    ...allowed,
    id: "us-example",
    market: "US",
    edition: "fixture-1",
    source: "USDA FoodData Central",
    license: "CC0-1.0",
    locale: "en-US",
    terms: "https://fdc.nal.usda.gov/",
    attribution: "USDA FoodData Central",
  };
  const blocked = [
    { market: "IL" },
    { market: "SA" },
    { license: "pending" },
    { name: "transformed" },
    { locale: "en-US" },
    { edition: "5" },
  ].map((update, index) => ({ ...allowed, id: "blocked-" + index, ...update }));
  const items = [...blocked, allowed, american];
  build(directory, items, items.map(review));
  const read = (path) => readFileSync(join(directory, path), "utf8");
  const payload = JSON.parse(
    read(JSON.parse(read("catalog/manifest.json")).path),
  );
  assert.deepEqual(
    payload.shards.map((shard) => shard.market),
    ["BR", "US"],
  );
  for (const shard of payload.shards) {
    const data = read(shard.path);
    assert.equal(JSON.parse(data).records.length, 1);
    assert.equal(
      createHash("sha256").update(data).digest("hex"),
      shard.version,
    );
  }
  assert.match(read("sitemap-en-US.xml"), /us-example/);
  assert.doesNotMatch(read("sitemap-pt-BR.xml"), /us-example/);
  for (const file of readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (file.isFile())
      assert.doesNotMatch(
        readFileSync(join(file.parentPath, file.name), "utf8"),
        /blocked-|transformed/,
      );
  }
});
