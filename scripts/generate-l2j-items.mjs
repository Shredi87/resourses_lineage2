import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const datapackRoot = join(root, ".tmp/l2j-server-datapack/src/main/resources/data");
const itemDir = join(datapackRoot, "stats/items");
const recipesPath = join(datapackRoot, "recipes.xml");
const outputPath = join(root, "src/generated/l2j-items.js");

const gradeMap = {
  NONE: "ng",
  D: "d",
  C: "c",
  B: "b",
  A: "a",
  S: "s",
  S80: "s80",
  S84: "s84"
};

const recipeGradeByLevel = {
  1: "ng",
  2: "d",
  3: "c",
  4: "b",
  5: "a",
  6: "a",
  7: "a",
  8: "s",
  9: "s80",
  10: "s84",
  11: "s84"
};

const partWords = [
  "blade",
  "blades",
  "bow shaft",
  "chain",
  "design",
  "edge",
  "fabric",
  "fragment",
  "head",
  "lining",
  "part",
  "parts",
  "pattern",
  "piece",
  "pieces",
  "shaft",
  "stock",
  "temper"
];

const iconByKind = {
  weapon: "weapon",
  armor: "armor",
  jewelry: "jewelry",
  recipe: "recipe",
  shot: "shot",
  parts: "armor",
  resource: "resource"
};

