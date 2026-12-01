import { items } from "../src/items.js";
import { resolveRulesetItems } from "../src/rulesets.js";

function comparable(item) {
  const { rulesetSource, ...data } = item;
  return JSON.stringify(data);
}

function compare(leftId, rightId) {
  const left = new Map(resolveRulesetItems(items, leftId).map((item) => [item.id, item]));
  const right = new Map(resolveRulesetItems(items, rightId).map((item) => [item.id, item]));
  const added = [...right.keys()].filter((id) => !left.has(id)).sort();
  const removed = [...left.keys()].filter((id) => !right.has(id)).sort();
  const changed = [...right.keys()]
    .filter((id) => left.has(id) && comparable(left.get(id)) !== comparable(right.get(id)))
    .sort();

  console.log(`\n${leftId} -> ${rightId}`);
  console.log(`Added (${added.length}): ${added.join(", ") || "-"}`);
  console.log(`Removed (${removed.length}): ${removed.join(", ") || "-"}`);
  console.log(`Changed (${changed.length}): ${changed.join(", ") || "-"}`);
}

compare("vanilla", "lu4");
compare("vanilla", "eternal");
compare("lu4", "eternal");
