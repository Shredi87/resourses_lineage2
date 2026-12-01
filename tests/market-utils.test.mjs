import test from "node:test";
import assert from "node:assert/strict";
import { getItemById, getResourceCategory } from "../src/items.js";
import {
  calculateCraftCost,
  calculateCraftCostWithRecipe,
  getStats,
  mergeImportedMarket,
  migrateRulesetMarket,
  sortMarketEntries
} from "../src/market-utils.js";
import { items } from "../src/items.js";
import { getRulesetWikiUrl, resolveRulesetItems } from "../src/rulesets.js";

test("market statistics ignore invalid prices", () => {
  assert.deepEqual(getStats([
    { price: 100 },
    { price: "300" },
    { price: 0 },
    { price: "invalid" }
  ]), { min: 100, max: 300, avg: 200, count: 2 });
});

test("default sell sorting puts the cheapest offer first", () => {
  const entries = [
    { id: "high", price: 300, qty: 1, createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "low", price: 100, qty: 1, createdAt: "2026-01-02T00:00:00.000Z" }
  ];
  assert.deepEqual(sortMarketEntries(entries, "sell").map((entry) => entry.id), ["low", "high"]);
});

test("default buy sorting puts the highest bid first", () => {
  const entries = [
    { id: "low", price: 100, qty: 1, createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "high", price: 300, qty: 1, createdAt: "2026-01-02T00:00:00.000Z" }
  ];
  assert.deepEqual(sortMarketEntries(entries, "buy").map((entry) => entry.id), ["high", "low"]);
});

test("craft cost uses market prices for ingredients", () => {
  const braidedHemp = getItemById("braided-hemp");
  const market = {
    sell: { stem: [{ price: 10 }, { price: 20 }] },
    buy: {},
    customItems: []
  };
  assert.equal(calculateCraftCost(braidedHemp, market, "sell", "min").total, 50);
  assert.equal(calculateCraftCost(braidedHemp, market, "sell", "max").total, 100);
});

test("shot craft cost exposes cost per produced shot", () => {
  const soulshot = getItemById("soulshot-d");
  const market = {
    sell: {
      "soul-ore": [{ price: 100 }],
      "crystal-d": [{ price: 200 }]
    },
    buy: {},
    customItems: []
  };
  const cost = calculateCraftCost(soulshot, market, "sell", "min");
  assert.equal(cost.total, 1500);
  assert.equal(cost.outputQty, 468);
  assert.equal(cost.unitTotal, 1500 / 468);
});

test("import can exclude incoming custom notes without deleting current notes", () => {
  const current = { sell: {}, buy: {}, customItems: [{ id: "custom-current", name: "Current" }] };
  const imported = {
    sell: { "animal-bone": [{ price: 100 }] },
    buy: {},
    customItems: [{ id: "custom-imported", name: "Imported" }]
  };
  const result = mergeImportedMarket(current, imported, false);
  assert.equal(result.sell["animal-bone"][0].price, 100);
  assert.deepEqual(result.customItems.map((item) => item.id), ["custom-current"]);
});

test("LU4 market migration merges legacy item records into official IDs", () => {
  const sharedEntry = { id: "shared", price: 100, qty: 1 };
  const migrated = migrateRulesetMarket({
    sell: {
      "tallum-plate-armor": [sharedEntry, { id: "legacy-only", price: 200, qty: 2 }],
      "lu4-2382": [sharedEntry, { id: "official-only", price: 300, qty: 3 }]
    },
    buy: { "tallum-plate-armor-part": [{ id: "part", price: 10, qty: 4 }] },
    customItems: []
  }, "lu4");

  assert.deepEqual(migrated.sell["lu4-2382"].map((entry) => entry.id), ["shared", "official-only", "legacy-only"]);
  assert.equal(migrated.sell["tallum-plate-armor"], undefined);
  assert.equal(migrated.buy["lu4-5521"][0].id, "part");
  assert.equal(migrated.buy["tallum-plate-armor-part"], undefined);
});

test("legacy IDs are not migrated outside LU4 profiles", () => {
  const market = { sell: { "tallum-plate-armor": [{ id: "legacy", price: 100, qty: 1 }] }, buy: {}, customItems: [] };
  assert.equal(migrateRulesetMarket(market, "vanilla").sell["tallum-plate-armor"][0].id, "legacy");
  assert.equal(migrateRulesetMarket(market, "eternal").sell["tallum-plate-armor"][0].id, "legacy");
});

test("Masterwork rulesets replace level-based life stones with server variants", () => {
  const vanillaLifeStones = resolveRulesetItems(items, "vanilla").filter((item) => item.itemType === "life-stone");
  const lu4LifeStones = resolveRulesetItems(items, "lu4").filter((item) => item.itemType === "life-stone");
  const eternalLifeStones = resolveRulesetItems(items, "eternal").filter((item) => item.itemType === "life-stone");

  assert.equal(vanillaLifeStones.length, 40);
  assert.equal(lu4LifeStones.length, 5);
  assert.equal(eternalLifeStones.length, 5);
  assert.ok(lu4LifeStones.every((item) => !item.itemLevel));
  assert.ok(lu4LifeStones.every((item) => item.rulesetSource?.sourceUrl));
});