function parseAttrs(source) {
  const attrs = {};
  for (const match of source.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function slugify(name, fallback) {
  const slug = name
    .toLowerCase()
    .replace(/&apos;|&#39;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `item-${fallback}`;
}

function normalizeIcon(icon) {
  if (!icon) return undefined;
  return `${icon.replace(/^icon\./, "").replace(/\./g, "_")}.png`;
}

function getSet(block, name) {
  const match = block.match(new RegExp(`<set\\s+name="${name}"\\s+val="([^"]*)"\\s*/>`));
  return match?.[1];
}

function getIconText(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

function cleanRecipeName(name) {
  return name.replace(/\s*\((60|100)%\)/, " ($1%)");
}

function getItemGrade(rawGrade) {
  return gradeMap[rawGrade || "NONE"] || "ng";
}

function getArmorType(item) {
  const armorType = item.sets.armor_type?.toLowerCase();
  const bodypart = item.sets.bodypart?.toLowerCase();
  if (armorType === "magic") return "robe";
  if (armorType === "light") return "light";
  if (armorType === "heavy") return "heavy";
  if (bodypart?.includes("head")) return "helmet";
  if (bodypart?.includes("feet")) return "boots";
  if (bodypart?.includes("gloves")) return "gloves";
  if (bodypart?.includes("lhand")) return "shield";
  if (bodypart?.includes("chest") || bodypart?.includes("legs") || bodypart?.includes("fullarmor")) return "heavy";
  return "other";
}

function getEquipmentType(item) {
  const bodypart = item.sets.bodypart?.toLowerCase() || "";
  if (item.type === "Weapon") return "weapon";
  if (["neck", "rear", "lear", "rfinger", "lfinger"].includes(bodypart)) return "jewelry";
  return "armor";
}

function isPartName(name) {
  const normalized = name.toLowerCase();
  return partWords.some((word) => normalized.includes(word));
}

function isExcludedCraftItem(item) {
  const name = item.name.toLowerCase();
  return [
    "common item",
    "shadow item",
    "event",
    "limited period",
    "fortune",
    "{pvp}",
    "bracelet",
    "belt",
    "agathion",
    "talisman",
    "hair accessory"
  ].some((text) => name.includes(text));
}

function isEquipmentProduction(item) {
  if (!item || isExcludedCraftItem(item)) return false;
  if (item.type !== "Weapon" && item.type !== "Armor") return false;
  const grade = getItemGrade(item.sets.crystal_type);
  return ["ng", "d", "c", "b", "a", "s", "s80", "s84"].includes(grade);
}

function isShotProduction(item) {
  if (!item || item.type !== "EtcItem" || isExcludedCraftItem(item)) return false;
  return /^(Blessed )?(Soulshot|Spiritshot)/.test(item.name);
}

function classifyItem(item, usedAsRecipe, usedAsIngredient, usedAsProduction) {
  const name = item.name;
  const sets = item.sets;
  const crystal = getItemGrade(sets.crystal_type);

  if (usedAsRecipe || sets.etcitem_type === "RECIPE" || name.startsWith("Recipe:")) {
    return {
      grade: "parts",
      icon: "recipe",
      itemType: "recipe",
      itemGrade: undefined
    };
  }

  if (item.type === "Weapon" && usedAsProduction) {
    return {
      grade: "crafted",
      icon: "weapon",
      itemType: "weapon",
      itemGrade: crystal
    };
  }

  if (item.type === "Armor" && usedAsProduction) {
    const itemType = getEquipmentType(item);
    return {
      grade: "crafted",
      icon: itemType === "jewelry" ? "jewelry" : getArmorType(item),
      itemType,
      itemGrade: crystal,
      armorType: itemType === "armor" ? getArmorType(item) : undefined
    };
  }

  if (sets.etcitem_type === "SHOT") {
    return {
      grade: "rare",
      icon: "shot",
      itemType: "shot",
      itemGrade: crystal
    };
  }

  if (usedAsIngredient && !usedAsProduction && item.type === "EtcItem") {
    return {
      grade: "parts",
      icon: "armor",
      itemGrade: crystal === "ng" ? undefined : crystal
    };
  }

  if (usedAsIngredient && isPartName(name)) {
    return {
      grade: "parts",
      icon: item.type === "Weapon" ? "weapon" : "armor",
      itemGrade: crystal
    };
  }

  return {
    grade: item.type === "EtcItem" ? "base" : "parts",
    icon: item.type === "Weapon" ? "weapon" : item.type === "Armor" ? "armor" : "resource",
    itemGrade: crystal === "ng" ? undefined : crystal
  };
}

async function loadItems() {
  const files = (await readdir(itemDir)).filter((file) => file.endsWith(".xml"));
  const items = new Map();

  for (const file of files) {
    const xml = await readFile(join(itemDir, file), "utf8");
    for (const match of xml.matchAll(/<item\b([^>]*)>([\s\S]*?)<\/item>/g)) {
      const attrs = parseAttrs(match[1]);
      const block = match[2];
      const sets = {};
      for (const setMatch of block.matchAll(/<set\s+name="([^"]+)"\s+val="([^"]*)"\s*\/>/g)) {
        sets[setMatch[1]] = setMatch[2];
      }
      items.set(Number(attrs.id), {
        id: Number(attrs.id),
        type: attrs.type,
        name: attrs.name,
        sets,
        iconFile: normalizeIcon(sets.icon)
      });
    }
  }

  return items;
}

async function loadRecipes() {
  const xml = await readFile(recipesPath, "utf8");
  const recipes = [];

  for (const match of xml.matchAll(/<item\b([^>]*)>([\s\S]*?)<\/item>/g)) {
    const attrs = parseAttrs(match[1]);
    const block = match[2];
    const ingredients = [...block.matchAll(/<ingredient\s+id="(\d+)"\s+count="(\d+)"\s*\/>/g)].map((ingredient) => ({
      id: Number(ingredient[1]),
      qty: Number(ingredient[2])
    }));
    const productionMatch = block.match(/<production\s+id="(\d+)"\s+count="(\d+)"\s*\/>/);
    if (!productionMatch) continue;

    recipes.push({
      id: Number(attrs.id),
      recipeItemId: Number(attrs.recipeId),
      name: attrs.name,
      itemLevel: Number(attrs.craftLevel),
      type: attrs.type,
      chance: Number(attrs.successRate),
      ingredients,
      productionId: Number(productionMatch[1]),
      productionQty: Number(productionMatch[2])
    });
  }

  return recipes;
}

function serializeValue(value) {
  if (value === undefined) return undefined;
  return value;
}

function toGeneratedRecord(item, classification, recipeInfo) {
  const id = `l2j-${item.id}`;
  const record = {
    id,
    name: cleanRecipeName(item.name),
    grade: classification.grade,
    icon: classification.icon || iconByKind[classification.itemType] || "resource",
    itemGrade: serializeValue(classification.itemGrade),
    itemType: serializeValue(classification.itemType),
    armorType: serializeValue(classification.armorType),
    l2dbId: item.id,
    iconFile: item.iconFile,
    iconText: getIconText(item.name),
    itemLevel: serializeValue(recipeInfo?.itemLevel),
    craftOutputQty: serializeValue(recipeInfo?.productionQty),
    recipes: serializeValue(recipeInfo?.recipes)
  };

  return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined));
}

const sourceItems = await loadItems();
const allRecipes = await loadRecipes();

const recipesByProductionId = new Map();
for (const recipe of allRecipes) {
  if (!recipesByProductionId.has(recipe.productionId)) recipesByProductionId.set(recipe.productionId, []);
  recipesByProductionId.get(recipe.productionId).push(recipe);
}

const relevantRecipes = new Map();
const queue = [];

for (const recipe of allRecipes) {
  const production = sourceItems.get(recipe.productionId);
  if (isEquipmentProduction(production) || isShotProduction(production)) {
    relevantRecipes.set(recipe.id, recipe);
    queue.push(recipe);
  }
}

for (let index = 0; index < queue.length; index += 1) {
  const recipe = queue[index];
  for (const ingredient of recipe.ingredients) {
    const ingredientRecipes = recipesByProductionId.get(ingredient.id) || [];
    for (const ingredientRecipe of ingredientRecipes) {
      if (relevantRecipes.has(ingredientRecipe.id)) continue;
      relevantRecipes.set(ingredientRecipe.id, ingredientRecipe);
      queue.push(ingredientRecipe);
    }
  }
}

const recipes = [...relevantRecipes.values()];
const recipeIds = new Set(recipes.map((recipe) => recipe.recipeItemId));
const productionIds = new Set(recipes.map((recipe) => recipe.productionId));
const ingredientIds = new Set(recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.id)));
const relevantIds = new Set([...recipeIds, ...productionIds, ...ingredientIds]);

