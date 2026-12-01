import { existsSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import audit from "../src/data/lu4-catalog-audit.json" with { type: "json" };
import recipeAudit from "../src/data/lu4-recipe-audit.json" with { type: "json" };
import { items } from "../src/items.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const iconDir = join(root, "src/assets/icons");
const outputPath = join(root, "src/generated/lu4-items.js");
const excludedResourceIds = new Set([5556, 5557, 5558, 5559, 6701, 8658]);
const standaloneResourceIds = new Set([2508, 6908, 6909, 6910, 6911, 6912, 6915, 6916, 8615]);
const equipmentCategoryPattern = /^[dcba]-(weapon|armor|jewelry)$/;
const localEquipmentNames = new Set(audit.items
  .filter((entry) => equipmentCategoryPattern.test(entry.category) && entry.localId)
  .map((entry) => normalizeCatalogName(entry.name)));

function normalizeCatalogName(name) {
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

function isTechnicalEquipment(entry) {
  return /^shadow item\b/i.test(entry.name)
    || /^\(not use\)$/i.test(entry.name)
    || /^not for use$/i.test(entry.name)
    || /^(?:for npc|monster only|for monsters only)/i.test(entry.name)
    || /^test rapier$/i.test(entry.name)
    || /weapon_monster/i.test(entry.iconUrl);
}

function isUnnamedSaDuplicate(entry) {
  return entry.variantKind === "base"
    && localEquipmentNames.has(normalizeCatalogName(entry.name))
    && /_i01\.png$/i.test(entry.iconUrl);
}

function getItemType(category) {
  if (category.endsWith("-weapon")) return "weapon";
  if (category.endsWith("-armor")) return "armor";
  return "jewelry";
}

function getIcon(itemType, subtype) {
  if (itemType === "weapon") return "weapon";
  if (itemType === "jewelry") return "jewelry";
  const slot = subtype.toLowerCase();
  if (slot === "helmet") return "helmet";
  if (slot === "shield") return "shield";
  if (slot === "boots") return "boots";
  if (slot === "gloves") return "gloves";
  return "armor";
}

function getArmorType(name, subtype) {
  const slot = subtype.toLowerCase();
  if (["helmet", "shield", "boots", "gloves"].includes(slot)) return slot;
  const normalizedName = name.toLowerCase();
  if (/robe|tunic|doublet|silk|stockings/.test(normalizedName)) return "robe";
  if (/leather|brigandine|light/.test(normalizedName)) return "light";
  return "heavy";
}

function isResourceCandidate(entry) {
  return entry.category === "resources"
    && !entry.localId
    && entry.variantKind === "base"
    && !(entry.gameId >= 1674 && entry.gameId <= 1784)
    && !excludedResourceIds.has(entry.gameId);
}

function isEquipmentCandidate(entry) {
  if (!equipmentCategoryPattern.test(entry.category) || entry.localId || isTechnicalEquipment(entry) || isUnnamedSaDuplicate(entry)) return false;
  if (entry.variantKind === "base") return true;
  const isArmorWeightVariant = entry.category.endsWith("-armor") && ["Heavy Armor", "Light Armor", "Robe"].includes(entry.additional);
  if (entry.variantKind === "modified") return isArmorWeightVariant;
  if (entry.variantKind === "foundation") return !entry.additional || isArmorWeightVariant;
  return false;
}

function inferPartGrade(name) {
  if (/sword of revolution/i.test(name)) return "c";
  if (/avadon|blue wolf|doom|zubei/i.test(name)) return "b";
  return "a";
}

function createResourceItem(entry, iconFile, hasIcon) {
  const isStandaloneResource = standaloneResourceIds.has(entry.gameId);
  const isAccessoryPart = /earring|necklace|ring|red mask/i.test(entry.name);
  const grade = entry.gameId === 6909 ? "processed" : entry.gameId === 6910 ? "advanced" : isStandaloneResource ? "base" : "parts";
  return {
    id: `lu4-${entry.gameId}`,
    name: entry.name,
    grade,
    icon: isStandaloneResource ? "resource" : "armor",
    ...(isStandaloneResource ? {
      resourceCategory: entry.gameId === 6909 ? "compound" : entry.gameId === 6910 ? "complex" : "simple"
    } : {}),
    ...(isStandaloneResource ? {} : { itemGrade: inferPartGrade(entry.name) }),
    ...(isAccessoryPart ? { materialGroup: "accessory-parts" } : {}),
    ...(entry.gameId === 6909 ? { recipe: [{ id: "lu4-6908", qty: 4 }] } : {}),
    ...(entry.gameId === 6910 ? { recipe: [{ id: "lu4-6909", qty: 4 }] } : {}),
    l2dbId: entry.gameId,
    ...(hasIcon ? { iconFile } : { allowFallbackIcon: true }),
    rulesetSource: {
      scope: "lu4",
      sourceUrl: `https://masterwork.wiki/lu4/item/${entry.gameId}`,
      verifiedAt: audit.fetchedAt.slice(0, 10)
    }
  };
}

function createMissingRecipeResult(recipe) {
  const result = recipe.result;
  const iconFile = basename(result.iconUrl || "");
  const hasIcon = iconFile && iconFile !== "none.png" && existsSync(join(iconDir, iconFile));
  const isShotLike = /arrow|compressed package/i.test(result.name);
  const isPotion = /potion/i.test(result.name);
  return {
    id: `lu4-${result.gameId}`,
    name: result.name,
    grade: isPotion ? "advanced" : isShotLike ? "rare" : "base",
    icon: isShotLike ? "shot" : isPotion ? "liquid" : "resource",
    ...(isShotLike ? { itemType: "shot", itemGrade: result.grade.toLowerCase(), craftOutputQty: result.outputQty } : {}),
    ...(isPotion ? { resourceCategory: "complex" } : {}),
    l2dbId: result.gameId,
    ...(hasIcon ? { iconFile } : { allowFallbackIcon: true }),
    rulesetSource: {
      scope: "lu4",
      sourceUrl: `https://masterwork.wiki/lu4/item/${result.gameId}`,
      verifiedAt: recipeAudit.fetchedAt.slice(0, 10)
    }
  };
}

function isDeferredSRecipe(recipe) {
  return recipe.result.grade === "S" || /\(S-Grade\)/i.test(recipe.result.name);
}

function createMissingRecipeItem(entry, recipe) {
  const iconFile = basename(entry.iconUrl || "");
  const hasIcon = iconFile && iconFile !== "none.png" && existsSync(join(iconDir, iconFile));
  return {
    id: `lu4-${entry.gameId}`,
    name: entry.name,
    grade: "parts",
    icon: "recipe",
    itemType: "recipe",
    itemLevel: recipe.level,
    l2dbId: entry.gameId,
    ...(hasIcon ? { iconFile } : { allowFallbackIcon: true }),
    rulesetSource: {
      scope: "lu4",
      sourceUrl: recipe.sourceUrl,
      verifiedAt: recipeAudit.fetchedAt.slice(0, 10)
    }
  };
}

function createMissingRecipeIngredient(ingredient) {
  const iconFile = basename(ingredient.iconUrl || "");
  const hasIcon = iconFile && iconFile !== "none.png" && existsSync(join(iconDir, iconFile));
  return {
    id: `lu4-${ingredient.gameId}`,
    name: ingredient.name,
    grade: "base",
    icon: "resource",
    resourceCategory: "simple",
    l2dbId: ingredient.gameId,
    ...(hasIcon ? { iconFile } : { allowFallbackIcon: true }),
    rulesetSource: {
      scope: "lu4",
      sourceUrl: `https://masterwork.wiki/lu4/item/${ingredient.gameId}`,
      verifiedAt: recipeAudit.fetchedAt.slice(0, 10)
    }
  };
}

const candidates = audit.items.filter((entry) => (
  isEquipmentCandidate(entry) || isResourceCandidate(entry)
));

const catalogItems = candidates.map((entry) => {
  const itemType = getItemType(entry.category);
  const iconFile = basename(entry.iconUrl || "");
  const hasIcon = iconFile && iconFile !== "none.png" && existsSync(join(iconDir, iconFile));
  if (isResourceCandidate(entry)) return createResourceItem(entry, iconFile, hasIcon);
  const armorWeight = entry.additional === "Heavy Armor" ? "heavy" : entry.additional === "Light Armor" ? "light" : entry.additional === "Robe" ? "robe" : null;
  const displayName = armorWeight ? `${entry.name} (${entry.additional})` : entry.name;
  return {
    id: `lu4-${entry.gameId}`,
    name: displayName,
    grade: "crafted",
    icon: getIcon(itemType, entry.subtype),
    itemGrade: entry.category.split("-")[0],
    itemType,
    ...(itemType === "armor" ? { armorType: armorWeight || getArmorType(entry.name, entry.subtype) } : {}),
    ...(entry.variantKind === "foundation" ? { foundation: true } : {}),
    l2dbId: entry.gameId,
    ...(hasIcon ? { iconFile } : { allowFallbackIcon: true }),
    rulesetSource: {
      scope: "lu4",
      sourceUrl: `https://masterwork.wiki/lu4/item/${entry.gameId}`,
      verifiedAt: audit.fetchedAt.slice(0, 10)
    }
  };
});

const baseResultGameIds = new Set([
  ...items.filter((item) => item.l2dbId).map((item) => Number(item.l2dbId)),
  ...catalogItems.map((item) => Number(item.l2dbId))
]);
const missingRecipeResults = [...new Map(recipeAudit.recipes
  .filter((recipe) => !isDeferredSRecipe(recipe) && !baseResultGameIds.has(recipe.result.gameId))
  .map((recipe) => [recipe.result.gameId, recipe])).values()]
  .map(createMissingRecipeResult);
const recipeByGameId = new Map(recipeAudit.recipes.map((recipe) => [recipe.recipeGameId, recipe]));
const missingRecipeItems = audit.items
  .filter((entry) => entry.category === "recipes-1-8" && !entry.localId)
  .map((entry) => [entry, recipeByGameId.get(entry.gameId)])
  .filter(([, recipe]) => recipe && !isDeferredSRecipe(recipe))
  .map(([entry, recipe]) => createMissingRecipeItem(entry, recipe));
const knownGameIds = new Set([
  57,
  ...items.filter((item) => item.l2dbId).map((item) => Number(item.l2dbId)),
  ...catalogItems.map((item) => Number(item.l2dbId)),
  ...missingRecipeItems.map((item) => Number(item.l2dbId)),
  ...missingRecipeResults.map((item) => Number(item.l2dbId))
]);
const missingRecipeIngredients = [...new Map(recipeAudit.recipes
  .filter((recipe) => !isDeferredSRecipe(recipe))
  .flatMap((recipe) => recipe.ingredients)
  .filter((ingredient) => !knownGameIds.has(ingredient.gameId))
  .map((ingredient) => [ingredient.gameId, ingredient])).values()]
  .map(createMissingRecipeIngredient);
const generated = [...catalogItems, ...missingRecipeItems, ...missingRecipeResults, ...missingRecipeIngredients];

writeFileSync(outputPath, `export const lu4CatalogItems = ${JSON.stringify(generated, null, 2)};\n`);
console.log(`Generated ${generated.length} LU4 D-A equipment and resource items.`);
console.log(`Resources and parts: ${generated.filter((item) => item.grade !== "crafted").length}`);
console.log(`Missing recipe results: ${missingRecipeResults.length}`);
console.log(`Missing recipe scrolls: ${missingRecipeItems.length}`);
console.log(`Missing recipe ingredients: ${missingRecipeIngredients.length}`);
console.log(`Fallback icons: ${generated.filter((item) => item.allowFallbackIcon).length}`);
