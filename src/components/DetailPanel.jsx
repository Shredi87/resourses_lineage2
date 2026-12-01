import React from "react";
import { ArrowDownUp, ChevronRight, Database, ExternalLink, PackageOpen, Plus, Trash2 } from "lucide-react";
import { getItemDisplayLabel } from "../items";
import { entrySortOptions, formatPrice, getStats, numberFormat } from "../market-utils";
import { getRulesetWikiUrl } from "../rulesets";
import { CraftCostBlock, ItemBonusDetails, RecipeBlock, RecipeComparisonBlock, UnsealingBlock } from "./RecipeBlocks";
import { ItemIcon } from "./ItemIcon";
import { StatCard } from "./StatCard";

export function DetailPanel({
  addEntry,
  canAddEntry,
  clearSelectedEntries,
  consumers,
  entriesCollapsed,
  entrySort,
  entrySortOpen,
  form,
  itemLookup,
  language,
  market,
  maxCraft,
  minCraft,
  mode,
  priceInputRef,
  removeEntry,
  rulesetId,
  selectedEntries,
  selectedItem,
  selectedRecipe,
  selectedRecipeVariants,
  setEntriesCollapsed,
  setEntrySort,
  setEntrySortOpen,
  setForm,
  setSelectedId,
  sortedSelectedEntries,
  t
}) {
  const selectedLabel = selectedItem ? getItemDisplayLabel(selectedItem, t) : null;
  const wikiUrl = getRulesetWikiUrl(selectedItem, rulesetId);

  return (
    <section className="detail-column">
      <section className="panel detail-panel">
        <div className="detail-heading">
          <div className="detail-title">
            {selectedItem ? <ItemIcon item={selectedItem} size="large" /> : <PackageOpen size={34} />}
            <div>
              {selectedItem ? (
                selectedLabel ? <p className="eyebrow">{selectedLabel}</p> : null
              ) : (
                <p className="eyebrow">{t("noSelection")}</p>
              )}
              <h2>{selectedItem?.name || t("chooseResource")}</h2>
            </div>
          </div>
          {wikiUrl ? (
            <a
              className="wiki-link-button"
              href={wikiUrl}
              target="_blank"
              rel="noreferrer"
              title={t("openProjectWiki")}
              aria-label={t("openProjectWiki")}
            >
              <ExternalLink size={18} />
            </a>
          ) : null}
        </div>

        {selectedItem && selectedRecipeVariants.length <= 1 ? (
          <ItemBonusDetails item={selectedItem} language={language} t={t} />
        ) : null}

        <form className="entry-form" onSubmit={addEntry}>
          <label>
            {t("price")}
            <input
              ref={priceInputRef}
              type="number"
              min="1"
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
              placeholder={t("pricePlaceholder")}
            />
          </label>
          <label>
            {t("quantity")}
            <input
              type="number"
              min="1"
              value={form.qty}
              onChange={(event) => setForm({ ...form, qty: event.target.value })}
              placeholder={t("quantityPlaceholder")}
            />
          </label>
          <label>
            {t("trader")}
            <input
              value={form.trader}
              onChange={(event) => setForm({ ...form, trader: event.target.value })}
              placeholder={t("traderPlaceholder")}
            />
          </label>
          <button type="submit" disabled={!canAddEntry}>
            <Plus size={18} /> {t("add")}
          </button>
        </form>

        <div className="stats-grid">
          <StatCard title={t("minPrice")} value={getStats(selectedEntries)?.min} t={t} />
          <StatCard title={t("maxPrice")} value={getStats(selectedEntries)?.max} t={t} />
          <StatCard title={t("average")} value={getStats(selectedEntries)?.avg} t={t} />
        </div>

        <div className="entries-list">
          <div className="section-title">
            <Database size={18} />
            <span>{t("enteredRecords")}</span>
            <button type="button" className="entry-collapse-button" onClick={() => setEntriesCollapsed((current) => !current)} title={entriesCollapsed ? t("expandRecords") : t("collapseRecords")}>
              <ChevronRight size={16} className={entriesCollapsed ? "" : "expanded"} />
            </button>
            <div className="entry-sort-menu">
              <button type="button" className="entry-sort-button" onClick={() => setEntrySortOpen((current) => !current)} title={t(`entrySort_${entrySort}`)}>
                <ArrowDownUp size={16} />
              </button>
              {entrySortOpen ? (
                <div className="entry-sort-dropdown">
                  {entrySortOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={entrySort === option ? "active" : ""}
                      onClick={() => {
                        setEntrySort(option);
                        setEntrySortOpen(false);
                      }}
                    >
                      {t(`entrySort_${option}`)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button type="button" className="entry-clear-button" onClick={clearSelectedEntries} disabled={!selectedEntries.length} title={t("clearRecords")}>
              <Trash2 size={16} />
            </button>
          </div>
          {!entriesCollapsed && sortedSelectedEntries.length ? (
            sortedSelectedEntries.map((entry) => (
              <div className="entry-row" key={entry.id}>
                <div>
                  <strong>{formatPrice(entry.price, t)}</strong>
                  <span>{numberFormat.format(entry.qty)} {t("pieces")} · {entry.trader}</span>
                </div>
                <button type="button" onClick={() => removeEntry(entry.id)} title={t("deleteRecord")}>
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          ) : !entriesCollapsed ? (
            <p className="empty">{t("noRecords")}</p>
          ) : null}
        </div>
      </section>

      {(selectedRecipe || selectedItem?.unsealingOptions?.length || consumers.length > 0) ? (
        <section className="panel recipe-panel">
          <div className="section-title">
            <ArrowDownUp size={18} />
            <span>{t("craftAndUsage")}</span>
          </div>

          {selectedRecipe ? (
            <>
              {selectedRecipeVariants.length > 1 ? (
                <RecipeComparisonBlock item={selectedItem} variants={selectedRecipeVariants} market={market} mode={mode} t={t} language={language} itemLookup={itemLookup} />
              ) : (
                <>
                  <CraftCostBlock item={selectedItem} minCraft={minCraft} maxCraft={maxCraft} t={t} />
                  <RecipeBlock item={selectedItem} recipe={selectedRecipe} market={market} mode={mode} t={t} itemLookup={itemLookup} />
                </>
              )}
            </>
          ) : null}

          {selectedItem?.unsealingOptions?.length ? (
            <UnsealingBlock options={selectedItem.unsealingOptions} market={market} mode={mode} t={t} itemLookup={itemLookup} />
          ) : null}

          {consumers.length ? (
            <div className="consumer-list">
              <h3>{t("whatCanBeCrafted")}</h3>
              {consumers.map((item) => (
                <button key={item.id} type="button" onClick={() => setSelectedId(item.id)}>
                  <ItemIcon item={item} size="small" /> {item.name}
                </button>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </section>
  );
}
