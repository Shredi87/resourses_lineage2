import {
  armorWeightOrder,
  chronicles,
  getArmorWeight,
  getEquipmentGrade,
  getEquipmentType,
  getItemById,
  getResourceCategory,
  gradeOrder,
  itemGradeOrder
} from "./items.js";
import { getTranslator } from "./i18n.js";
import { createEmptyMarket } from "./storage.js";
import { resolveRulesetItemId, rulesetItemAliases } from "./rulesets.js";

export const tabs = ["sell", "buy"];
export const contentTabs = ["materials", "equipment"];
export const entrySortOptions = ["default", "priceAsc", "priceDesc", "qtyDesc"];
export const addServerProfileOption = "__add_server_profile__";
export const defaultServerProfile = {
  id: "default",
  name: "Profile 1",
  rulesetId: "vanilla",
  chronicleId: "interlude",
  market: createEmptyMarket()
};
export const materialGroups = [
  ["resources", "resourcesGroup"],
  ["currency-stones", "currencyStonesGroup"],
  ["crystals-gemstones", "crystalsGemstonesGroup"],
  ["shots", "shotsGroup"],
  ["enchant-scrolls", "enchantScrollsGroup"],
  ["books", "booksGroup"],
  ["parts", "partsGroup"],
  ["accessory-parts", "accessoryPartsGroup"],
  ["recipes", "recipesGroup"],
  ["custom", "customMaterialsGroup"]
];
export const gradeTitleKeys = {
  ng: "ngGradeGroup",
  d: "dGradeGroup",
  c: "cGradeGroup",
  b: "bGradeGroup",
  a: "aGradeGroup",
  s: "sGradeGroup",
  s80: "s80GradeGroup",
  s84: "s84GradeGroup"
};
export const typeTitleKeys = {
  weapon: "weaponType",
  armor: "armorType",
  jewelry: "jewelryType",
  accessory: "accessoryType"
};

export const numberFormat = new Intl.NumberFormat("ru-RU");

const resourceSortOrder = ["simple", "compound", "complex"];

export function createId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function normalizeServerProfiles(initialState) {
  if (Array.isArray(initialState?.serverProfiles) && initialState.serverProfiles.length) {
    return initialState.serverProfiles.map((profile) => {
      const rulesetId = profile.rulesetId || initialState?.rulesetId || "vanilla";
      return {
        id: profile.id || createId(),
        name: profile.name || "Profile",
        rulesetId,
        chronicleId: profile.chronicleId || initialState?.chronicleId || "interlude",
        market: migrateRulesetMarket(profile.market, rulesetId)
      };
    });
  }

  const rulesetId = initialState?.rulesetId || defaultServerProfile.rulesetId;
  return [{
    ...defaultServerProfile,
    rulesetId,
    chronicleId: initialState?.chronicleId || defaultServerProfile.chronicleId,
    market: migrateRulesetMarket(initialState?.market, rulesetId)
  }];
}

export function syncServerProfiles(profiles, activeServerId, market, rulesetId, chronicleId) {
  return profiles.map((profile) => (
    profile.id === activeServerId ? { ...profile, market, rulesetId, chronicleId } : profile
  ));
}

export function normalizeMarket(market) {
  const emptyMarket = createEmptyMarket();
  return {
    ...emptyMarket,
    ...market,
    sell: market?.sell || emptyMarket.sell,
    buy: market?.buy || emptyMarket.buy,
    customItems: Array.isArray(market?.customItems) ? market.customItems.map(normalizeCustomItem) : []
  };
}

function mergeAliasedEntries(existingEntries, legacyEntries) {
  const merged = [...existingEntries];
  const entryIds = new Set(existingEntries.map((entry) => entry?.id).filter(Boolean));
  for (const entry of legacyEntries) {
    if (entry?.id && entryIds.has(entry.id)) continue;
    merged.push(entry);
    if (entry?.id) entryIds.add(entry.id);
  }
  return merged;
}

