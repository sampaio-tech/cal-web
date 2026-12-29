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
  source: "Example laboratory",
  sourceId: "sample-001",
  edition: "test-v1",
  terms: "https://example.org/terms",
  measurementBasis: "100 g",
  preparation: "raw",
  attribution: "Open author",
  permission: "public-redistribution",
  internalMemo: "secret-memo",
};
const restricted = {
  ...allowed,
  id: "partner-fixture",
  sourceId: "partner-code",
  name: "Partner specimen",
  attribution: "Partner author",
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
  assert.match(html, /<meta name="description" content="Open author"/);
  assert.equal(
    JSON.parse(html.match(/json">(.+?)<\/script>/)[1]).name,
    allowed.name,
  );
  assert.match(read("sitemap.xml"), /alimentos\/open-fixture\//);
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
