import { chronicles } from "./items.js";
import { lu4CatalogItems } from "./generated/lu4-items.js";
import { lu4MechanicsPatches } from "./generated/lu4-mechanics.js";
import { lu4RecipePatches } from "./generated/lu4-recipe-patches.js";

export const rulesets = [
  { id: "vanilla", nameKey: "rulesetVanilla" },
  { id: "lu4", nameKey: "rulesetLu4" },
  { id: "eternal", nameKey: "rulesetEternal" }
];

export const rulesetItemAliases = {
  lu4: {
    "recipe-steel": "lu4-2137",
    "recipe-silver-mold": "lu4-2141",
    "recipe-oriharukon": "lu4-1825",
    "avadon-robe-fabric": "lu4-4071",
    "blue-wolf-breastplate-part": "lu4-4078",
    "doom-shield-fragment": "lu4-4077",
    "sealed-dark-crystal-gaiters-pattern": "lu4-5524",
    "sword-of-revolution-blade": "lu4-2034",
    "tallum-plate-armor-part": "lu4-5521",
    "avadon-robe": "lu4-2406",
    "brigandine-helmet": "lu4-2411",
    "doom-shield": "lu4-110",
    "majestic-plate-armor": "lu4-2383",
    "sword-of-revolution": "lu4-129",
    "tallum-plate-armor": "lu4-2382"
  }
};

const allChronicles = chronicles.map((chronicle) => chronicle.id);

const masterworkLifeStones = [
  createMasterworkItem("masterwork-life-stone", "Life Stone", 0, "etc_wise_man_stone_i00.png"),
  createMasterworkItem("masterwork-mid-grade-life-stone", "Mid-Grade Life Stone", 1, "etc_wise_man_stone_i01.png"),
  createMasterworkItem("masterwork-high-grade-life-stone", "High-Grade Life Stone", 2, "etc_wise_man_stone_i02.png"),
  createMasterworkItem("masterwork-top-grade-life-stone", "Top-Grade Life Stone", 3, "etc_wise_man_stone_i03.png"),
  createMasterworkItem("masterwork-superior-grade-life-stone", "Superior-Grade Life Stone", 4, "etc_wise_man_stone_i04.png", { foundation: true }),
  createMasterworkItem("masterwork-accessory-life-stone-ring", "Accessory Life Stone - Ring", 5, "stone_7_i00.png", { itemType: "accessory-life-stone" }),
  createMasterworkItem("masterwork-accessory-life-stone-earring", "Accessory Life Stone - Earring", 6, "stone_8_i00.png", { itemType: "accessory-life-stone" }),
  createMasterworkItem("masterwork-accessory-life-stone-necklace", "Accessory Life Stone - Necklace", 7, "stone_9_i00.png", { itemType: "accessory-life-stone" })
];

const masterworkCurrency = [{
  id: "adena",
  name: "Adena",
  grade: "rare",
  icon: "coin",
  materialGroup: "currency-stones",
  fixedPrice: 1,
  l2dbId: 57,
  iconFile: "etc_ancient_adena_i00.png",
  chronicles: allChronicles,
  rulesetSource: {
    scope: "masterwork",
    sourceUrl: "https://masterwork.wiki/masterwork/item/5418-recipe-sealed-tallum-plate-armor60",
    verifiedAt: "2026-07-11"
  }
}];

