import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import report from "../src/data/lu4-recipe-audit.json" with { type: "json" };
import { items } from "../src/items.js";
import { resolveRulesetItems } from "../src/rulesets.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const outputPath = `${root}/src/generated/lu4-recipe-patches.js`;
const resolvedItems = resolveRulesetItems(items, "lu4");
const byGameId = new Map(resolvedItems.filter((item) => item.l2dbId).map((item) => [Number(item.l2dbId), item]));
const targetResultIds = new Set(report.recipes
  .filter((recipe) => recipe.result.grade !== "S" && byGameId.has(recipe.result.gameId))
  .map((recipe) => recipe.result.gameId));

const grouped = new Map();
for (const recipe of report.recipes) {
  if (!targetResultIds.has(recipe.result.gameId)) continue;
  const resultItem = byGameId.get(recipe.result.gameId);
  if (!resultItem) throw new Error(`Missing result item ${recipe.result.gameId}: ${recipe.result.name}`);

  const ingredients = recipe.ingredients.map((part) => {
    const ingredientItem = byGameId.get(part.gameId);
    if (!ingredientItem) throw new Error(`Missing ingredient ${part.gameId}: ${part.name}`);
    return { id: ingredientItem.id, qty: part.qty };
  });
  const variants = grouped.get(resultItem.id) || [];
  variants.push({
    id: String(recipe.chance),
    label: `${recipe.chance}%`,
    chance: recipe.chance,
    itemLevel: recipe.level,
    ingredients,
    sourceUrl: recipe.sourceUrl
  });
  grouped.set(resultItem.id, variants);
}

const patches = [...grouped.entries()].map(([id, recipes]) => ({
  id,
  recipes: recipes.sort((a, b) => a.chance - b.chance),
  rulesetSource: {
    scope: "lu4",
    sourceUrl: recipes[0].sourceUrl,
    verifiedAt: report.fetchedAt.slice(0, 10)
  }
}));

writeFileSync(outputPath, `export const lu4RecipePatches = ${JSON.stringify(patches, null, 2)};\n`);
console.log(`Generated ${patches.length} LU4 item patches with ${patches.reduce((sum, patch) => sum + patch.recipes.length, 0)} recipe variants.`);
