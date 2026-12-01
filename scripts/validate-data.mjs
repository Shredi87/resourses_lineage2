import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  chronicles,
  getMaterialGroup,
  items,
  itemGradeOrder,
  materialGroupOrder
} from "../src/items.js";
import { iconManifest } from "../src/assets/icon-manifest.js";
import { resolveRulesetItems, rulesets } from "../src/rulesets.js";
import { masterworkSourceIndex } from "../src/data/masterwork-source-index.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const iconDir = join(root, "src/assets/icons");
const strict = process.argv.includes("--strict");
const errors = [];
const warnings = [];
const chronicleIds = new Set(chronicles.map((chronicle) => chronicle.id));
const knownGroups = new Set([...materialGroupOrder, "equipment"]);
const knownItemGrades = new Set(itemGradeOrder);
const byId = new Map();

function error(code, message) {
  errors.push({ code, message });
}

function warn(code, message) {
  warnings.push({ code, message });
}

function getRecipes(item) {
  if (Array.isArray(item.recipes)) {
    return item.recipes.map((variant) => ({
      label: variant.label || variant.id || "variant",
      ingredients: variant.ingredients || []
    }));
  }
  if (Array.isArray(item.recipe)) return [{ label: "recipe", ingredients: item.recipe }];
  return [];
}

for (const item of items) {
  if (!item.id || typeof item.id !== "string") {
    error("invalid-id", `Item without a valid id: ${item.name || "unknown"}`);
    continue;
  }
  if (byId.has(item.id)) error("duplicate-id", `Duplicate id: ${item.id}`);
  byId.set(item.id, item);

  if (!item.name?.trim()) error("missing-name", `Missing name: ${item.id}`);

  const group = getMaterialGroup(item);
  if (!knownGroups.has(group)) error("unknown-group", `${item.id}: ${group}`);

  for (const chronicleId of item.chronicles || []) {
    if (!chronicleIds.has(chronicleId)) error("unknown-chronicle", `${item.id}: ${chronicleId}`);
  }
  if (!Array.isArray(item.chronicles) || item.chronicles.length === 0) {
    error("missing-chronicles", item.id);
  }

  if (item.itemGrade && !knownItemGrades.has(item.itemGrade)) {
    error("unknown-grade", `${item.id}: ${item.itemGrade}`);
  }

  for (const recipe of getRecipes(item)) {
    if (!recipe.ingredients.length) warn("empty-recipe", `${item.id}: ${recipe.label}`);
    for (const ingredient of recipe.ingredients) {
      if (!ingredient?.id || !Number.isFinite(Number(ingredient.qty)) || Number(ingredient.qty) <= 0) {
        error("invalid-ingredient", `${item.id}: ${recipe.label}`);
        continue;
      }
      if (!items.some((candidate) => candidate.id === ingredient.id)) {
        error("missing-ingredient", `${item.id}: ${ingredient.id}`);
      }
    }
  }

  const iconFile = iconManifest[item.id] || item.iconFile;
  if (!iconFile) {
    if (!item.allowFallbackIcon) warn("missing-icon-reference", `${item.id}: ${item.name}`);
  } else {
    const iconPath = join(iconDir, iconFile);
    if (!existsSync(iconPath)) error("missing-icon-file", `${item.id}: ${iconFile}`);
    else if (statSync(iconPath).size === 0) warn("empty-icon-file", `${item.id}: ${iconFile}`);
  }
}

const cycleSignatures = new Set();

function visit(itemId, path = []) {
  const cycleStart = path.indexOf(itemId);
  if (cycleStart !== -1) {
    const cycle = [...path.slice(cycleStart), itemId];
    const signature = [...new Set(cycle)].sort().join("|");
    if (!cycleSignatures.has(signature)) {
      cycleSignatures.add(signature);
      error("recipe-cycle", cycle.join(" -> "));
    }
    return;
  }

  const item = byId.get(itemId);
  if (!item) return;
  for (const recipe of getRecipes(item)) {
    for (const ingredient of recipe.ingredients) visit(ingredient.id, [...path, itemId]);
  }
}

for (const item of items) visit(item.id);

const countsByGroup = {};
for (const item of items) {
  const group = getMaterialGroup(item);
  countsByGroup[group] = (countsByGroup[group] || 0) + 1;
}

const rulesetCounts = {};
for (const ruleset of rulesets) {
  const resolvedItems = resolveRulesetItems(items, ruleset.id);
  const resolvedIds = new Set(resolvedItems.map((item) => item.id));
  rulesetCounts[ruleset.id] = resolvedItems.length;

  if (resolvedIds.size !== resolvedItems.length) {
    error("ruleset-duplicate-id", `${ruleset.id}: ${resolvedItems.length - resolvedIds.size} duplicates`);
  }

  for (const item of resolvedItems) {
    for (const recipe of getRecipes(item)) {
      for (const ingredient of recipe.ingredients) {
        if (!resolvedIds.has(ingredient.id)) {
          error("ruleset-missing-ingredient", `${ruleset.id}: ${item.id} -> ${ingredient.id}`);
        }
      }
    }

    const iconFile = iconManifest[item.id] || item.iconFile;
    if (!iconFile) {
      if (!item.allowFallbackIcon) warn("ruleset-missing-icon-reference", `${ruleset.id}: ${item.id}`);
    }
    else {
      const iconPath = join(iconDir, iconFile);
      if (!existsSync(iconPath)) error("ruleset-missing-icon-file", `${ruleset.id}: ${item.id} -> ${iconFile}`);
      else if (statSync(iconPath).size === 0) warn("ruleset-empty-icon-file", `${ruleset.id}: ${item.id} -> ${iconFile}`);
    }
  }
}

const sourceIds = new Set();
const knownSourceStatuses = new Set(["queued", "reviewed", "imported"]);
for (const source of masterworkSourceIndex) {
  if (sourceIds.has(source.id)) error("duplicate-source-id", source.id);
  sourceIds.add(source.id);
  if (!source.url?.startsWith("https://masterwork.wiki/")) error("invalid-source-url", `${source.id}: ${source.url}`);
  if (!knownSourceStatuses.has(source.status)) error("invalid-source-status", `${source.id}: ${source.status}`);
  if (source.status === "imported" && !source.verifiedAt) error("unverified-imported-source", source.id);
}

console.log(`Validated ${items.length} items.`);
console.log(`Groups: ${Object.entries(countsByGroup).map(([group, count]) => `${group}=${count}`).join(", ")}`);
console.log(`Rulesets: ${Object.entries(rulesetCounts).map(([ruleset, count]) => `${ruleset}=${count}`).join(", ")}`);
console.log(`Masterwork sources: ${masterworkSourceIndex.length}`);

for (const issue of errors) console.error(`ERROR [${issue.code}] ${issue.message}`);
for (const issue of warnings) console.warn(`WARN  [${issue.code}] ${issue.message}`);

console.log(`Result: ${errors.length} errors, ${warnings.length} warnings.`);
if (errors.length || (strict && warnings.length)) process.exitCode = 1;