const recipesByProduction = new Map();
const recipeInfoByRecipeItem = new Map();

for (const recipe of recipes) {
  const variant = {
    id: String(recipe.chance),
    label: `${recipe.chance}%`,
    chance: recipe.chance,
    itemLevel: recipe.itemLevel,
    ingredients: recipe.ingredients.map((ingredient) => ({
      id: `l2j-${ingredient.id}`,
      qty: ingredient.qty
    }))
  };

  if (!recipesByProduction.has(recipe.productionId)) recipesByProduction.set(recipe.productionId, []);
  recipesByProduction.get(recipe.productionId).push(variant);

  recipeInfoByRecipeItem.set(recipe.recipeItemId, {
    itemLevel: recipe.itemLevel
  });
}

const generated = [];

for (const numericId of [...relevantIds].sort((a, b) => a - b)) {
  const sourceItem = sourceItems.get(numericId);
  if (!sourceItem) continue;

  const usedAsRecipe = recipeIds.has(numericId);
  const usedAsIngredient = ingredientIds.has(numericId);
  const usedAsProduction = productionIds.has(numericId);
  const classification = classifyItem(sourceItem, usedAsRecipe, usedAsIngredient, usedAsProduction);

  const productionRecipes = recipesByProduction.get(numericId);
  const recipeInfo = usedAsProduction && productionRecipes
    ? {
        productionQty: productionRecipes[0]?.productionQty,
        recipes: productionRecipes.sort((a, b) => a.chance - b.chance || a.itemLevel - b.itemLevel)
      }
    : recipeInfoByRecipeItem.get(numericId);

  if (usedAsRecipe && recipeInfo) {
    classification.itemGrade = undefined;
  }

  generated.push(toGeneratedRecord(sourceItem, classification, recipeInfo));
}

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(
  outputPath,
  `// Generated from .tmp/l2j-server-datapack by scripts/generate-l2j-items.mjs\nexport const l2jGeneratedItems = ${JSON.stringify(generated, null, 2)};\n`
);

const counts = generated.reduce((acc, item) => {
  acc[item.itemType || item.grade] = (acc[item.itemType || item.grade] || 0) + 1;
  return acc;
}, {});

console.log(`generated items: ${generated.length}`);
console.log(JSON.stringify(counts, null, 2));