export function migrateRulesetMarket(market, rulesetId) {
  const normalized = normalizeMarket(market);
  const aliases = rulesetItemAliases[rulesetId];
  if (!aliases) return normalized;

  const migrateMode = (records) => {
    const migrated = { ...records };
    for (const [legacyId, officialId] of Object.entries(aliases)) {
      const legacyEntries = migrated[legacyId];
      if (!Array.isArray(legacyEntries)) continue;
      migrated[officialId] = mergeAliasedEntries(migrated[officialId] || [], legacyEntries);
      delete migrated[legacyId];
    }
    return migrated;
  };

  return {
    ...normalized,
    sell: migrateMode(normalized.sell),
    buy: migrateMode(normalized.buy)
  };
}

export function migrateRulesetSelectedId(itemId, rulesetId) {
  return resolveRulesetItemId(itemId, rulesetId);
}

export function normalizeCustomItem(item) {
  return {
    id: item.id || `custom-${createId()}`,
    name: item.name || "Custom item",
    grade: "custom",
    icon: item.icon || "resource",
    materialGroup: "custom",
    chronicles: chronicles.map((chronicle) => chronicle.id),
    custom: true
  };
}

export function getEntries(market, mode, itemId) {
  return market[mode]?.[itemId] || [];
}

export function getStats(entries) {
  const prices = entries.map((entry) => Number(entry.price)).filter((price) => Number.isFinite(price) && price > 0);
  if (!prices.length) return null;

  const total = prices.reduce((sum, price) => sum + price, 0);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    avg: Math.round(total / prices.length),
    count: prices.length
  };
}

export function sortMarketEntries(entries, mode, sortMode = "default") {
  return [...entries].sort((a, b) => {
    const newestDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortMode === "priceAsc") return Number(a.price) - Number(b.price) || newestDiff;
    if (sortMode === "priceDesc") return Number(b.price) - Number(a.price) || newestDiff;
    if (sortMode === "qtyDesc") return Number(b.qty) - Number(a.qty) || newestDiff;
    const priceDiff = mode === "buy" ? Number(b.price) - Number(a.price) : Number(a.price) - Number(b.price);
    return priceDiff || newestDiff;
  });
}

export function mergeImportedMarket(currentMarket, importedMarket, includeCustomNotes) {
  const normalizedCurrent = normalizeMarket(currentMarket);
  const normalizedImported = normalizeMarket(importedMarket);
  return {
    ...normalizedImported,
    customItems: includeCustomNotes ? normalizedImported.customItems : normalizedCurrent.customItems
  };
}

export function formatPrice(value, t = getTranslator("ru")) {
  if (!Number.isFinite(value)) return t("noData");
  return numberFormat.format(Math.round(value));
}

export function getSortRank(item) {
  const category = getResourceCategory(item);
  if (category) return resourceSortOrder.indexOf(category);
  return resourceSortOrder.length + gradeOrder.indexOf(item.grade);
}

export function inferItemGrade(item) {
  if (!item) return null;
  if (item.itemGrade) return item.itemGrade;

  const normalized = `${item.id} ${item.name}`.toLowerCase();
  if (/\bs84\b|grade\s*s84/.test(normalized)) return "s84";
  if (/\bs80\b|grade\s*s80/.test(normalized)) return "s80";
  if (/(^|[-:\s])s($|[-:\s])|grade\s*s\b/.test(normalized)) return "s";
  if (/(^|[-:\s])a($|[-:\s])|grade\s*a\b/.test(normalized)) return "a";
  if (/(^|[-:\s])b($|[-:\s])|grade\s*b\b/.test(normalized)) return "b";
  if (/(^|[-:\s])c($|[-:\s])|grade\s*c\b/.test(normalized)) return "c";
  if (/(^|[-:\s])d($|[-:\s])|grade\s*d\b/.test(normalized)) return "d";
  if (/\bng\b|no\s*grade/.test(normalized)) return "ng";
  return null;
}

export function getGradeRank(item) {
  const grade = inferItemGrade(item) || getEquipmentGrade(item);
  const rank = itemGradeOrder.indexOf(grade);
  return rank === -1 ? itemGradeOrder.length : rank;
}

export function sortMarketItems(a, b) {
  if (a.itemType === "recipe" || b.itemType === "recipe") {
    const levelDiff = (a.itemLevel || 0) - (b.itemLevel || 0);
    if (levelDiff) return levelDiff;
  }
  const gradeDiff = getGradeRank(a) - getGradeRank(b);
  return gradeDiff || a.name.localeCompare(b.name);
}