const manualLu4Patches = [{
  id: "tallum-plate-armor",
  recipes: [
    {
      id: "60",
      label: "60%",
      chance: 60,
      ingredients: [
        { id: "recipe-tallum-plate-armor-60", qty: 1 },
        { id: "tallum-plate-armor-part", qty: 13 },
        { id: "maestro-mold", qty: 4 },
        { id: "mithril-alloy", qty: 54 },
        { id: "varnish-of-purity", qty: 18 },
        { id: "asofe", qty: 36 },
        { id: "crystal-b", qty: 63 },
        { id: "gemstone-b", qty: 156 },
        { id: "adena", qty: 250000 }
      ]
    },
    {
      id: "100",
      label: "100%",
      chance: 100,
      ingredients: [
        { id: "recipe-tallum-plate-armor-100", qty: 1 },
        { id: "tallum-plate-armor-part", qty: 13 },
        { id: "arcsmith-anvil", qty: 4 },
        { id: "mithril-alloy", qty: 54 },
        { id: "varnish-of-purity", qty: 18 },
        { id: "asofe", qty: 36 },
        { id: "crystal-b", qty: 118 },
        { id: "gemstone-b", qty: 142 },
        { id: "adena", qty: 250000 }
      ]
    }
  ],
  rulesetSource: {
    scope: "lu4",
    sourceUrl: "https://masterwork.wiki/lu4/item/5419-recipe-sealed-tallum-plate-armor100",
    verifiedAt: "2026-07-11"
  }
}, {
  id: "l2j-5297",
  recipes: [
    {
      id: "60",
      label: "60%",
      chance: 60,
      itemLevel: 8,
      ingredients: [
        { id: "l2j-5332", qty: 1 },
        { id: "l2j-5478", qty: 16 },
        { id: "l2j-5551", qty: 1 },
        { id: "crafted-leather", qty: 150 },
        { id: "metallic-fiber", qty: 90 },
        { id: "asofe", qty: 30 },
        { id: "crystal-b", qty: 162 },
        { id: "gemstone-a", qty: 36 },
        { id: "adena", qty: 250000 }
      ]
    },
    {
      id: "100",
      label: "100%",
      chance: 100,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5333", qty: 1 },
        { id: "l2j-5478", qty: 13 },
        { id: "l2j-5551", qty: 1 },
        { id: "crafted-leather", qty: 180 },
        { id: "metallic-fiber", qty: 108 },
        { id: "asofe", qty: 36 },
        { id: "crystal-b", qty: 70 },
        { id: "gemstone-b", qty: 67 },
        { id: "adena", qty: 250000 }
      ]
    }
  ],
  rulesetSource: {
    scope: "lu4",
    sourceUrl: "https://masterwork.wiki/lu4/item/5333-recipe-sealed-dark-crystal-leather-armor100",
    verifiedAt: "2026-07-11"
  }
}, {
  id: "l2j-5295",
  recipes: [
    {
      id: "60",
      label: "60%",
      chance: 60,
      itemLevel: 8,
      ingredients: [
        { id: "l2j-5394", qty: 1 },
        { id: "l2j-5509", qty: 16 },
        { id: "l2j-5552", qty: 1 },
        { id: "crafted-leather", qty: 37 },
        { id: "high-grade-suede", qty: 22 },
        { id: "asofe", qty: 7 },
        { id: "crystal-b", qty: 45 },
        { id: "gemstone-a", qty: 10 },
        { id: "adena", qty: 250000 }
      ]
    },
    {
      id: "100",
      label: "100%",
      chance: 100,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5395", qty: 1 },
        { id: "l2j-5509", qty: 13 },
        { id: "l2j-5552", qty: 1 },
        { id: "crafted-leather", qty: 20 },
        { id: "high-grade-suede", qty: 12 },
        { id: "asofe", qty: 4 },
        { id: "crystal-b", qty: 18 },
        { id: "gemstone-b", qty: 19 },
        { id: "adena", qty: 250000 }
      ]
    }
  ],
  rulesetSource: {
    scope: "lu4",
    sourceUrl: "https://masterwork.wiki/lu4/item/5394-recipe-sealed-tallum-gloves60",
    verifiedAt: "2026-07-11"
  }
}, {
  id: "l2j-5296",
  recipes: [
    {
      id: "60",
      label: "60%",
      chance: 60,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5370", qty: 1 },
        { id: "l2j-5497", qty: 13 },
        { id: "maestro-anvil-lock", qty: 1 },
        { id: "crafted-leather", qty: 25 },
        { id: "high-grade-suede", qty: 15 },
        { id: "asofe", qty: 5 },
        { id: "crystal-b", qty: 10 },
        { id: "gemstone-b", qty: 21 },
        { id: "adena", qty: 250000 }
      ]
    },
    {
      id: "100",
      label: "100%",
      chance: 100,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5371", qty: 1 },
        { id: "l2j-5497", qty: 13 },
        { id: "l2j-5552", qty: 1 },
        { id: "crafted-leather", qty: 20 },
        { id: "high-grade-suede", qty: 12 },
        { id: "asofe", qty: 4 },
        { id: "crystal-b", qty: 18 },
        { id: "gemstone-b", qty: 19 },
        { id: "adena", qty: 250000 }
      ]
    }
  ],
  rulesetSource: {
    scope: "lu4",
    sourceUrl: "https://masterwork.wiki/lu4/item/5370-recipe-sealed-tallum-boots60",
    verifiedAt: "2026-07-11"
  }
}];

