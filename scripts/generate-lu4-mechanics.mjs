import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import { items } from "../src/items.js";
import { lu4CatalogItems } from "../src/generated/lu4-items.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = path.join(rootDir, ".cache", "lu4-wiki");
const outputPath = path.join(rootDir, "src", "generated", "lu4-mechanics.js");
const verifiedAt = new Date().toISOString().slice(0, 10);

const sources = {
  setBonuses: {
    file: "article-558-cba-grade-sets-upgrades.html",
    url: "https://masterwork.wiki/lu4/posts/post/558-cba-grade-sets-upgrades"
  },
  foundationBonuses: {
    file: "article-555-masterwork-item-bonuses.html",
    url: "https://masterwork.wiki/lu4/posts/post/555-masterwork-item-bonuses"
  },
  unsealing: {
    file: "article-616-unsealing-cost.html",
    url: "https://masterwork.wiki/lu4/posts/post/616-unsealing-cost"
  }
};

const catalog = [...items, ...lu4CatalogItems];
const idsByGameId = new Map();
const idsByName = new Map();

for (const item of catalog) {
  if (Number.isFinite(item.l2dbId)) {
    const matches = idsByGameId.get(item.l2dbId) || [];
    matches.push(item.id);
    idsByGameId.set(item.l2dbId, matches);
  }
  const key = normalizeName(item.name);
  const matches = idsByName.get(key) || [];
  matches.push(item.id);
  idsByName.set(key, matches);
}

// Adena is an LU4 overlay addition, so it is not part of the base catalog imported above.
idsByGameId.set(57, ["adena"]);

const patches = new Map();
const diagnostics = [];

function loadSource(source) {
  const filePath = path.join(cacheDir, source.file);
  if (!fs.existsSync(filePath)) throw new Error(`Missing cached LU4 article: ${filePath}`);
  return cheerio.load(fs.readFileSync(filePath, "utf8"));
}

function normalizeText(value) {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();
}

function normalizeRichText($, element) {
  const clone = $(element).clone();
  clone.find("br").replaceWith("; ");
  return normalizeText(clone.text()).replace(/;\s*;/g, ";");
}

function normalizeName(value) {
  return normalizeText(value)
    .replace(/\s+(NG|D|C|B|A|S)$/i, "")
    .replace(/\s+Foundation$/i, "")
    .toLowerCase();
}

function gameIdFromHref(href) {
  const match = href?.match(/\/item\/(\d+)(?:-|$)/);
  return match ? Number(match[1]) : null;
}

function addPatch(itemId, values, sourceUrl) {
  const previous = patches.get(itemId) || { id: itemId };
  patches.set(itemId, {
    ...previous,
    ...values,
    mechanicsSources: [...new Set([...(previous.mechanicsSources || []), sourceUrl])],
    mechanicsVerifiedAt: verifiedAt
  });
}

function addPatchByGameId(gameId, values, sourceUrl, context) {
  const itemIds = idsByGameId.get(gameId) || [];
  if (!itemIds.length) {
    diagnostics.push(`No local item for game ID ${gameId} (${context})`);
    return;
  }
  for (const itemId of itemIds) addPatch(itemId, values, sourceUrl);
}

function parseSetBonuses() {
  const source = sources.setBonuses;
  const $ = loadSource(source);

  $("table").each((tableIndex, table) => {
    $(table).find("tbody > tr").each((_, row) => {
      const cells = $(row).find(":scope > td");
      if (cells.length < 2) return;
      const bonus = normalizeRichText($, cells.eq(1));
      if (!bonus) return;

      if (tableIndex === 0) {
        // C-grade rows enumerate the set pieces instead of linking to a set page.
        cells.eq(0).find('a[href*="/item/"]').each((__, link) => {
          const gameId = gameIdFromHref($(link).attr("href"));
          if (gameId) addPatchByGameId(gameId, { setBonus: bonus }, source.url, "C-grade set bonus");
        });
        return;
      }

      const setName = normalizeText(cells.eq(0).find("a").first().text()).replace(/\s+(B|A)$/i, "");
      const names = [setName, `Sealed ${setName}`];
      let matched = false;
      for (const name of names) {
        for (const itemId of idsByName.get(normalizeName(name)) || []) {
          addPatch(itemId, { setBonus: bonus }, source.url);
          matched = true;
        }
      }
      if (!matched) diagnostics.push(`No local item for set bonus: ${setName}`);
    });
  });
}

