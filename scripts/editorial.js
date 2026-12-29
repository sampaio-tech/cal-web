import { guidePairs } from "../guides.js";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { translations } from "../locales/international.js";
import { categories, groups } from "../locales/pt-BR.js";
const read = (name) => readFileSync("locales/" + name, "utf8");
const hash = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const common = read("international.js");
const snapshot = translations.map((item) => {
  const home = item.id === "home";
  const original = read(home ? "home.html" : "calculator.html");
  const translated = read(item.template + ".html");
  const references = (text) =>
    Array.from(
      text.matchAll(/href="(https:[^"]+)"/g),
      (match) => match[1],
    ).sort();
  if (
    JSON.stringify(references(original)) !==
    JSON.stringify(references(translated))
  )
    throw new Error("Citation mismatch: " + item.id);
  if (
    !home &&
    (translated.match(/<th scope="row">/g) ?? []).length !== categories.length
  )
    throw new Error("Category mismatch");
  if (!translated.includes("<h1>") || original === translated)
    throw new Error("Missing localized content");
  return {
    id: item.id,
    source: "pt-BR",
    target: "en-US",
    sourceDigest: hash([
      original,
      home ? [groups, readFileSync("home.js", "utf8")] : categories,
    ]),
    targetDigest: hash([
      item,
      translated,
      common,
      home ? readFileSync("home.js", "utf8") : null,
    ]),
    humanReview: "pending",
  };
});
const guides = ["guide-data.js", "guides.js", "public/exercise-table.js"].map(
  (file) => readFileSync(file, "utf8"),
);
for (const item of guidePairs)
  snapshot.push({
    id: "guide-" + item.id,
    source: "pt-BR",
    target: "en-US",
    sourceDigest: hash([item.source, guides]),
    targetDigest: hash([item.path, guides, common]),
    humanReview: "pending",
  });
if (process.argv.includes("--snapshot"))
  console.log(JSON.stringify(snapshot, null, 2));
else {
  const saved = JSON.parse(read("review.json"));
  if (saved.length !== snapshot.length)
    throw new Error("Editorial coverage changed");
  for (const [index, entry] of snapshot.entries()) {
    const review = saved[index];
    if (
      Object.entries(entry).some(
        ([key, value]) => key !== "humanReview" && review[key] !== value,
      )
    )
      throw new Error("Stale editorial snapshot: " + entry.id);
    if (
      review.humanReview !== "pending" &&
      !(review.humanReview === "approved" && review.reviewer && review.evidence)
    )
      throw new Error("Missing review evidence");
    console.log(entry.id, entry.target, "human review:", review.humanReview);
  }
}