const eternalPatches = [{
  id: "l2j-5304",
  recipes: [
    {
      id: "60",
      label: "60%",
      chance: 60,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5346", qty: 1 },
        { id: "l2j-5485", qty: 13 },
        { id: "maestro-anvil-lock", qty: 1 },
        { id: "crafted-leather", qty: 100 },
        { id: "metallic-fiber", qty: 60 },
        { id: "asofe", qty: 20 },
        { id: "crystal-b", qty: 37 },
        { id: "gemstone-b", qty: 73 }
      ]
    },
    {
      id: "100",
      label: "100%",
      chance: 100,
      itemLevel: 7,
      ingredients: [
        { id: "l2j-5347", qty: 1 },
        { id: "l2j-5485", qty: 13 },
        { id: "l2j-5551", qty: 1 },
        { id: "durable-metal-plate", qty: 10 },
        { id: "crafted-leather", qty: 180 },
        { id: "metallic-fiber", qty: 108 },
        { id: "asofe", qty: 36 },
        { id: "crystal-b", qty: 70 },
        { id: "gemstone-b", qty: 67 },
        { id: "adena", qty: 250000 }
      ]
    }
  ],
  rulesetSource: {
    scope: "eternal",
    sourceUrl: "https://masterwork.wiki/eternal/item/5347-recipe-sealed-tallum-tunic100",
    verifiedAt: "2026-07-11"
  }
}];

const overlays = {
  masterwork: {
    remove: (item) => item.itemType === "life-stone" || item.itemType === "accessory-life-stone",
    additions: [...masterworkLifeStones, ...masterworkCurrency]
  },
  lu4: {
    parent: "masterwork",
    aliases: rulesetItemAliases.lu4,
    remove: (item) => Boolean(rulesetItemAliases.lu4[item.id]),
    patches: [
      ...manualLu4Patches,
      ...lu4RecipePatches.map((patch) => ({ ...patch, chronicles: allChronicles })),
      ...lu4MechanicsPatches
    ],
    additions: lu4CatalogItems.map((item) => ({ ...item, chronicles: allChronicles }))
  },
  eternal: {
    parent: "masterwork",
    patches: eternalPatches,
    additions: []
  }
};

function createMasterworkItem(id, name, qualityRank, iconFile, extra = {}) {
  return {
    id,
    name,
    grade: "parts",
    icon: "crystal",
    materialGroup: "enchant-scrolls",
    itemType: extra.itemType || "life-stone",
    qualityRank,
    iconFile,
    chronicles: allChronicles,
    rulesetSource: {
      scope: "masterwork",
      sourceUrl: "https://masterwork.wiki/masterwork/posts/post/109-life-stones-on-masterwork",
      verifiedAt: "2026-07-11"
    },
    ...extra
  };
}

function applyOverlay(currentItems, overlayId) {
  const overlay = overlays[overlayId];
  if (!overlay) return currentItems;

  const inherited = overlay.parent ? applyOverlay(currentItems, overlay.parent) : currentItems;
  const filtered = overlay.remove ? inherited.filter((item) => !overlay.remove(item)) : inherited;
  const patches = new Map();
  for (const patch of overlay.patches || []) {
    patches.set(patch.id, { ...(patches.get(patch.id) || {}), ...patch });
  }
  const combined = [...filtered, ...(overlay.additions || [])];
  const aliases = overlay.aliases || {};
  return combined.map((item) => {
    const patched = patches.has(item.id) ? { ...item, ...patches.get(item.id) } : item;
    const remapPart = (part) => ({ ...part, id: aliases[part.id] || part.id });
    return {
      ...patched,
      ...(patched.recipe ? { recipe: patched.recipe.map(remapPart) } : {}),
      ...(patched.recipes ? {
        recipes: patched.recipes.map((recipe) => ({
          ...recipe,
          ingredients: recipe.ingredients.map(remapPart)
        }))
      } : {}),
      ...(patched.unsealingOptions ? {
        unsealingOptions: patched.unsealingOptions.map((option) => ({
          ...option,
          targetId: aliases[option.targetId] || option.targetId,
          ingredients: option.ingredients.map(remapPart)
        }))
      } : {})
    };
  });
}

export function resolveRulesetItems(baseItems, rulesetId = "vanilla") {
  if (rulesetId === "vanilla") return baseItems;
  return applyOverlay(baseItems, rulesetId);
}

export function getRulesetWikiUrl(item, rulesetId) {
  if (!item?.l2dbId || !["lu4", "eternal"].includes(rulesetId)) return null;
  return `https://masterwork.wiki/${rulesetId}/item/${item.l2dbId}`;
}

export function resolveRulesetItemId(itemId, rulesetId) {
  return rulesetItemAliases[rulesetId]?.[itemId] || itemId;
}