test("custom rulesets link to their own project wiki", () => {
  const stem = getItemById("stem");
  assert.equal(getRulesetWikiUrl(stem, "lu4"), "https://masterwork.wiki/lu4/item/1864");
  assert.equal(getRulesetWikiUrl(stem, "eternal"), "https://masterwork.wiki/eternal/item/1864");
  assert.equal(getRulesetWikiUrl(stem, "vanilla"), null);
  assert.equal(getRulesetWikiUrl({ id: "custom-note" }, "lu4"), null);
});

test("LU4 catalog equipment stays isolated from vanilla and Eternal", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const vanillaItems = resolveRulesetItems(items, "vanilla");
  const eternalItems = resolveRulesetItems(items, "eternal");
  const lu4Armor = lu4Items.find((item) => item.id === "lu4-374");

  assert.equal(lu4Armor?.name, "Armor of Nightmare");
  assert.equal(lu4Armor?.itemGrade, "a");
  assert.equal(lu4Armor?.rulesetSource?.sourceUrl, "https://masterwork.wiki/lu4/item/374");
  assert.ok(!vanillaItems.some((item) => item.id === "lu4-374"));
  assert.ok(!eternalItems.some((item) => item.id === "lu4-374"));
  assert.ok(!lu4Items.some((item) => /^shadow item\b|^\(not use\)$|^not for use$/i.test(item.name)));
  assert.ok(!lu4Items.some((item) => /weapon_monster/i.test(item.iconFile || "")));
  assert.ok(!lu4Items.some((item) => item.id === "lu4-4903"));
});

test("LU4 resource audit keeps real D-A materials and excludes deferred or obsolete rows", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const lookup = new Map(lu4Items.map((item) => [item.id, item]));

  assert.equal(getResourceCategory(lookup.get("lu4-6908")), "simple");
  assert.equal(getResourceCategory(lookup.get("lu4-6909")), "compound");
  assert.equal(getResourceCategory(lookup.get("lu4-6910")), "complex");
  assert.ok(lookup.has("lu4-5521"));
  assert.ok(!lookup.has("lu4-6701"));
  assert.ok(!lookup.has("lu4-1686"));
  assert.ok(!lookup.has("lu4-5556"));
});

test("LU4 Foundation and armor-weight variants are distinct without SA duplication", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const eternalItems = resolveRulesetItems(items, "eternal");
  const lookup = new Map(lu4Items.map((item) => [item.id, item]));

  assert.equal(lookup.get("lu4-5780")?.name, "Tallum Boots (Heavy Armor)");
  assert.equal(lookup.get("lu4-5781")?.armorType, "light");
  assert.equal(lookup.get("lu4-5782")?.armorType, "robe");
  assert.equal(lookup.get("lu4-11433")?.foundation, true);
  assert.ok(lookup.has("lu4-11058"));
  assert.ok(!lookup.has("lu4-11059"));
  assert.ok(!eternalItems.some((item) => item.id === "lu4-11433"));
});

test("LU4 set bonuses, Foundation bonuses, and unsealing costs stay attached to their items", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const eternalItems = resolveRulesetItems(items, "eternal");
  const byGameId = (gameId) => lu4Items.find((item) => item.l2dbId === gameId);
  const sealedTallum = byGameId(5293);
  const sealedFoundationTallum = byGameId(11433);
  const foundationTallum = byGameId(11445);

  assert.match(sealedTallum.setBonus, /Atk\. Spd\. \+8%/);
  assert.deepEqual(sealedTallum.unsealingOptions[0].ingredients, [
    { id: "crystal-a", qty: 108 },
    { id: "crystal-b", qty: 162 },
    { id: "adena", qty: 1800000 }
  ]);
  assert.equal(sealedFoundationTallum.unsealingOptions[0].targetId, foundationTallum.id);
  assert.match(foundationTallum.foundationBonus, /Atk\. Spd\. \+2\.2%/);
  assert.ok(!eternalItems.some((item) => item.unsealingOptions?.length));
});

test("LU4 applies its Tallum Plate Armor recipe without changing Eternal", () => {
  const lu4Tallum = resolveRulesetItems(items, "lu4").find((item) => item.l2dbId === 5293);
  const eternalTallum = resolveRulesetItems(items, "eternal").find((item) => item.id === "tallum-plate-armor");
  const lu4Recipe100 = lu4Tallum.recipes.find((recipe) => recipe.chance === 100);
  const eternalRecipe100 = eternalTallum.recipes.find((recipe) => recipe.chance === 100);

  assert.ok(lu4Recipe100.ingredients.some((part) => part.id === "adena" && part.qty === 250000));
  assert.ok(lu4Recipe100.ingredients.some((part) => part.id === "arcsmith-anvil" && part.qty === 4));
  assert.ok(!lu4Recipe100.ingredients.some((part) => part.id === "maestro-anvil-lock"));
  assert.ok(!eternalRecipe100.ingredients.some((part) => part.id === "adena"));
});