function getCrystalGemstoneTypeRank(item) {
  if (item.id.includes("crystal")) return 0;
  if (item.id.includes("gemstone")) return 1;
  return 2;
}

export function sortCrystalGemstoneItems(a, b) {
  const typeDiff = getCrystalGemstoneTypeRank(a) - getCrystalGemstoneTypeRank(b);
  if (typeDiff) return typeDiff;
  const gradeDiff = getGradeRank(a) - getGradeRank(b);
  return gradeDiff || a.name.localeCompare(b.name);
}

function getEnhancementTypeRank(item) {
  if (item.itemType === "enchant-scroll") return 0;
  if (item.itemType === "life-stone") return 1;
  return 2;
}

export function sortEnhancementItems(a, b) {
  const typeDiff = getEnhancementTypeRank(a) - getEnhancementTypeRank(b);
  if (typeDiff) return typeDiff;
  if (a.itemType === "life-stone" || b.itemType === "life-stone") {
    const levelDiff = (a.itemLevel || 0) - (b.itemLevel || 0);
    if (levelDiff) return levelDiff;
    const qualityDiff = (a.qualityRank || 0) - (b.qualityRank || 0);
    if (qualityDiff) return qualityDiff;
  }
  return sortMarketItems(a, b);
}

export function sortBookItems(a, b) {
  const rankDiff = (a.bookRank || 0) - (b.bookRank || 0);
  if (rankDiff) return rankDiff;
  const levelDiff = (a.itemLevel || 0) - (b.itemLevel || 0);
  if (levelDiff) return levelDiff;
  return a.name.localeCompare(b.name);
}

export function sortEquipmentItems(a, b) {
  const type = getEquipmentType(a);
  if (type === "armor") {
    const armorDiff = armorWeightOrder.indexOf(getArmorWeight(a)) - armorWeightOrder.indexOf(getArmorWeight(b));
    if (armorDiff) return armorDiff;
  }
  return a.name.localeCompare(b.name);
}

export function getRecipeVariants(item) {
  if (!item) return [];
  if (item.recipes?.length) return item.recipes;
  if (item.recipe) return [{ id: "default", label: "100%", chance: 100, ingredients: item.recipe }];
  return [];
}

export function getActiveRecipe(item, index = 0) {
  return getRecipeVariants(item)[index]?.ingredients || null;
}

export function calculateCraftCost(item, market, mode, variant, visited = new Set(), itemLookup = getItemById) {
  const recipe = getActiveRecipe(item);
  return calculateCraftCostWithRecipe(item, recipe, market, mode, variant, visited, itemLookup);
}

export function calculateCraftCostWithRecipe(item, recipe, market, mode, variant, visited = new Set(), itemLookup = getItemById) {
  if (!recipe || visited.has(item.id)) return null;
  const nextVisited = new Set(visited);
  nextVisited.add(item.id);

  let total = 0;
  const rows = [];

  for (const part of recipe) {
    const partItem = itemLookup(part.id);
    const partStats = getStats(getEntries(market, mode, part.id));
    let unitPrice = partItem?.fixedPrice ?? partStats?.[variant];
    let source = Number.isFinite(partItem?.fixedPrice) ? "фиксированная цена" : "рынок";

    if (!Number.isFinite(unitPrice)) {
      const nested = calculateCraftCost(partItem, market, mode, variant, nextVisited, itemLookup);
      if (nested) {
        unitPrice = nested.unitTotal ?? nested.total;
        source = "сборка";
      }
    }

    if (!Number.isFinite(unitPrice)) {
      rows.push({ ...part, item: partItem, missing: true, source });
      continue;
    }

    const lineTotal = unitPrice * part.qty;
    total += lineTotal;
    rows.push({ ...part, item: partItem, unitPrice, lineTotal, source });
  }

  if (rows.some((row) => row.missing)) return null;
  const outputQty = item.craftOutputQty || 1;
  return { total, unitTotal: total / outputQty, outputQty, rows };
}
