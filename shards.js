import { createHash } from "node:crypto";
export function exportShards(foods, write) {
  const groups = new Map();
  for (const food of foods) {
    const key = JSON.stringify([
      food.market,
      food.locale,
      food.source,
      food.edition,
    ]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(food);
  }
  const shards = [];
  for (const key of [...groups.keys()].sort()) {
    const [market, locale, source, edition] = JSON.parse(key);
    const items = groups.get(key);
    for (let start = 0; start < items.length; start += 250) {
      const records = items.slice(start, start + 250);
      const payload = JSON.stringify({
        schemaVersion: 1,
        market,
        locale,
        source,
        edition,
        records,
      });
      const version = createHash("sha256").update(payload).digest("hex");
      const path = "/catalog/objects/" + version + ".json";
      write(path.slice(1), payload);
      shards.push({
        market,
        locale,
        source,
        edition,
        first: records[0].id,
        last: records.at(-1).id,
        count: records.length,
        version,
        path,
      });
    }
  }
  return shards;
}
