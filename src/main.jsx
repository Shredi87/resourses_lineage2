import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  getConsumers,
  getEquipmentGrade,
  getEquipmentType,
  getMaterialGroup,
  itemGradeOrder,
  itemTypeOrder,
  isInChronicle,
  isResource,
  items
} from "./items";
import { getTranslator } from "./i18n";
import { createEmptyMarket, loadPersistentState, loadState, savePersistentState } from "./storage";
import { resolveRulesetItems } from "./rulesets";
import { CatalogPanel } from "./components/CatalogPanel";
import { DetailPanel } from "./components/DetailPanel";
import { TopBar } from "./components/TopBar";
import {
  addServerProfileOption,
  calculateCraftCostWithRecipe,
  createId,
  defaultServerProfile,
  getActiveRecipe,
  getEntries,
  getRecipeVariants,
  getSortRank,
  gradeTitleKeys,
  materialGroups,
  mergeImportedMarket,
  migrateRulesetMarket,
  migrateRulesetSelectedId,
  normalizeCustomItem,
  normalizeMarket,
  normalizeServerProfiles,
  sortBookItems,
  sortCrystalGemstoneItems,
  sortEnhancementItems,
  sortEquipmentItems,
  sortMarketItems,
  sortMarketEntries,
  syncServerProfiles,
  typeTitleKeys
} from "./market-utils";
import "./styles.css";