test("LU4 applies current A-grade recipes without leaking them into Eternal", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const eternalItems = resolveRulesetItems(items, "eternal");
  const lu4Leather = lu4Items.find((item) => item.id === "l2j-5297");
  const eternalLeather = eternalItems.find((item) => item.id === "l2j-5297");
  const lu4Gloves = lu4Items.find((item) => item.id === "l2j-5295");
  const lu4Boots = lu4Items.find((item) => item.id === "l2j-5296");

  const leather60 = lu4Leather.recipes.find((recipe) => recipe.chance === 60);
  const leather100 = lu4Leather.recipes.find((recipe) => recipe.chance === 100);
  const gloves60 = lu4Gloves.recipes.find((recipe) => recipe.chance === 60);
  const boots60 = lu4Boots.recipes.find((recipe) => recipe.chance === 60);

  assert.ok(leather60.ingredients.some((part) => part.id === "l2j-5478" && part.qty === 16));
  assert.ok(leather60.ingredients.some((part) => part.id === "gemstone-a" && part.qty === 36));
  assert.ok(leather100.ingredients.some((part) => part.id === "crystal-b" && part.qty === 70));
  assert.ok(gloves60.ingredients.some((part) => part.id === "l2j-5509" && part.qty === 16));
  assert.ok(gloves60.ingredients.some((part) => part.id === "gemstone-a" && part.qty === 10));
  assert.ok(boots60.ingredients.some((part) => part.id === "adena" && part.qty === 250000));
  assert.ok(!eternalLeather.recipes.flatMap((recipe) => recipe.ingredients).some((part) => part.id === "adena"));
});

test("LU4 recipe equipment is available in the selected custom chronicle", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const sealedTallum = lu4Items.find((item) => item.l2dbId === 5293);

  assert.ok(sealedTallum.chronicles.includes("interlude"));
  assert.ok(sealedTallum.chronicles.includes("high-five"));
  assert.equal(sealedTallum.recipes.length, 2);
});

test("nested molds keep their components out of direct equipment recipes", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const lookup = new Map(lu4Items.map((item) => [item.id, item]));
  const arcsmith = lookup.get("arcsmith-anvil");
  const maestroLock = lookup.get("maestro-anvil-lock");
  const tallumPlate100 = lookup.get("l2j-5293").recipes.find((recipe) => recipe.chance === 100);

  assert.ok(arcsmith.recipes.some((recipe) => recipe.ingredients.some((part) => part.id === "maestro-anvil-lock" && part.qty === 3)));
  assert.ok(maestroLock.recipe.some((part) => part.id === "synthetic-cokes" && part.qty === 4));
  assert.ok(!tallumPlate100.ingredients.some((part) => part.id === "synthetic-cokes"));
});

test("ruleset fixed-price currency participates in craft cost", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const lookupMap = new Map(lu4Items.map((item) => [item.id, item]));
  const result = calculateCraftCostWithRecipe(
    { id: "test-craft", craftOutputQty: 1 },
    [{ id: "adena", qty: 250000 }],
    { sell: {}, buy: {}, customItems: [] },
    "sell",
    "min",
    new Set(),
    (id) => lookupMap.get(id)
  );
  assert.equal(result.total, 250000);
});

test("Eternal applies its Tallum Tunic recipe without leaking into LU4", () => {
  const eternalTunic = resolveRulesetItems(items, "eternal").find((item) => item.id === "l2j-5304");
  const lu4Tunic = resolveRulesetItems(items, "lu4").find((item) => item.id === "l2j-5304");
  const eternalRecipe100 = eternalTunic.recipes.find((recipe) => recipe.chance === 100);
  const lu4Recipe100 = lu4Tunic.recipes.find((recipe) => recipe.chance === 100);

  assert.ok(eternalRecipe100.ingredients.some((part) => part.id === "durable-metal-plate" && part.qty === 10));
  assert.ok(eternalRecipe100.ingredients.some((part) => part.id === "adena" && part.qty === 250000));
  assert.ok(lu4Recipe100.ingredients.some((part) => part.id === "adena" && part.qty === 250000));
  assert.ok(!lu4Recipe100.ingredients.some((part) => part.id === "durable-metal-plate"));
});

test("generated LU4 recipe patches include recipe scrolls and server craft fees", () => {
  const lu4Items = resolveRulesetItems(items, "lu4");
  const vanillaItems = resolveRulesetItems(items, "vanilla");
  const lu4Moonstone = lu4Items.find((item) => item.id === "l2j-852");
  const vanillaMoonstone = vanillaItems.find((item) => item.id === "l2j-852");
  const lu4AvadonBoots = lu4Items.find((item) => item.id === "l2j-600");

  assert.ok(lu4Moonstone.recipes[0].ingredients.some((part) => part.id === "l2j-2160" && part.qty === 1));
  assert.ok(!vanillaMoonstone.recipes[0].ingredients.some((part) => part.id === "l2j-2160"));
  assert.ok(lu4AvadonBoots.recipes.some((recipe) => recipe.ingredients.some((part) => part.id === "adena" && part.qty === 100000)));
  assert.ok(lu4Items.find((item) => item.id === "lu4-129")?.recipes?.length);
});