function parseFoundationBonuses() {
  const source = sources.foundationBonuses;
  const $ = loadSource(source);

  $("table tbody > tr").each((_, row) => {
    const cells = $(row).find(":scope > td");
    if (cells.length < 2) return;
    const itemLink = cells.eq(0).find('a[href*="/item/"]').first();
    const gameId = gameIdFromHref(itemLink.attr("href"));
    const bonus = normalizeRichText($, cells.eq(1).find(".itemdesc-post__description").first().length
      ? cells.eq(1).find(".itemdesc-post__description").first()
      : cells.eq(1));
    if (!gameId || !bonus) return;
    addPatchByGameId(gameId, { foundationBonus: bonus }, source.url, "Foundation bonus");
  });
}

function parseCellItems($, cell) {
  return cell.find('a[href*="/item/"]').map((_, link) => {
    const gameId = gameIdFromHref($(link).attr("href"));
    let quantityText = "";
    let sibling = link.nextSibling;
    while (sibling && sibling.name !== "br") {
      quantityText += sibling.type === "text" ? sibling.data : $(sibling).text();
      sibling = sibling.nextSibling;
    }
    const quantityMatch = normalizeText(quantityText).match(/x\s*([\d ]+)/i);
    return {
      gameId,
      quantity: quantityMatch ? Number(quantityMatch[1].replace(/\s/g, "")) : null
    };
  }).get().filter((item) => item.gameId);
}

function localIdForGameId(gameId, context) {
  const itemId = idsByGameId.get(gameId)?.[0];
  if (!itemId) diagnostics.push(`No local item for game ID ${gameId} (${context})`);
  return itemId;
}

function parseUnsealing() {
  const source = sources.unsealing;
  const $ = loadSource(source);

  $("table tbody > tr").each((_, row) => {
    const cells = $(row).find(":scope > td");
    if (cells.length < 3) return;
    const targets = parseCellItems($, cells.eq(0));

    [
      { cell: cells.eq(1), target: targets[0], kind: "standard" },
      { cell: cells.eq(2), target: targets[1], kind: "foundation" }
    ].forEach(({ cell, target, kind }) => {
      const cellItems = parseCellItems($, cell);
      const sourceItem = cellItems[0];
      if (!sourceItem || !target) return;
      const sourceId = localIdForGameId(sourceItem.gameId, `${kind} unsealing source`);
      const targetId = localIdForGameId(target.gameId, `${kind} unsealing target`);
      const ingredients = cellItems.slice(1).map(({ gameId, quantity }) => ({
        id: localIdForGameId(gameId, `${kind} unsealing ingredient`),
        qty: quantity
      })).filter((ingredient) => ingredient.id && Number.isFinite(ingredient.qty));
      if (!sourceId || !targetId || !ingredients.length) return;

      addPatch(sourceId, {
        unsealingOptions: [{ kind, targetId, ingredients, sourceUrl: source.url }]
      }, source.url);
    });
  });
}

parseSetBonuses();
parseFoundationBonuses();
parseUnsealing();

const generated = [...patches.values()].sort((a, b) => a.id.localeCompare(b.id));
const output = `// Generated by scripts/generate-lu4-mechanics.mjs. Do not edit manually.\nexport const lu4MechanicsPatches = ${JSON.stringify(generated, null, 2)};\n`;
fs.writeFileSync(outputPath, output);

const counts = {
  patches: generated.length,
  setBonuses: generated.filter((patch) => patch.setBonus).length,
  foundationBonuses: generated.filter((patch) => patch.foundationBonus).length,
  unsealingOptions: generated.reduce((sum, patch) => sum + (patch.unsealingOptions?.length || 0), 0),
  diagnostics: diagnostics.length
};
console.log(JSON.stringify(counts, null, 2));
if (diagnostics.length) console.log(diagnostics.join("\n"));