function App() {
  const initialState = loadState();
  const initialServerProfiles = normalizeServerProfiles(initialState);
  const initialServerId = initialServerProfiles.some((profile) => profile.id === initialState?.activeServerId)
    ? initialState.activeServerId
    : initialServerProfiles[0].id;
  const initialServerProfile = initialServerProfiles.find((profile) => profile.id === initialServerId) || initialServerProfiles[0];
  const [chronicleId, setChronicleId] = useState(initialServerProfile.chronicleId || "interlude");
  const [rulesetId, setRulesetId] = useState(initialServerProfile.rulesetId || "vanilla");
  const [mode, setMode] = useState(initialState?.mode || "sell");
  const [serverProfiles, setServerProfiles] = useState(initialServerProfiles);
  const [activeServerId, setActiveServerId] = useState(initialServerId);
  const [market, setMarket] = useState(normalizeMarket(initialServerProfiles.find((profile) => profile.id === initialServerId)?.market));
  const [theme, setTheme] = useState(initialState?.theme || "dark");
  const [language, setLanguage] = useState(initialState?.language || "ru");
  const [contentTab, setContentTab] = useState(initialState?.contentTab || "materials");
  const [expandedGroups, setExpandedGroups] = useState({});
  const [recipeVariantByItem, setRecipeVariantByItem] = useState({});
  const [entrySort, setEntrySort] = useState("default");
  const [entrySortOpen, setEntrySortOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [entriesCollapsed, setEntriesCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(migrateRulesetSelectedId(initialState?.selectedId || "animal-bone", initialServerProfile.rulesetId));
  const [form, setForm] = useState({ price: "", qty: "", trader: "" });
  const [persistentLoaded, setPersistentLoaded] = useState(!window.lineage2MarketStorage);
  const fileInputRef = useRef(null);
  const priceInputRef = useRef(null);
  const profileSelectRef = useRef(null);
  const firstRunProfilePromptRef = useRef(false);
  const t = useMemo(() => getTranslator(language), [language]);
  const activeServerProfile = serverProfiles.find((profile) => profile.id === activeServerId) || serverProfiles[0] || defaultServerProfile;
  const syncedServerProfiles = useMemo(
    () => syncServerProfiles(serverProfiles, activeServerId, market, rulesetId, chronicleId),
    [serverProfiles, activeServerId, market, rulesetId, chronicleId]
  );

  useEffect(() => {
    let alive = true;

    loadPersistentState().then((persistentState) => {
      if (!alive || !persistentState) {
        if (alive) setPersistentLoaded(true);
        return;
      }

      const profiles = normalizeServerProfiles(persistentState);
      const nextServerId = profiles.some((profile) => profile.id === persistentState.activeServerId)
        ? persistentState.activeServerId
        : profiles[0].id;

      const nextProfile = profiles.find((profile) => profile.id === nextServerId) || profiles[0];
      setChronicleId(nextProfile.chronicleId || "interlude");
      setRulesetId(nextProfile.rulesetId || "vanilla");
      setMode(persistentState.mode || "sell");
      setServerProfiles(profiles);
      setActiveServerId(nextServerId);
      setMarket(normalizeMarket(profiles.find((profile) => profile.id === nextServerId)?.market));
      setTheme(persistentState.theme || "dark");
      setLanguage(persistentState.language || "ru");
      setContentTab(persistentState.contentTab || "materials");
      setSelectedId(migrateRulesetSelectedId(persistentState.selectedId || "animal-bone", nextProfile.rulesetId));
      setPersistentLoaded(true);
    });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!persistentLoaded) return;
    savePersistentState({ chronicleId, rulesetId, mode, market, serverProfiles: syncedServerProfiles, activeServerId, selectedId, theme, language, contentTab });
  }, [persistentLoaded, chronicleId, rulesetId, mode, market, syncedServerProfiles, activeServerId, selectedId, theme, language, contentTab]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language;
  }, [theme, language]);

  useEffect(() => {
    function handleClickAway(event) {
      if (!profileSelectRef.current?.contains(event.target)) setProfileMenuOpen(false);
    }

    document.addEventListener("mousedown", handleClickAway);
    return () => document.removeEventListener("mousedown", handleClickAway);
  }, []);

  useEffect(() => {
    if (!persistentLoaded || initialState || firstRunProfilePromptRef.current) return;
    firstRunProfilePromptRef.current = true;

    const name = window.prompt(t("firstProfilePrompt"), t("newProfileDefaultName").replace("{number}", "1"))?.trim();
    if (!name) return;

    setServerProfiles((current) => current.map((profile) => (profile.id === activeServerId ? { ...profile, name } : profile)));
  }, [persistentLoaded, initialState, activeServerId, t]);

  const customItems = useMemo(() => (Array.isArray(market.customItems) ? market.customItems.map(normalizeCustomItem) : []), [market.customItems]);
  const allItems = useMemo(() => resolveRulesetItems([...items, ...customItems], rulesetId), [customItems, rulesetId]);
  const itemById = useMemo(() => new Map(allItems.map((item) => [item.id, item])), [allItems]);
  const itemLookup = (itemId) => itemById.get(itemId);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return allItems
      .filter((item) => isInChronicle(item, chronicleId))
      .filter((item) => item.name.toLowerCase().includes(normalizedQuery))
      .sort((a, b) => {
        if (contentTab === "materials") {
          const groupA = getMaterialGroup(a);
          const groupB = getMaterialGroup(b);
          if (groupA !== groupB) return materialGroups.findIndex(([id]) => id === groupA) - materialGroups.findIndex(([id]) => id === groupB);
          if (groupA === "resources") {
            const rankDiff = getSortRank(a) - getSortRank(b);
            return rankDiff || a.name.localeCompare(b.name);
          }
          if (groupA === "crystals-gemstones") return sortCrystalGemstoneItems(a, b);
          if (groupA === "enchant-scrolls") return sortEnhancementItems(a, b);
          if (groupA === "books") return sortBookItems(a, b);
          return sortMarketItems(a, b);
        }
        return sortEquipmentItems(a, b);
      });
  }, [allItems, chronicleId, contentTab, query]);

  const groupedItems = useMemo(() => {
    if (contentTab === "equipment") return [];
    const groupDefs = materialGroups;
    const groups = groupDefs.map(([id, titleKey]) => ({ id, titleKey, items: [] }));
    const byId = new Map(groups.map((group) => [group.id, group]));

    for (const item of filteredItems) {
      const groupId = getMaterialGroup(item);
      const group = byId.get(groupId);
      if (group) group.items.push(item);
    }

    return groups.filter((group) => group.items.length > 0 || group.id === "custom");
  }, [contentTab, filteredItems]);

  const equipmentTree = useMemo(() => {
    if (contentTab !== "equipment") return [];
    const craftedItems = filteredItems.filter((item) => item.grade === "crafted");
    return itemGradeOrder
      .map((grade) => {
        const typeGroups = itemTypeOrder
          .map((type) => ({
            id: `${grade}-${type}`,
            titleKey: typeTitleKeys[type],
            items: craftedItems
              .filter((item) => getEquipmentGrade(item) === grade && getEquipmentType(item) === type)
              .sort(sortEquipmentItems)
          }))
          .filter((group) => group.items.length > 0);

        return {
          id: grade,
          titleKey: gradeTitleKeys[grade],
          typeGroups
        };
      })
      .filter((group) => group.typeGroups.length > 0);
  }, [contentTab, filteredItems]);

  const visibleItems = useMemo(() => {
    if (contentTab === "equipment") return equipmentTree.flatMap((gradeGroup) => gradeGroup.typeGroups.flatMap((typeGroup) => typeGroup.items));
    return groupedItems.flatMap((group) => group.items);
  }, [contentTab, equipmentTree, groupedItems]);

  const selectedItem = useMemo(() => {
    const item = allItems.find((candidate) => candidate.id === selectedId);
    return item && isInChronicle(item, chronicleId) ? item : visibleItems[0];
  }, [allItems, chronicleId, selectedId, visibleItems]);

  useEffect(() => {
    setForm({ price: "", qty: "", trader: "" });
    focusPriceInput();
  }, [selectedItem?.id]);

  const canAddEntry = Boolean(selectedItem && Number(form.price) > 0 && Number(form.qty) > 0);
  const selectedEntries = getEntries(market, mode, selectedItem?.id);
  const sortedSelectedEntries = sortMarketEntries(selectedEntries, mode, entrySort);
  const selectedRecipeIndex = recipeVariantByItem[selectedItem?.id] || 0;
  const selectedRecipeVariants = getRecipeVariants(selectedItem);
  const selectedRecipe = selectedItem ? getActiveRecipe(selectedItem, selectedRecipeIndex) : null;
  const minCraft = selectedItem ? calculateCraftCostWithRecipe(selectedItem, selectedRecipe, market, mode, "min", new Set(), itemLookup) : null;
  const maxCraft = selectedItem ? calculateCraftCostWithRecipe(selectedItem, selectedRecipe, market, mode, "max", new Set(), itemLookup) : null;
  const consumers = selectedItem ? getConsumers(selectedItem.id, chronicleId).filter(isResource) : [];

  function addEntry(event) {
    event.preventDefault();
    const price = Number(form.price);
    const qty = Number(form.qty);
    if (!canAddEntry) return;

    const entry = {
      id: createId(),
      price,
      qty,
      trader: form.trader.trim() || "Без ника",
      createdAt: new Date().toISOString()
    };

    setMarket((current) => ({
      ...current,
      [mode]: {
        ...current[mode],
        [selectedItem.id]: [entry, ...(current[mode]?.[selectedItem.id] || [])]
      }
    }));
    setForm({ price: "", qty: "", trader: "" });
    focusPriceInput();
  }

  function focusPriceInput() {
    requestAnimationFrame(() => priceInputRef.current?.focus());
  }

  function removeEntry(entryId) {
    if (!selectedItem) return;
    setMarket((current) => ({
      ...current,
      [mode]: {
        ...current[mode],
        [selectedItem.id]: getEntries(current, mode, selectedItem.id).filter((entry) => entry.id !== entryId)
      }
    }));
  }

  function clearSelectedEntries() {
    if (!selectedItem || !selectedEntries.length) return;
    if (!window.confirm(t("clearRecordsConfirm"))) return;

    setMarket((current) => ({
      ...current,
      [mode]: {
        ...current[mode],
        [selectedItem.id]: []
      }
    }));
  }

  function addCustomItem() {
    const name = window.prompt(t("customItemPrompt"))?.trim();
    if (!name) return;

    const customItem = normalizeCustomItem({
      id: `custom-${createId()}`,
      name
    });

    setMarket((current) => ({
      ...normalizeMarket(current),
      customItems: [...(current.customItems || []).map(normalizeCustomItem), customItem]
    }));
    setContentTab("materials");
    setExpandedGroups((current) => ({ ...current, custom: true }));
    setSelectedId(customItem.id);
  }

  function exportJson(payload, name) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportDataOnly() {
    if (serverProfiles.length > 1 && !window.confirm(t("exportProfileConfirm").replace("{profile}", activeServerProfile.name))) return;
    exportJson(
      { type: "lineage2-market-data", version: 1, profile: activeServerProfile.name, market },
      `lineage2-market-data-${activeServerProfile.name.replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-|-$/g, "") || "profile"}.json`
    );
  }

  async function importData(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.market) {
        if (serverProfiles.length > 1 && !window.confirm(t("importProfileConfirm").replace("{profile}", activeServerProfile.name))) return;
        const importedMarket = migrateRulesetMarket(parsed.market, rulesetId);
        const hasCustomNotes = importedMarket.customItems.length > 0;
        if (hasCustomNotes && !window.confirm(t("importCustomNotesConfirm"))) {
          setMarket((current) => mergeImportedMarket(current, importedMarket, false));
          return;
        }

        setMarket((current) => mergeImportedMarket(current, importedMarket, true));
      }
    } finally {
      event.target.value = "";
    }
  }

  function handleServerProfileChange(nextServerId) {
    if (nextServerId === addServerProfileOption) {
      setProfileMenuOpen(false);
      const name = window.prompt(t("newProfilePrompt"), t("newProfileDefaultName").replace("{number}", String(serverProfiles.length + 1)))?.trim();
      if (!name) return;

      const nextProfile = { id: createId(), name, rulesetId, chronicleId, market: createEmptyMarket() };
      setServerProfiles([...syncedServerProfiles, nextProfile]);
      setActiveServerId(nextProfile.id);
      setMarket(nextProfile.market);
      return;
    }

    const nextProfile = syncedServerProfiles.find((profile) => profile.id === nextServerId);
    if (!nextProfile) return;

    setServerProfiles(syncedServerProfiles);
    setActiveServerId(nextProfile.id);
    setMarket(normalizeMarket(nextProfile.market));
    setRulesetId(nextProfile.rulesetId || "vanilla");
    setChronicleId(nextProfile.chronicleId || "interlude");
    setProfileMenuOpen(false);
  }

  function renameActiveProfile() {
    setProfileMenuOpen(false);
    const name = window.prompt(t("renameProfilePrompt"), activeServerProfile.name)?.trim();
    if (!name) return;

    setServerProfiles(syncedServerProfiles.map((profile) => (profile.id === activeServerId ? { ...profile, name } : profile)));
  }

  function toggleGroup(groupId) {
    setExpandedGroups((current) => ({ ...current, [groupId]: !current[groupId] }));
  }

  return (
    <main className="app-shell">
      <TopBar
        activeServerProfile={activeServerProfile}
        chronicleId={chronicleId}
        exportDataOnly={exportDataOnly}
        fileInputRef={fileInputRef}
        handleServerProfileChange={handleServerProfileChange}
        importData={importData}
        language={language}
        rulesetId={rulesetId}
        profileMenuOpen={profileMenuOpen}
        profileSelectRef={profileSelectRef}
        renameActiveProfile={renameActiveProfile}
        serverProfiles={serverProfiles}
        setChronicleId={setChronicleId}
        setLanguage={setLanguage}
        setProfileMenuOpen={setProfileMenuOpen}
        setRulesetId={setRulesetId}
        setTheme={setTheme}
        t={t}
        theme={theme}
      />

      <section className="workspace">
        <CatalogPanel
          addCustomItem={addCustomItem}
          contentTab={contentTab}
          equipmentTree={equipmentTree}
          expandedGroups={expandedGroups}
          groupedItems={groupedItems}
          market={market}
          mode={mode}
          query={query}
          selectedItem={selectedItem}
          setContentTab={setContentTab}
          setExpandedGroups={setExpandedGroups}
          setMode={setMode}
          setQuery={setQuery}
          setSelectedId={setSelectedId}
          t={t}
          toggleGroup={toggleGroup}
        />

        <DetailPanel
          addEntry={addEntry}
          canAddEntry={canAddEntry}
          clearSelectedEntries={clearSelectedEntries}
          consumers={consumers}
          entriesCollapsed={entriesCollapsed}
          entrySort={entrySort}
          entrySortOpen={entrySortOpen}
          form={form}
          language={language}
          itemLookup={itemLookup}
          market={market}
          maxCraft={maxCraft}
          minCraft={minCraft}
          mode={mode}
          priceInputRef={priceInputRef}
          removeEntry={removeEntry}
          rulesetId={rulesetId}
          selectedEntries={selectedEntries}
          selectedItem={selectedItem}
          selectedRecipe={selectedRecipe}
          selectedRecipeVariants={selectedRecipeVariants}
          setEntriesCollapsed={setEntriesCollapsed}
          setEntrySort={setEntrySort}
          setEntrySortOpen={setEntrySortOpen}
          setForm={setForm}
          setSelectedId={setSelectedId}
          sortedSelectedEntries={sortedSelectedEntries}
          t={t}
        />
      </section>
    </main>
  );
}


const rootElement = document.getElementById("root");
const appRoot = rootElement.__lineageMarketRoot || createRoot(rootElement);
rootElement.__lineageMarketRoot = appRoot;
appRoot.render(<App />);
