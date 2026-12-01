import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { load } from "cheerio";
import catalogAudit from "../src/data/lu4-catalog-audit.json" with { type: "json" };
import { items } from "../src/items.js";
import { getRecipeVariants } from "../src/market-utils.js";
import { resolveRulesetItems } from "../src/rulesets.js";

const execFileAsync = promisify(execFile);
const root = new URL("..", import.meta.url).pathname;
const cacheDir = join(root, ".cache/lu4-wiki");
const outputPath = join(root, "src/data/lu4-recipe-audit.json");
const workDir = mkdtempSync(join(tmpdir(), "lineage2-lu4-recipes-"));
const cookiePath = join(workDir, "cookies.txt");
const bootstrapPath = join(workDir, "bootstrap.html");
const refresh = process.argv.includes("--refresh");
const recipes = catalogAudit.items.filter((entry) => entry.category === "recipes-1-8");
const resolvedItems = resolveRulesetItems(items, "lu4");
const byId = new Map(resolvedItems.map((item) => [item.id, item]));
const byGameId = new Map(resolvedItems.filter((item) => item.l2dbId).map((item) => [Number(item.l2dbId), item]));

function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function isRecipeHtml(html) {
  return html.includes("recipe_content") && !html.includes("Browser check");
}

async function curl(args) {
  await execFileAsync("curl", [
    "-L",
    "--compressed",
    "--fail",
    "--silent",
    "--show-error",
    "--user-agent",
    "Mozilla/5.0",
    ...args
  ]);
}

async function bootstrapSession() {
  await curl([
    "--cookie-jar", cookiePath,
    "--cookie", cookiePath,
    "--output", bootstrapPath,
    "https://masterwork.wiki/lu4/item/6920"
  ]);
}

async function downloadRecipe(entry) {
  const filePath = join(cacheDir, `item-${entry.gameId}.html`);
  if (!refresh && existsSync(filePath) && isRecipeHtml(readFileSync(filePath, "utf8"))) return false;
  await curl([
    "--cookie", cookiePath,
    "--output", filePath,
    `https://masterwork.wiki${entry.wikiPath}`
  ]);
  const html = readFileSync(filePath, "utf8");
  if (!isRecipeHtml(html)) throw new Error(`Recipe payload unavailable for ${entry.gameId}`);
  return true;
}

function parseGameId(href) {
  return Number((href || "").match(/\/item\/(\d+)/)?.[1]) || null;
}

function parseRecipe(entry) {
  const html = readFileSync(join(cacheDir, `item-${entry.gameId}.html`), "utf8");
  const $ = load(html);
  const rootAccordions = $(".recipe_content > div").first().children("div").children(".accordion");
  const ingredients = rootAccordions.map((_, accordion) => {
    const header = $(accordion).children(".accordion-item").children(".accordion-header");
    const link = header.find("a.item-name").first();
    return {
      gameId: parseGameId(link.attr("href")),
      name: normalizeText(link.find(".item-name__class-1").first().text()),
      iconUrl: link.find("img").first().attr("src") || null,
      qty: Number(normalizeText(header.find(".material-amount").first().text()).replace(/\s/g, ""))
    };
  }).get().filter((part) => part.gameId && Number.isFinite(part.qty));

  const statLines = $(".recipe_result .stat_line");
  function getStat(name) {
    const line = statLines.filter((_, element) => normalizeText($(element).find(".stat_name").text()) === name).first();
    return normalizeText(line.find(".stat_value").text() || line.children("span").first().text());
  }
  const resultLine = statLines.filter((_, element) => normalizeText($(element).find(".stat_name").text()) === "Result").first();
  const resultLink = resultLine.find("a.item-name").first();
  const resultText = normalizeText(resultLink.find(".item-name__content").first().text());
  return {
    recipeGameId: entry.gameId,
    recipeName: entry.name,
    sourceUrl: `https://masterwork.wiki${entry.wikiPath}`,
    level: Number(getStat("Level")) || null,
    chance: Number(getStat("Success Rate").replace("%", "")) || null,
    result: {
      gameId: parseGameId(resultLink.attr("href")),
      name: normalizeText(resultLink.find(".item-name__class-1").first().text()),
      grade: normalizeText(resultLink.find(".item-grade").first().text()),
      iconUrl: resultLink.find("img").first().attr("src") || null,
      outputQty: Number((resultText.match(/\(([\d\s]+)\s+pcs\.\)/i)?.[1] || "").replace(/\s/g, "")) || 1
    },
    ingredients
  };
}

function recipeSignature(parts, mapPart) {
  return parts
    .map(mapPart)
    .filter(Boolean)
    .sort((a, b) => a.gameId - b.gameId || a.qty - b.qty)
    .map((part) => `${part.gameId}:${part.qty}`)
    .join("|");
}

function compareRecipe(official) {
  const resultItem = byGameId.get(official.result.gameId);
  if (!resultItem) return { status: "missing-result", localItemId: null, localVariants: [] };
  const variants = getRecipeVariants(resultItem);
  if (!variants.length) return { status: "missing-local-recipe", localItemId: resultItem.id, localVariants: [] };

  const officialSignature = recipeSignature(official.ingredients, (part) => ({ gameId: part.gameId, qty: part.qty }));
  const localVariants = variants.map((variant) => ({
    id: variant.id,
    chance: variant.chance,
    signature: recipeSignature(variant.ingredients, (part) => {
      const item = byId.get(part.id);
      return item?.l2dbId ? { gameId: Number(item.l2dbId), qty: Number(part.qty) } : null;
    })
  }));
  const matchingVariant = localVariants.find((variant) => variant.signature === officialSignature);
  return {
    status: matchingVariant ? "match" : "different",
    localItemId: resultItem.id,
    matchingVariantId: matchingVariant?.id || null,
    localVariants
  };
}

try {
  const queue = [...recipes];
  const needsDownload = recipes.some((entry) => {
    const filePath = join(cacheDir, `item-${entry.gameId}.html`);
    return refresh || !existsSync(filePath) || !isRecipeHtml(readFileSync(filePath, "utf8"));
  });
  if (needsDownload) await bootstrapSession();
  let downloaded = 0;
  let completed = 0;

  async function worker() {
    while (queue.length) {
      const entry = queue.shift();
      if (await downloadRecipe(entry)) downloaded += 1;
      completed += 1;
      if (completed % 25 === 0 || completed === recipes.length) console.log(`recipes: ${completed}/${recipes.length}`);
    }
  }

  await Promise.all(Array.from({ length: 6 }, () => worker()));
  const parsed = recipes.map(parseRecipe).map((recipe) => ({ ...recipe, comparison: compareRecipe(recipe) }));
  const statuses = Object.fromEntries(["match", "different", "missing-result", "missing-local-recipe"].map((status) => [
    status,
    parsed.filter((recipe) => recipe.comparison.status === status).length
  ]));
  const report = {
    source: "https://masterwork.wiki/lu4/main",
    fetchedAt: new Date().toISOString(),
    scope: "LU4 recipes levels 1-8",
    counts: { total: parsed.length, downloaded, ...statuses },
    recipes: parsed
  };
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report.counts, null, 2));
  console.log(`Saved ${outputPath}`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
