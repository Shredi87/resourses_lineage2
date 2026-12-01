import { l2jGeneratedItems } from "./generated/l2j-items.js";

export const chronicles = [
  { id: "prelude", name: "Prelude" },
  { id: "c1", name: "Chronicle 1" },
  { id: "c2", name: "Chronicle 2" },
  { id: "c3", name: "Chronicle 3" },
  { id: "c4", name: "Chronicle 4" },
  { id: "c5", name: "Chronicle 5" },
  { id: "interlude", name: "Interlude" },
  { id: "kamael", name: "The Kamael" },
  { id: "hellbound", name: "Hellbound" },
  { id: "gracia", name: "Gracia" },
  { id: "gracia-final", name: "Gracia Final" },
  { id: "epilogue", name: "Gracia Epilogue" },
  { id: "freya", name: "Freya" },
  { id: "high-five", name: "High Five" }
];

export const gradeOrder = ["base", "processed", "advanced", "rare", "parts", "crafted"];

export const gradeLabels = {
  base: "Простые ресурсы",
  processed: "Обработанные",
  advanced: "Сложные ресурсы",
  rare: "Редкие",
  parts: "Куски",
  crafted: "Собираемые предметы"
};

export const gradeLabelKeys = {
  base: "gradeBase",
  processed: "gradeProcessed",
  advanced: "gradeAdvanced",
  rare: "gradeRare",
  parts: "gradeParts",
  crafted: "gradeCrafted"
};

export const resourceCategoryOrder = ["simple", "compound", "complex"];

export const resourceCategoryLabels = {
  simple: "Простые ресурсы",
  compound: "Составные ресурсы",
  complex: "Сложные ресурсы"
};

export const resourceCategoryLabelKeys = {
  simple: "resourceSimple",
  compound: "resourceCompound",
  complex: "resourceComplex"
};

export const materialGroupOrder = ["resources", "currency-stones", "crystals-gemstones", "shots", "enchant-scrolls", "books", "parts", "accessory-parts", "recipes"];
export const itemGradeOrder = ["ng", "d", "c", "b", "a", "s", "s80", "s84"];
export const itemTypeOrder = ["weapon", "armor", "jewelry", "accessory"];
export const armorWeightOrder = ["heavy", "light", "robe", "shield", "helmet", "boots", "gloves", "other"];

const resourceGrades = new Set(["base", "processed", "advanced", "rare"]);

const chronicleIds = chronicles.map((chronicle) => chronicle.id);
const all = chronicleIds;
const c1Plus = chronicleIds.slice(chronicleIds.indexOf("c1"));
const c4Plus = chronicleIds.slice(chronicleIds.indexOf("c4"));
const c5Plus = chronicleIds.slice(chronicleIds.indexOf("c5"));
const interludePlus = chronicleIds.slice(chronicleIds.indexOf("interlude"));
const graciaPlus = chronicleIds.slice(chronicleIds.indexOf("gracia"));

function item(id, name, grade, icon, options = {}) {
  return {
    id,
    name,
    grade,
    icon,
    itemGrade: options.itemGrade,
    itemType: options.itemType,
    materialGroup: options.materialGroup,
    armorType: options.armorType,
    l2dbId: options.l2dbId,
    iconFile: options.iconFile,
    iconText: options.iconText || name.split(/\s+/).map((word) => word[0]).join("").slice(0, 3).toUpperCase(),
    itemLevel: options.itemLevel,
    qualityRank: options.qualityRank,
    bookRank: options.bookRank,
    setBonus: options.setBonus,
    craftOutputQty: options.craftOutputQty,
    chronicles: options.chronicles || all,
    recipe: options.recipe,
    recipes: options.recipes
  };
}

function enchantScroll(id, name, itemGrade, l2dbId, iconFile) {
  return item(id, name, "parts", "scroll", {
    materialGroup: "enchant-scrolls",
    itemType: "enchant-scroll",
    itemGrade,
    l2dbId,
    iconFile
  });
}

function lifeStone(id, name, itemLevel, qualityRank, iconFile) {
  return item(id, name, "parts", "crystal", {
    materialGroup: "enchant-scrolls",
    itemType: "life-stone",
    itemLevel,
    qualityRank,
    iconFile
  });
}

function skillBook(id, name, options = {}) {
  return item(id, name, "parts", options.icon || "book", {
    materialGroup: "books",
    itemType: "skill-book",
    itemLevel: options.itemLevel,
    bookRank: options.bookRank,
    chronicles: options.chronicles,
    iconFile: options.iconFile || "weapon_apprentices_spellbook_i00.png"
  });
}

