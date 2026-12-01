import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, stat, unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import audit from "../src/data/lu4-catalog-audit.json" with { type: "json" };
import recipeAudit from "../src/data/lu4-recipe-audit.json" with { type: "json" };

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL("..", import.meta.url));
const iconDir = join(root, "src/assets/icons");
const excludedResourceIds = new Set([5556, 5557, 5558, 5559, 6701, 8658]);

function isResourceCandidate(entry) {
  return entry.category === "resources"
    && !entry.localId
    && entry.variantKind === "base"
    && !(entry.gameId >= 1674 && entry.gameId <= 1784)
    && !excludedResourceIds.has(entry.gameId);
}

function isEquipmentCandidate(entry) {
  if (!/^[dcba]-(weapon|armor|jewelry)$/.test(entry.category) || entry.localId) return false;
  if (entry.variantKind === "base") return true;
  const isArmorWeightVariant = entry.category.endsWith("-armor") && ["Heavy Armor", "Light Armor", "Robe"].includes(entry.additional);
  if (entry.variantKind === "modified") return isArmorWeightVariant;
  if (entry.variantKind === "foundation") return !entry.additional || isArmorWeightVariant;
  return false;
}

const candidates = audit.items.filter((entry) => (
  isEquipmentCandidate(entry) || isResourceCandidate(entry)
));
const recipeByGameId = new Map(recipeAudit.recipes.map((recipe) => [recipe.recipeGameId, recipe]));
const missingRecipeIconUrls = audit.items
  .filter((entry) => entry.category === "recipes-1-8" && !entry.localId)
  .filter((entry) => {
    const recipe = recipeByGameId.get(entry.gameId);
    return recipe && recipe.result.grade !== "S" && !/\(S-Grade\)/i.test(recipe.result.name);
  })
  .map((entry) => entry.iconUrl);
const missingResultIconUrls = recipeAudit.recipes
  .filter((recipe) => recipe.comparison.status === "missing-result" && recipe.result.grade !== "S" && !/\(S-Grade\)/i.test(recipe.result.name))
  .map((recipe) => recipe.result.iconUrl);
const recipeIngredientIconUrls = recipeAudit.recipes
  .filter((recipe) => recipe.result.grade !== "S" && !/\(S-Grade\)/i.test(recipe.result.name))
  .flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.iconUrl));
const iconUrls = [...new Set([...candidates.map((entry) => entry.iconUrl), ...missingRecipeIconUrls, ...missingResultIconUrls, ...recipeIngredientIconUrls].filter((url) => url && !url.endsWith("/none.png")))];

async function isUsablePng(filePath) {
  try {
    const fileStat = await stat(filePath);
    if (fileStat.size < 8) return false;
    const header = (await readFile(filePath)).subarray(0, 8).toString("hex");
    return header === "89504e470d0a1a0a";
  } catch {
    return false;
  }
}

async function downloadIcon(iconUrl) {
  const fileName = basename(iconUrl);
  const outputPath = join(iconDir, fileName);
  if (await isUsablePng(outputPath)) return "existing";
  if (existsSync(outputPath)) await unlink(outputPath);

  await mkdir(dirname(outputPath), { recursive: true });
  await execFileAsync("curl", [
    "-L",
    "--compressed",
    "--fail",
    "--silent",
    "--show-error",
    "--user-agent",
    "Mozilla/5.0",
    "--output",
    outputPath,
    `https://masterwork.wiki${iconUrl}`
  ]);
  if (!await isUsablePng(outputPath)) {
    await unlink(outputPath).catch(() => {});
    throw new Error(`Invalid PNG: ${iconUrl}`);
  }
  return "downloaded";
}

const queue = [...iconUrls];
const totals = { existing: 0, downloaded: 0, failed: 0 };

async function worker() {
  while (queue.length) {
    const iconUrl = queue.shift();
    try {
      const status = await downloadIcon(iconUrl);
      totals[status] += 1;
      if (status === "downloaded") console.log(`downloaded ${basename(iconUrl)}`);
    } catch (error) {
      totals.failed += 1;
      console.warn(`failed ${iconUrl}: ${error.message}`);
    }
  }
}

await Promise.all(Array.from({ length: 6 }, () => worker()));
console.log(`LU4 icons: ${totals.downloaded} downloaded, ${totals.existing} existing, ${totals.failed} failed`);
if (totals.failed) process.exitCode = 1;
