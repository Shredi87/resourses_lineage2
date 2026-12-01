import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { load } from "cheerio";
import { items } from "../src/items.js";

const baseUrl = "https://masterwork.wiki";
const outputPath = new URL("../src/data/lu4-catalog-audit.json", import.meta.url);
const cacheDir = new URL("../.cache/lu4-wiki/", import.meta.url);
const refresh = process.argv.includes("--refresh");
const gradeFilters = [
  { id: "d", value: 1 },
  { id: "c", value: 2 },
  { id: "b", value: 3 },
  { id: "a", value: 4 }
];
const equipmentFilters = [
  { id: "weapon", value: 0 },
  { id: "armor", value: 1 },
  { id: "jewelry", value: 2 }
];
const localByGameId = new Map(items.filter((item) => item.l2dbId).map((item) => [Number(item.l2dbId), item]));
const workDir = mkdtempSync(join(tmpdir(), "lineage2-lu4-audit-"));
const cookiePath = join(workDir, "cookies.txt");
mkdirSync(cacheDir, { recursive: true });

function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function fetchPage(path, targetName) {
  const targetPath = join(cacheDir.pathname, targetName);
  if (!refresh && existsSync(targetPath)) return readFileSync(targetPath, "utf8");
  execFileSync("curl", [
    "-L",
    "--compressed",
    "--fail",
    "--silent",
    "--show-error",
    "--user-agent",
    "Mozilla/5.0",
    "--cookie-jar",
    cookiePath,
    "--cookie",
    cookiePath,
    "--output",
    targetPath,
    `${baseUrl}${path}`
  ], { stdio: "inherit" });
  return readFileSync(targetPath, "utf8");
}

function getVariantKind(entry) {
  if (/not in use/i.test(entry.name)) return "not-in-use";
  if (/\{pvp\}|\bpvp\b/i.test(entry.name)) return "pvp";
  if (/foundation/i.test(entry.name)) return "foundation";
  if (entry.additional) return "modified";
  return "base";
}

function parseRows(html, category) {
  const $ = load(html);
  return $(".find_items .flex-row").not(".header-row").map((_, row) => {
    const link = $(row).find("a.item-name").first();
    const href = link.attr("href") || "";
    const gameId = Number(href.match(/\/item\/(\d+)/)?.[1]);
    if (!gameId) return null;

    const nameNode = link.find(".item-name__content").first().clone();
    nameNode.find(".item-name__additional, .item-grade").remove();
    const local = localByGameId.get(gameId);
    const cells = $(row).children(".flex-cell");
    const entry = {
      gameId,
      name: normalizeText(nameNode.text()),
      additional: normalizeText(link.find(".item-name__additional").first().text()),
      grade: normalizeText(link.find(".item-grade").first().text()),
      category,
      subtype: normalizeText(cells.eq(1).text()),
      wikiPath: href,
      iconUrl: link.find("img").first().attr("src") || null,
      localId: local?.id || null,
      localName: local?.name || null
    };
    return { ...entry, variantKind: getVariantKind(entry) };
  }).get().filter(Boolean);
}

function buildSearchPath(params, page, searchType = "0") {
  const query = new URLSearchParams({
    "Search[search_type]": searchType,
    ...params,
    per_page: "100",
    page: String(page)
  });
  return `/lu4/search/result?${query}`;
}

function fetchCatalogSection(id, params, searchType = "0") {
  const rows = [];
  for (let page = 1; page <= 100; page += 1) {
    const html = fetchPage(buildSearchPath(params, page, searchType), `${id}-${page}.html`);
    const pageRows = parseRows(html, id);
    rows.push(...pageRows);
    if (pageRows.length < 100) break;
  }
  return rows;
}

try {
  const catalog = [];
  for (const grade of gradeFilters) {
    for (const type of equipmentFilters) {
      const id = `${grade.id}-${type.id}`;
      const rows = fetchCatalogSection(id, {
        "Search[item_crystal_type]": String(grade.value),
        "Search[item_type]": String(type.value)
      });
      catalog.push(...rows);
      console.log(`${id}: ${rows.length}`);
    }
  }

  const resources = fetchCatalogSection("resources", {
    "Search[item_crystal_type]": "0",
    "Search[item_type]": "5",
    "Search[item_subtype]": "6"
  });
  catalog.push(...resources);
  console.log(`resources: ${resources.length}`);

  const recipes = fetchCatalogSection("recipes-1-8", {
    "Search[recipe_level_min]": "1",
    "Search[recipe_level_max]": "8"
  }, "3");
  catalog.push(...recipes);
  console.log(`recipes-1-8: ${recipes.length}`);

  const deduplicated = [...new Map(catalog.map((entry) => [entry.gameId, entry])).values()];
  const report = {
    source: "https://masterwork.wiki/lu4/main",
    fetchedAt: new Date().toISOString(),
    scope: "LU4 equipment D-A and ungraded materials",
    counts: {
      total: deduplicated.length,
      matched: deduplicated.filter((entry) => entry.localId).length,
      unmatched: deduplicated.filter((entry) => !entry.localId).length,
      unmatchedBase: deduplicated.filter((entry) => !entry.localId && entry.variantKind === "base").length,
      variants: Object.fromEntries(["base", "modified", "foundation", "pvp", "not-in-use"].map((kind) => [
        kind,
        deduplicated.filter((entry) => entry.variantKind === kind).length
      ]))
    },
    items: deduplicated.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.gameId - b.gameId)
  };

  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Saved ${report.counts.total} entries to ${outputPath.pathname}`);
  console.log(`Matched: ${report.counts.matched}; unmatched: ${report.counts.unmatched}`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