const manualItems = [
  item("adamantite-nugget", "Adamantite Nugget", "base", "ore", { chronicles: interludePlus, iconText: "AD", l2dbId: 1877 }),
  item("animal-bone", "Animal Bone", "base", "bone", { iconText: "BN", l2dbId: 1872 }),
  item("animal-skin", "Animal Skin", "base", "hide", { iconText: "SK", l2dbId: 1867 }),
  item("charcoal", "Charcoal", "base", "stone", { iconText: "CH", l2dbId: 1871 }),
  item("coal", "Coal", "base", "stone", { iconText: "CO", l2dbId: 1870 }),
  item("crystal-a", "Crystal: A Grade", "base", "crystal", { chronicles: c4Plus, iconText: "A", l2dbId: 1461 }),
  item("crystal-b", "Crystal: B Grade", "base", "crystal", { iconText: "B", l2dbId: 1460 }),
  item("crystal-c", "Crystal: C Grade", "base", "crystal", { iconText: "C", l2dbId: 1459 }),
  item("crystal-d", "Crystal: D Grade", "base", "crystal", { iconText: "D", l2dbId: 1458 }),
  item("crystal-s", "Crystal: S Grade", "base", "crystal", { chronicles: interludePlus, iconText: "S", l2dbId: 1462 }),
  item("gemstone-a", "Gemstone: A Grade", "base", "gem", { chronicles: c4Plus, iconText: "GA", l2dbId: 2133 }),
  item("gemstone-b", "Gemstone: B Grade", "base", "gem", { iconText: "GB", l2dbId: 2132 }),
  item("gemstone-c", "Gemstone: C Grade", "base", "gem", { iconText: "GC", l2dbId: 2131 }),
  item("gemstone-d", "Gemstone: D Grade", "base", "gem", { iconText: "GD", l2dbId: 2130 }),
  item("gemstone-s", "Gemstone: S Grade", "base", "gem", { chronicles: interludePlus, iconText: "GS", l2dbId: 2134 }),
  item("iron-ore", "Iron Ore", "base", "ore", { iconText: "FE", l2dbId: 1869 }),
  item("mithril-ore", "Mithril Ore", "base", "ore", { iconText: "MI", l2dbId: 1876 }),
  item("oriharukon-ore", "Oriharukon Ore", "base", "ore", { chronicles: c4Plus, iconText: "OR", l2dbId: 1874 }),
  item("silver-nugget", "Silver Nugget", "base", "ore", { iconText: "AG", l2dbId: 1873 }),
  item("stem", "Stem", "base", "plant", { iconText: "ST", l2dbId: 1864 }),
  item("suede", "Suede", "base", "hide", { iconText: "SD", l2dbId: 1866 }),
  item("thread", "Thread", "base", "thread", { iconText: "TH", l2dbId: 1868 }),
  item("varnish", "Varnish", "base", "liquid", { iconText: "VA", l2dbId: 1865 }),
  item("soul-ore", "Soul Ore", "base", "stone", { iconText: "SO", l2dbId: 1785 }),
  item("spirit-ore", "Spirit Ore", "base", "stone", { iconText: "SO", l2dbId: 3031 }),

  item("blacksmith-frame", "Blacksmith's Frame", "processed", "frame", {
    chronicles: c4Plus,
    iconText: "BF",
    l2dbId: 1892,
    recipe: [{ id: "steel", qty: 5 }, { id: "cokes", qty: 5 }]
  }),
  item("braided-hemp", "Braided Hemp", "processed", "thread", {
    iconText: "BH",
    l2dbId: 1878,
    recipe: [{ id: "stem", qty: 5 }]
  }),
  item("cokes", "Cokes", "processed", "stone", {
    iconText: "CK",
    l2dbId: 1879,
    recipe: [{ id: "coal", qty: 3 }, { id: "charcoal", qty: 3 }]
  }),
  item("cord", "Cord", "processed", "thread", {
    iconText: "CD",
    l2dbId: 1884,
    recipe: [{ id: "steel", qty: 2 }, { id: "thread", qty: 25 }]
  }),
  item("leather", "Leather", "processed", "hide", {
    iconText: "LT",
    l2dbId: 1882,
    recipe: [{ id: "animal-skin", qty: 6 }]
  }),
  item("metallic-thread", "Metallic Thread", "processed", "thread", {
    iconText: "MT",
    l2dbId: 5549,
    recipe: [{ id: "thread", qty: 10 }, { id: "iron-ore", qty: 5 }]
  }),
  item("silver-mold", "Silver Mold", "processed", "mold", {
    iconText: "SM",
    l2dbId: 1886,
    recipe: [{ id: "braided-hemp", qty: 5 }, { id: "cokes", qty: 5 }, { id: "silver-nugget", qty: 10 }]
  }),
  item("steel", "Steel", "processed", "metal", {
    iconText: "STL",
    l2dbId: 1880,
    recipe: [{ id: "iron-ore", qty: 5 }, { id: "varnish", qty: 5 }]
  }),

  item("artisan-frame", "Artisan's Frame", "advanced", "frame", {
    chronicles: c4Plus,
    iconText: "AF",
    l2dbId: 1891,
    recipe: [{ id: "steel", qty: 20 }, { id: "blacksmith-frame", qty: 2 }, { id: "mold-glue", qty: 1 }]
  }),
  item("coarse-bone-powder", "Coarse Bone Powder", "advanced", "powder", {
    iconText: "CBP",
    l2dbId: 1881,
    recipe: [{ id: "animal-bone", qty: 10 }]
  }),
  item("compound-braid", "Compound Braid", "advanced", "thread", {
    chronicles: c4Plus,
    iconText: "CB",
    l2dbId: 1889,
    recipe: [{ id: "braided-hemp", qty: 5 }, { id: "cord", qty: 5 }]
  }),
  item("craftsman-mold", "Craftsman Mold", "advanced", "mold", {
    chronicles: c4Plus,
    iconText: "CM",
    l2dbId: 4047,
    iconFile: "etc_mold_i00.png",
    recipe: [{ id: "artisan-frame", qty: 2 }, { id: "mold-hardener", qty: 20 }, { id: "enria", qty: 5 }]
  }),
  item("crafted-leather", "Crafted Leather", "advanced", "hide", {
    iconText: "CL",
    l2dbId: 1894,
    recipe: [{ id: "leather", qty: 4 }, { id: "coal", qty: 4 }, { id: "cord", qty: 4 }]
  }),
  item("durable-metal-plate", "Durable Metal Plate", "advanced", "metal", {
    chronicles: interludePlus,
    iconText: "DMP",
    l2dbId: 5550,
    recipe: [{ id: "metallic-thread", qty: 5 }, { id: "mithril-ore", qty: 5 }]
  }),
  item("high-grade-suede", "High Grade Suede", "advanced", "hide", {
    chronicles: c4Plus,
    iconText: "HGS",
    l2dbId: 1885,
    recipe: [{ id: "coarse-bone-powder", qty: 1 }, { id: "suede", qty: 3 }]
  }),
  item("maestro-anvil-lock", "Maestro Anvil Lock", "advanced", "tool", {
    chronicles: interludePlus,
    iconText: "MAL",
    l2dbId: 4046,
    recipe: [{ id: "synthetic-cokes", qty: 4 }, { id: "mold-glue", qty: 4 }, { id: "mold-lubricant", qty: 4 }]
  }),
  item("maestro-holder", "Maestro Holder", "advanced", "tool", {
    chronicles: interludePlus,
    iconText: "MH",
    l2dbId: 4045,
    recipe: [{ id: "mold-glue", qty: 1 }, { id: "mold-lubricant", qty: 1 }, { id: "mold-hardener", qty: 1 }]
  }),
  item("metallic-fiber", "Metallic Fiber", "advanced", "thread", {
    iconText: "MF",
    l2dbId: 1895,
    recipe: [{ id: "silver-nugget", qty: 15 }, { id: "cord", qty: 20 }]
  }),
  item("mithril-alloy", "Mithril Alloy", "advanced", "metal", {
    iconText: "MA",
    l2dbId: 1890,
    recipe: [{ id: "varnish-of-purity", qty: 1 }, { id: "steel", qty: 2 }, { id: "mithril-ore", qty: 1 }]
  }),
  item("oriharukon", "Oriharukon", "advanced", "metal", {
    chronicles: c4Plus,
    iconText: "ORI",
    l2dbId: 1893,
    recipe: [{ id: "synthetic-cokes", qty: 1 }, { id: "silver-nugget", qty: 12 }, { id: "oriharukon-ore", qty: 4 }]
  }),
  item("reinforced-plate", "Reinforced Plate", "advanced", "metal", {
    chronicles: c4Plus,
    iconText: "RP",
    iconFile: "etc_plate_silver_i00.png",
    materialGroup: "parts",
    recipe: [{ id: "steel", qty: 10 }, { id: "mithril-alloy", qty: 2 }, { id: "crafted-leather", qty: 2 }]
  }),
  item("synthetic-cokes", "Synthetic Cokes", "advanced", "stone", {
    chronicles: c4Plus,
    iconText: "SC",
    l2dbId: 1888,
    recipe: [{ id: "cokes", qty: 3 }, { id: "oriharukon-ore", qty: 1 }]
  }),

  item("ancient-adenas", "Ancient Adena", "rare", "coin", { chronicles: c4Plus, iconText: "AA", l2dbId: 5575, iconFile: "etc_ancient_adena_i00.png" }),
  item("blank-scroll", "Blank Scroll", "rare", "scroll", { chronicles: c4Plus, iconText: "BS", l2dbId: 5965, materialGroup: "currency-stones", iconFile: "etc_scroll_gray_i00.png" }),
  item("blue-seal-stone", "Blue Seal Stone", "rare", "gem", { chronicles: c4Plus, iconText: "BS", l2dbId: 6360, iconFile: "etc_water_rune_i00.png" }),
  item("dimensional-fragment", "Dimensional Fragment", "rare", "crystal", { chronicles: c4Plus, iconText: "DF", l2dbId: 7079, materialGroup: "currency-stones", iconFile: "etc_broken_crystal_blue_i00.png" }),
  item("green-seal-stone", "Green Seal Stone", "rare", "gem", { chronicles: c4Plus, iconText: "GS", l2dbId: 6361, iconFile: "etc_wind_rune_i00.png" }),
  item("mold-glue", "Mold Glue", "rare", "liquid", { chronicles: c4Plus, iconText: "MG", l2dbId: 4039 }),
  item("mold-hardener", "Mold Hardener", "rare", "mold", { chronicles: c4Plus, iconText: "MH", l2dbId: 4041 }),
  item("mold-lubricant", "Mold Lubricant", "rare", "liquid", { chronicles: c4Plus, iconText: "ML", l2dbId: 4040 }),
  item("enria", "Enria", "rare", "gem", { chronicles: c4Plus, iconText: "EN", l2dbId: 4042, iconFile: "etc_gem_red_i00.png" }),
  item("asofe", "Asofe", "rare", "gem", { chronicles: c4Plus, iconText: "AS", l2dbId: 4043 }),
  item("maestro-mold", "Maestro Mold", "rare", "mold", {
    chronicles: c4Plus,
    iconText: "MM",
    l2dbId: 4048,
    recipe: [{ id: "blacksmith-frame", qty: 1 }, { id: "asofe", qty: 5 }, { id: "mold-glue", qty: 10 }]
  }),
  item("arcsmith-anvil", "Arcsmith's Anvil", "rare", "tool", { chronicles: c4Plus, iconText: "AA", l2dbId: 5553 }),
  item("red-seal-stone", "Red Seal Stone", "rare", "gem", { chronicles: c4Plus, iconText: "RS", l2dbId: 6362, iconFile: "etc_fire_rune_i00.png" }),
  item("stone-of-purity", "Stone of Purity", "rare", "gem", { iconText: "SOP", l2dbId: 1875 }),
  item("varnish-of-purity", "Varnish of Purity", "rare", "liquid", {
    chronicles: c4Plus,
    iconText: "VOP",
    l2dbId: 1887,
    recipe: [{ id: "coarse-bone-powder", qty: 3 }, { id: "varnish", qty: 3 }, { id: "stone-of-purity", qty: 1 }]
  }),

  item("soulshot-d", "Soulshot (D-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "d",
    iconText: "SSD",
    l2dbId: 1463,
    craftOutputQty: 468,
    recipe: [{ id: "soul-ore", qty: 9 }, { id: "crystal-d", qty: 3 }]
  }),
  item("soulshot-c", "Soulshot (C-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "c",
    iconText: "SSC",
    l2dbId: 1464,
    craftOutputQty: 476,
    recipe: [{ id: "soul-ore", qty: 15 }, { id: "crystal-c", qty: 2 }]
  }),
  item("soulshot-b", "Soulshot (B-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "b",
    iconText: "SSB",
    l2dbId: 1465,
    craftOutputQty: 450,
    recipe: [{ id: "soul-ore", qty: 54 }, { id: "crystal-b", qty: 1 }]
  }),
  item("soulshot-a", "Soulshot (A-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "a",
    iconText: "SSA",
    l2dbId: 1466,
    craftOutputQty: 300,
    recipe: [{ id: "soul-ore", qty: 36 }, { id: "crystal-a", qty: 1 }]
  }),
  item("soulshot-s", "Soulshot (S-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "s",
    chronicles: interludePlus,
    iconText: "SSS",
    l2dbId: 1467,
    craftOutputQty: 350,
    recipe: [{ id: "soul-ore", qty: 40 }, { id: "crystal-s", qty: 1 }]
  }),
  item("spiritshot-d", "Spiritshot (D-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "d",
    iconText: "SPD",
    l2dbId: 2510,
    craftOutputQty: 100,
    recipe: [{ id: "spirit-ore", qty: 3 }, { id: "crystal-d", qty: 1 }]
  }),
  item("spiritshot-c", "Spiritshot (C-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "c",
    iconText: "SPC",
    l2dbId: 2511,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 10 }, { id: "crystal-c", qty: 1 }]
  }),
  item("spiritshot-b", "Spiritshot (B-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "b",
    iconText: "SPB",
    l2dbId: 2512,
    craftOutputQty: 150,
    recipe: [{ id: "spirit-ore", qty: 15 }, { id: "crystal-b", qty: 1 }]
  }),
  item("spiritshot-a", "Spiritshot (A-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "a",
    iconText: "SPA",
    l2dbId: 2513,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 22 }, { id: "crystal-a", qty: 1 }]
  }),
  item("spiritshot-s", "Spiritshot (S-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "s",
    chronicles: interludePlus,
    iconText: "SPS",
    l2dbId: 2514,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 15 }, { id: "crystal-s", qty: 1 }]
  }),
  item("blessed-spiritshot-d", "Blessed Spiritshot (D-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "d",
    iconText: "BSD",
    l2dbId: 3948,
    craftOutputQty: 100,
    recipe: [{ id: "spirit-ore", qty: 8 }, { id: "crystal-d", qty: 2 }]
  }),
  item("blessed-spiritshot-c", "Blessed Spiritshot (C-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "c",
    iconText: "BSC",
    l2dbId: 3949,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 30 }, { id: "crystal-c", qty: 2 }]
  }),
  item("blessed-spiritshot-b", "Blessed Spiritshot (B-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "b",
    iconText: "BSB",
    l2dbId: 3950,
    craftOutputQty: 100,
    recipe: [{ id: "spirit-ore", qty: 16 }, { id: "crystal-b", qty: 2 }]
  }),
  item("blessed-spiritshot-a", "Blessed Spiritshot (A-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "a",
    iconText: "BSA",
    l2dbId: 3951,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 70 }, { id: "crystal-a", qty: 2 }]
  }),
  item("blessed-spiritshot-s", "Blessed Spiritshot (S-Grade)", "rare", "shot", {
    itemType: "shot",
    itemGrade: "s",
    chronicles: interludePlus,
    iconText: "BSS",
    l2dbId: 3952,
    craftOutputQty: 200,
    recipe: [{ id: "spirit-ore", qty: 50 }, { id: "crystal-s", qty: 2 }]
  }),

  enchantScroll("scroll-enchant-weapon-d", "Scroll: Enchant Weapon (D-Grade)", "d", 955, "etc_scroll_of_enchant_weapon_i01.png"),
  enchantScroll("scroll-enchant-armor-d", "Scroll: Enchant Armor (D-Grade)", "d", 956, "etc_scroll_of_enchant_armor_i01.png"),
  enchantScroll("blessed-scroll-enchant-weapon-d", "Blessed Scroll: Enchant Weapon (D-Grade)", "d", 6575, "etc_blessed_scrl_of_ench_wp_d_i01.png"),
  enchantScroll("blessed-scroll-enchant-armor-d", "Blessed Scroll: Enchant Armor (D-Grade)", "d", 6576, "etc_blessed_scrl_of_ench_am_d_i01.png"),
  enchantScroll("scroll-enchant-weapon-c", "Scroll: Enchant Weapon (C-Grade)", "c", 951, "etc_scroll_of_enchant_weapon_i02.png"),
  enchantScroll("scroll-enchant-armor-c", "Scroll: Enchant Armor (C-Grade)", "c", 952, "etc_scroll_of_enchant_armor_i02.png"),
  enchantScroll("blessed-scroll-enchant-weapon-c", "Blessed Scroll: Enchant Weapon (C-Grade)", "c", 6573, "etc_blessed_scrl_of_ench_wp_c_i02.png"),
  enchantScroll("blessed-scroll-enchant-armor-c", "Blessed Scroll: Enchant Armor (C-Grade)", "c", 6574, "etc_blessed_scrl_of_ench_am_c_i02.png"),
  enchantScroll("scroll-enchant-weapon-b", "Scroll: Enchant Weapon (B-Grade)", "b", 947, "etc_scroll_of_enchant_weapon_i03.png"),
  enchantScroll("scroll-enchant-armor-b", "Scroll: Enchant Armor (B-Grade)", "b", 948, "etc_scroll_of_enchant_armor_i03.png"),
  enchantScroll("blessed-scroll-enchant-weapon-b", "Blessed Scroll: Enchant Weapon (B-Grade)", "b", 6571, "etc_blessed_scrl_of_ench_wp_b_i03.png"),
  enchantScroll("blessed-scroll-enchant-armor-b", "Blessed Scroll: Enchant Armor (B-Grade)", "b", 6572, "etc_blessed_scrl_of_ench_am_b_i03.png"),
  enchantScroll("scroll-enchant-weapon-a", "Scroll: Enchant Weapon (A-Grade)", "a", 729, "etc_scroll_of_enchant_weapon_i04.png"),
  enchantScroll("scroll-enchant-armor-a", "Scroll: Enchant Armor (A-Grade)", "a", 730, "etc_scroll_of_enchant_armor_i04.png"),
  enchantScroll("blessed-scroll-enchant-weapon-a", "Blessed Scroll: Enchant Weapon (A-Grade)", "a", 6569, "etc_blessed_scrl_of_ench_wp_a_i04.png"),
  enchantScroll("blessed-scroll-enchant-armor-a", "Blessed Scroll: Enchant Armor (A-Grade)", "a", 6570, "etc_blessed_scrl_of_ench_am_a_i04.png"),
  enchantScroll("scroll-enchant-weapon-s", "Scroll: Enchant Weapon (S-Grade)", "s", 959, "etc_scroll_of_enchant_weapon_i05.png"),
  enchantScroll("scroll-enchant-armor-s", "Scroll: Enchant Armor (S-Grade)", "s", 960, "etc_scroll_of_enchant_armor_i05.png"),
  enchantScroll("blessed-scroll-enchant-weapon-s", "Blessed Scroll: Enchant Weapon (S-Grade)", "s", 6577, "etc_blessed_scrl_of_ench_wp_s_i05.png"),
  enchantScroll("blessed-scroll-enchant-armor-s", "Blessed Scroll: Enchant Armor (S-Grade)", "s", 6578, "etc_blessed_scrl_of_ench_am_s_i05.png"),

  ...[46, 49, 52, 55, 58, 61, 64, 67, 70, 76].flatMap((level) => [
    lifeStone(`life-stone-${level}`, `Life Stone - Level ${level}`, level, 0, "etc_wise_man_stone_i00.png"),
    lifeStone(`mid-grade-life-stone-${level}`, `Mid-Grade Life Stone - Level ${level}`, level, 1, "etc_wise_man_stone_i01.png"),
    lifeStone(`high-grade-life-stone-${level}`, `High-Grade Life Stone - Level ${level}`, level, 2, "etc_wise_man_stone_i02.png"),
    lifeStone(`top-grade-life-stone-${level}`, `Top-Grade Life Stone - Level ${level}`, level, 3, "etc_wise_man_stone_i03.png")
  ]),

  skillBook("ancient-book-divine-inspiration-original", "Ancient Book: Divine Inspiration (Original Language Version)", {
    chronicles: c5Plus,
    itemLevel: 1,
    bookRank: 0,
    iconFile: "weapon_apprentices_spellbook_i00.png"
  }),
  skillBook("ancient-book-divine-inspiration-manuscript", "Ancient Book: Divine Inspiration (Manuscript)", {
    chronicles: c5Plus,
    itemLevel: 2,
    bookRank: 0,
    iconFile: "weapon_apprentices_spellbook_i00.png"
  }),
  skillBook("ancient-book-divine-inspiration-book", "Ancient Book: Divine Inspiration (Book)", {
    chronicles: c5Plus,
    itemLevel: 3,
    bookRank: 0,
    iconFile: "weapon_heathens_book_i00.png"
  }),
  skillBook("ancient-book-divine-inspiration-modern", "Ancient Book: Divine Inspiration (Modern Language Version)", {
    chronicles: c5Plus,
    itemLevel: 4,
    bookRank: 0,
    iconFile: "weapon_heathens_book_i00.png"
  }),
  skillBook("giants-codex", "Giant's Codex", {
    chronicles: interludePlus,
    itemLevel: 76,
    bookRank: 1,
    iconFile: "scroll_of_verification_i00.png"
  }),
  skillBook("giants-codex-mastery", "Giant's Codex - Mastery", {
    chronicles: interludePlus,
    itemLevel: 76,
    bookRank: 2,
    iconFile: "scroll_of_verification_i01.png"
  }),
  skillBook("giants-codex-discipline", "Giant's Codex - Discipline", {
    chronicles: interludePlus,
    itemLevel: 76,
    bookRank: 3,
    iconFile: "scroll_of_verification_i02.png"
  }),
  skillBook("giants-codex-oblivion", "Giant's Codex - Oblivion", {
    chronicles: interludePlus,
    itemLevel: 76,
    bookRank: 4,
    iconFile: "scroll_of_verification_i03.png"
  }),
  skillBook("spellbook", "Spellbook", {
    itemLevel: 1,
    bookRank: 5,
    iconFile: "weapon_apprentices_spellbook_i00.png"
  }),
  skillBook("amulet", "Amulet", {
    itemLevel: 1,
    bookRank: 6,
    iconFile: "etc_piece_of_paper_white_i00.png"
  }),
  skillBook("forgotten-scroll", "Forgotten Scroll", {
    chronicles: interludePlus,
    itemLevel: 81,
    bookRank: 7,
    iconFile: "etc_scroll_gray_i00.png"
  }),

  item("recipe-soulshot-d", "Recipe: Soulshot (D-Grade)", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RSD", l2dbId: 1804 }),
  item("recipe-soulshot-c", "Recipe: Soulshot (C-Grade)", "parts", "recipe", { itemType: "recipe", itemGrade: "c", iconText: "RSC", l2dbId: 1805 }),
  item("recipe-soulshot-b", "Recipe: Soulshot (B-Grade)", "parts", "recipe", { itemType: "recipe", itemGrade: "b", iconText: "RSB", l2dbId: 1806 }),
  item("recipe-soulshot-a", "Recipe: Soulshot (A-Grade)", "parts", "recipe", { itemType: "recipe", itemGrade: "a", iconText: "RSA", l2dbId: 1807 }),
  item("recipe-soulshot-s", "Recipe: Soulshot (S-Grade)", "parts", "recipe", { itemType: "recipe", itemGrade: "s", chronicles: interludePlus, iconText: "RSS", l2dbId: 1808 }),
  item("recipe-blessed-spiritshot-d", "Recipe: Blessed Spiritshot D", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RBD", l2dbId: 3953 }),
  item("recipe-blessed-spiritshot-c", "Recipe: Blessed Spiritshot C", "parts", "recipe", { itemType: "recipe", itemGrade: "c", iconText: "RBC", l2dbId: 3954 }),
  item("recipe-blessed-spiritshot-b", "Recipe: Blessed Spiritshot B", "parts", "recipe", { itemType: "recipe", itemGrade: "b", iconText: "RBB", l2dbId: 3955 }),
  item("recipe-blessed-spiritshot-a", "Recipe: Blessed Spiritshot A", "parts", "recipe", { itemType: "recipe", itemGrade: "a", iconText: "RBA", l2dbId: 3956 }),
  item("recipe-blessed-spiritshot-s", "Recipe: Blessed Spiritshot S", "parts", "recipe", { itemType: "recipe", itemGrade: "s", chronicles: interludePlus, iconText: "RBS", l2dbId: 3957 }),

  item("recipe-braided-hemp", "Recipe: Braided Hemp", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RBH" }),
  item("recipe-cokes", "Recipe: Cokes", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RCK" }),
  item("recipe-steel", "Recipe: Steel", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RST" }),
  item("recipe-cord", "Recipe: Cord", "parts", "recipe", { itemType: "recipe", itemGrade: "c", iconText: "RCD" }),
  item("recipe-leather", "Recipe: Leather", "parts", "recipe", { itemType: "recipe", itemGrade: "d", iconText: "RLT" }),
  item("recipe-silver-mold", "Recipe: Silver Mold", "parts", "recipe", { itemType: "recipe", itemGrade: "c", iconText: "RSM" }),
  item("recipe-high-grade-suede", "Recipe: High Grade Suede", "parts", "recipe", { itemType: "recipe", itemGrade: "b", chronicles: c4Plus, iconText: "RHS" }),
  item("recipe-mithril-alloy", "Recipe: Mithril Alloy", "parts", "recipe", { itemType: "recipe", itemGrade: "b", iconText: "RMA" }),
  item("recipe-maestro-mold", "Recipe: Maestro Mold", "parts", "recipe", { itemType: "recipe", iconText: "RMM", l2dbId: 4125, itemLevel: 6 }),
  item("recipe-oriharukon", "Recipe: Oriharukon", "parts", "recipe", { itemType: "recipe", itemGrade: "a", chronicles: c4Plus, iconText: "ROR" }),
  item("recipe-durable-metal-plate", "Recipe: Durable Metal Plate", "parts", "recipe", { itemType: "recipe", itemGrade: "s", chronicles: interludePlus, iconText: "RDM", iconFile: "etc_recipe_blue_i00.png", itemLevel: 4 }),
  item("recipe-sword-of-revolution-100", "Recipe: Sword of Revolution (100%)", "parts", "recipe", { itemType: "recipe", itemGrade: "c", iconText: "RSR", iconFile: "etc_recipe_blue_i00.png", itemLevel: 3 }),
  item("recipe-avadon-robe-60", "Recipe: Avadon Robe (60%)", "parts", "recipe", { itemType: "recipe", itemGrade: "b", chronicles: c4Plus, iconText: "RAR" }),
  item("recipe-avadon-robe-100", "Recipe: Avadon Robe (100%)", "parts", "recipe", { itemType: "recipe", itemGrade: "b", chronicles: c4Plus, iconText: "RAR" }),
  item("recipe-tallum-plate-armor-60", "Recipe: Sealed Tallum Plate Armor (60%)", "parts", "recipe", { itemType: "recipe", itemGrade: "a", chronicles: interludePlus, iconText: "RTP", l2dbId: 5418 }),
  item("recipe-tallum-plate-armor-100", "Recipe: Sealed Tallum Plate Armor (100%)", "parts", "recipe", { itemType: "recipe", itemGrade: "a", chronicles: interludePlus, iconText: "RTP", l2dbId: 5419 }),
  item("recipe-draconic-leather-armor-60", "Recipe: Draconic Leather Armor (60%)", "parts", "recipe", { itemType: "recipe", itemGrade: "s", chronicles: interludePlus, iconText: "RDL", iconFile: "etc_recipe_black_i00.png", itemLevel: 9 }),
  item("recipe-draconic-leather-armor-100", "Recipe: Draconic Leather Armor (100%)", "parts", "recipe", { itemType: "recipe", itemGrade: "s", chronicles: interludePlus, iconText: "RDL", iconFile: "etc_recipe_black_i00.png", itemLevel: 9 }),

  item("avadon-boots-design", "Avadon Boots Design", "parts", "boots", { chronicles: c4Plus, iconText: "AB", iconFile: "etc_pouch_brown_i00.png", itemGrade: "b" }),
  item("avadon-gloves-fabric", "Avadon Gloves Fabric", "parts", "gloves", { chronicles: c4Plus, iconText: "AG", iconFile: "etc_plate_silver_i00.png", itemGrade: "b" }),
  item("avadon-robe-fabric", "Avadon Robe Fabric", "parts", "armor", { chronicles: c4Plus, iconText: "AR", itemGrade: "b" }),
  item("blue-wolf-breastplate-part", "Blue Wolf Breastplate Part", "parts", "armor", { chronicles: c4Plus, iconText: "BW", itemGrade: "b" }),
  item("brigandine-helmet-part", "Brigandine Helmet Part", "parts", "helmet", { iconText: "BH", iconFile: "etc_pouch_brown_i00.png", itemGrade: "d" }),
  item("doom-shield-fragment", "Doom Shield Fragment", "parts", "shield", { chronicles: c4Plus, iconText: "DS", itemGrade: "b" }),
  item("draconic-leather-armor-part", "Draconic Leather Armor Part", "parts", "armor", { chronicles: interludePlus, iconText: "DLA", iconFile: "etc_leather_gray_i00.png", itemGrade: "s" }),
  item("majestic-circlet-design", "Majestic Circlet Design", "parts", "helmet", { chronicles: interludePlus, iconText: "MC", iconFile: "etc_pouch_brown_i00.png", itemGrade: "a" }),
  item("majestic-plate-armor-part", "Majestic Plate Armor Part", "parts", "armor", { chronicles: interludePlus, iconText: "MPA", iconFile: "etc_letter_red_i00.png", itemGrade: "a" }),
  item("sealed-arcana-mace-head", "Sealed Arcana Mace Head", "parts", "weapon", { chronicles: interludePlus, iconText: "AM", iconFile: "etc_squares_gray_i00.png", itemGrade: "s" }),
  item("sealed-dark-crystal-gaiters-pattern", "Sealed Dark Crystal Gaiters Pattern", "parts", "armor", { chronicles: interludePlus, iconText: "DC", itemGrade: "a" }),
  item("sealed-dynasty-blast-plate-part", "Sealed Dynasty Blast Plate Part", "parts", "armor", { chronicles: graciaPlus, iconText: "DBP", iconFile: "etc_plate_silver_i00.png", itemGrade: "s80" }),
  item("sealed-imperial-crusader-breastplate-part", "Sealed Imperial Crusader Breastplate Part", "parts", "armor", { chronicles: interludePlus, iconText: "IC", itemGrade: "s" }),
  item("sealed-tallum-helmet-design", "Sealed Tallum Helmet Design", "parts", "helmet", { chronicles: interludePlus, iconText: "TH", iconFile: "etc_pouch_brown_i00.png", itemGrade: "a" }),
  item("sword-of-revolution-blade", "Sword of Revolution Blade", "parts", "weapon", { iconText: "SR", itemGrade: "c" }),
  item("tallum-plate-armor-part", "Sealed Tallum Plate Armor Pattern", "parts", "armor", { chronicles: interludePlus, iconText: "TPA", itemGrade: "a" }),

  item("avadon-robe", "Avadon Robe", "crafted", "armor", {
    chronicles: c4Plus,
    iconText: "AR",
    itemType: "armor",
    itemGrade: "b",
    armorType: "robe",
    recipe: [{ id: "avadon-robe-fabric", qty: 13 }, { id: "crafted-leather", qty: 25 }, { id: "metallic-fiber", qty: 20 }, { id: "crystal-b", qty: 60 }]
  }),
  item("brigandine-helmet", "Brigandine Helmet", "crafted", "helmet", {
    iconText: "BH",
    itemType: "armor",
    itemGrade: "d",
    armorType: "helmet",
    recipe: [{ id: "brigandine-helmet-part", qty: 11 }, { id: "steel", qty: 24 }, { id: "leather", qty: 16 }, { id: "cord", qty: 12 }]
  }),
  item("doom-shield", "Doom Shield", "crafted", "shield", {
    chronicles: c4Plus,
    iconText: "DS",
    itemType: "armor",
    itemGrade: "b",
    armorType: "shield",
    recipe: [{ id: "doom-shield-fragment", qty: 13 }, { id: "mithril-alloy", qty: 15 }, { id: "crafted-leather", qty: 8 }, { id: "coarse-bone-powder", qty: 10 }]
  }),
  item("draconic-leather-armor", "Draconic Leather Armor", "crafted", "armor", {
    chronicles: interludePlus,
    iconText: "DLA",
    itemType: "armor",
    itemGrade: "s",
    armorType: "light",
    iconFile: "armor_t89_ul_i02.png",
    recipe: [{ id: "draconic-leather-armor-part", qty: 17 }, { id: "oriharukon", qty: 20 }, { id: "durable-metal-plate", qty: 12 }, { id: "maestro-holder", qty: 2 }, { id: "crystal-s", qty: 120 }]
  }),
  item("majestic-plate-armor", "Majestic Plate Armor", "crafted", "armor", {
    chronicles: interludePlus,
    iconText: "MPA",
    itemType: "armor",
    itemGrade: "a",
    armorType: "heavy",
    iconFile: "armor_t83_ul_i02.png",
    recipe: [{ id: "majestic-plate-armor-part", qty: 17 }, { id: "reinforced-plate", qty: 10 }, { id: "oriharukon", qty: 10 }, { id: "maestro-anvil-lock", qty: 1 }, { id: "crystal-a", qty: 90 }]
  }),
  item("sealed-arcana-mace", "Sealed Arcana Mace", "crafted", "weapon", {
    chronicles: interludePlus,
    iconText: "AM",
    itemType: "weapon",
    itemGrade: "s",
    iconFile: "weapon_arcana_mace_i00.png",
    recipe: [{ id: "sealed-arcana-mace-head", qty: 18 }, { id: "oriharukon", qty: 25 }, { id: "durable-metal-plate", qty: 16 }, { id: "maestro-holder", qty: 2 }, { id: "crystal-s", qty: 145 }]
  }),
  item("sealed-imperial-crusader-breastplate", "Sealed Imperial Crusader Breastplate", "crafted", "armor", {
    chronicles: interludePlus,
    iconText: "IC",
    itemType: "armor",
    itemGrade: "s",
    armorType: "heavy",
    recipe: [{ id: "sealed-imperial-crusader-breastplate-part", qty: 17 }, { id: "durable-metal-plate", qty: 16 }, { id: "oriharukon", qty: 18 }, { id: "maestro-anvil-lock", qty: 2 }, { id: "crystal-s", qty: 110 }]
  }),
  item("sword-of-revolution", "Sword of Revolution", "crafted", "weapon", {
    iconText: "SR",
    itemType: "weapon",
    itemGrade: "c",
    recipes: [
      {
        id: "100",
        label: "100%",
        chance: 100,
        ingredients: [
          { id: "recipe-sword-of-revolution-100", qty: 1 },
          { id: "sword-of-revolution-blade", qty: 12 },
          { id: "steel", qty: 50 },
          { id: "cokes", qty: 25 },
          { id: "crafted-leather", qty: 10 }
        ]
      }
    ]
  }),
  item("tallum-plate-armor", "Tallum Plate Armor", "crafted", "armor", {
    chronicles: interludePlus,
    iconText: "TPA",
    itemType: "armor",
    itemGrade: "a",
    armorType: "heavy",
    iconFile: "armor_t77_ul_i02.png",
    setBonus: {
      ru: "Tallum Heavy Set: STR +2, CON -2, скорость атаки +8%, переносимый вес +5759, сопротивление яду/кровотечению +80%. Со щитом: физическая защита щитом +8%.",
      en: "Tallum Heavy Set: STR +2, CON -2, attack speed +8%, weight limit +5759, poison/bleed resistance +80%. With shield: shield defense +8%.",
      es: "Set pesado Tallum: STR +2, CON -2, velocidad de ataque +8%, límite de peso +5759, resistencia a veneno/sangrado +80%. Con escudo: defensa con escudo +8%."
    },
    recipes: [
      {
        id: "60",
        label: "60%",
        chance: 60,
        ingredients: [
          { id: "recipe-tallum-plate-armor-60", qty: 1 },
          { id: "tallum-plate-armor-part", qty: 13 },
          { id: "maestro-mold", qty: 4 },
          { id: "varnish-of-purity", qty: 18 },
          { id: "asofe", qty: 36 },
          { id: "mithril-alloy", qty: 54 },
          { id: "crystal-b", qty: 63 },
          { id: "gemstone-b", qty: 156 }
        ]
      },
      {
        id: "100",
        label: "100%",
        chance: 100,
        ingredients: [
          { id: "recipe-tallum-plate-armor-100", qty: 1 },
          { id: "arcsmith-anvil", qty: 4 },
          { id: "tallum-plate-armor-part", qty: 13 },
          { id: "varnish-of-purity", qty: 18 },
          { id: "asofe", qty: 36 },
          { id: "mithril-alloy", qty: 54 },
          { id: "crystal-b", qty: 118 },
          { id: "gemstone-b", qty: 142 }
        ]
      }
    ]
  })
];

function normalizeName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function mergeItems(primaryItems, secondaryItems) {
  const merged = primaryItems.map((item) => ({ ...item, chronicles: item.chronicles || all }));
  const seenIds = new Set(merged.map((item) => item.id));
  const byL2dbId = new Map(merged.filter((item) => item.l2dbId).map((item) => [item.l2dbId, item]));
  const byName = new Map(merged.map((item) => [normalizeName(item.name), item]));
  const aliases = new Map();

  function enrichExisting(existing, incoming) {
    for (const key of ["itemLevel", "iconFile", "craftOutputQty", "recipe", "recipes"]) {
      if (existing[key] === undefined && incoming[key] !== undefined) existing[key] = incoming[key];
    }
  }

  for (const item of secondaryItems) {
    const normalizedName = normalizeName(item.name);
    const duplicate = (item.l2dbId && byL2dbId.get(item.l2dbId)) || byName.get(normalizedName);
    if (duplicate) {
      aliases.set(item.id, duplicate.id);
      enrichExisting(duplicate, item);
      continue;
    }

    if (seenIds.has(item.id)) continue;
    const normalizedItem = { ...item, chronicles: item.chronicles || (item.id.startsWith("l2j-") ? ["high-five"] : all) };
    merged.push(normalizedItem);
    seenIds.add(item.id);
    if (item.l2dbId) byL2dbId.set(item.l2dbId, normalizedItem);
    byName.set(normalizedName, normalizedItem);
  }

  return merged.map((item) => ({
    ...item,
    recipe: item.recipe?.map((part) => ({ ...part, id: aliases.get(part.id) || part.id })),
    recipes: item.recipes?.map((recipe) => ({
      ...recipe,
      ingredients: recipe.ingredients.map((part) => ({ ...part, id: aliases.get(part.id) || part.id }))
    }))
  }));
}

export const items = mergeItems(manualItems, l2jGeneratedItems);

export function isInChronicle(item, chronicleId) {
  return item.chronicles.includes(chronicleId);
}

export function getItemById(id) {
  return items.find((item) => item.id === id);
}

export function isResource(item) {
  return Boolean(item && resourceGrades.has(item.grade) && item.itemType !== "shot");
}

export function getResourceCategory(item, visited = new Set()) {
  if (!isResource(item)) return null;
  if (item.resourceCategory) return item.resourceCategory;
  if (!item.recipe) return "simple";
  if (visited.has(item.id)) return "complex";

  const nextVisited = new Set(visited);
  nextVisited.add(item.id);
  const ingredientCategories = item.recipe.map((part) => getResourceCategory(getItemById(part.id), nextVisited));

  if (ingredientCategories.every((category) => category === "simple")) return "compound";
  return "complex";
}

export function getItemDisplayLabel(item, t) {
  const resourceCategory = getResourceCategory(item);
  if (!resourceCategory) return null;
  const labelKey = resourceCategoryLabelKeys[resourceCategory];
  if (labelKey && t) return t(labelKey);
  return resourceCategoryLabels[resourceCategory];
}

export function isCosmeticAccessory(item) {
  if (!item) return false;
  const name = item.name.toLowerCase();
  return /party mask|cat ears|raccoon ears|rabbit ears|hair\s?pin|hairpin|eye patch|eyepatch|party hat|feathered hat|goggles|demon horns|fairy antennae|skeleton circlet|shark hat|horn cap|penguin hat|turban|turtle hat|cow hat/.test(name);
}

export function isCosmeticAccessoryPart(item) {
  if (!item) return false;
  const name = item.name.toLowerCase();
  return /party mask fabric|hair pin piece|hairpin piece|eye patch material|eyepatch strap|ears fabric|piece of .*hairpin|party hat fabric|feathered hat fabric|goggles fabric|horn of victory fragment|fairy antennae piece|skeleton circlet piece|fabric of .*hat|fabric of .*cap|fabric of .*turban/.test(name);
}

export function getMaterialGroup(item) {
  if (item.materialGroup) return item.materialGroup;
  if (item.grade === "crafted") return "equipment";
  if (item.itemType === "recipe") return "recipes";
  if (item.itemType === "shot") return "shots";
  if (item.grade === "parts" && isCosmeticAccessoryPart(item)) return "accessory-parts";
  if (item.grade === "parts") return "parts";
  if (item.id.includes("crystal") || item.id.includes("gemstone")) return "crystals-gemstones";
  if (item.id === "ancient-adenas" || item.id.includes("seal-stone")) return "currency-stones";
  return "resources";
}

export function getEquipmentGrade(item) {
  if (item.itemGrade) return item.itemGrade;
  if (item.name.includes("Dynasty")) return "s80";
  if (item.name.includes("Draconic") || item.name.includes("Imperial") || item.name.includes("Arcana")) return "s";
  if (item.name.includes("Majestic") || item.name.includes("Tallum") || item.name.includes("Dark Crystal")) return "a";
  if (item.name.includes("Avadon") || item.name.includes("Blue Wolf") || item.name.includes("Doom")) return "b";
  if (item.name.includes("Brigandine")) return "d";
  if (item.name.includes("Sword of Revolution")) return "c";
  return "no";
}

export function getEquipmentType(item) {
  if (isCosmeticAccessory(item)) return "accessory";
  if (item.itemType && item.itemType !== "recipe" && item.itemType !== "shot") return item.itemType;
  if (item.icon === "weapon") return "weapon";
  if (["armor", "helmet", "shield", "boots", "gloves"].includes(item.icon)) return "armor";
  if (item.icon === "jewelry") return "jewelry";
  return "other";
}

export function getArmorWeight(item) {
  if (item.armorType) return item.armorType;
  const name = item.name.toLowerCase();
  if (name.includes("robe")) return "robe";
  if (name.includes("leather")) return "light";
  if (name.includes("shield")) return "shield";
  if (name.includes("helmet") || name.includes("circlet")) return "helmet";
  if (name.includes("boots")) return "boots";
  if (name.includes("gloves")) return "gloves";
  if (name.includes("plate") || name.includes("brigandine") || name.includes("doom") || name.includes("imperial")) return "heavy";
  return "other";
}

export function getEquipmentGroup(item) {
  return `${getEquipmentGrade(item)}-grade-${getEquipmentType(item)}`;
}

export function getConsumers(itemId, chronicleId) {
  return items.filter((item) => {
    if (!isInChronicle(item, chronicleId) || !item.recipe) return false;
    return item.recipe.some((part) => part.id === itemId);
  });
}
