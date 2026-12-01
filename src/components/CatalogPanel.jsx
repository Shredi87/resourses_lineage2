import React from "react";
import { ChevronRight, FoldVertical, Plus, Search } from "lucide-react";
import { getItemDisplayLabel } from "../items";
import { contentTabs, formatPrice, getEntries, getStats, tabs } from "../market-utils";
import { ItemIcon } from "./ItemIcon";

export function CatalogPanel({
  addCustomItem,
  contentTab,
  equipmentTree,
  expandedGroups,
  groupedItems,
  market,
  mode,
  query,
  selectedItem,
  setContentTab,
  setExpandedGroups,
  setMode,
  setQuery,
  setSelectedId,
  t,
  toggleGroup
}) {
  const catalogItems = [
    ...groupedItems.flatMap((group) => group.items),
    ...equipmentTree.flatMap((gradeGroup) => gradeGroup.typeGroups.flatMap((typeGroup) => typeGroup.items))
  ];
  const duplicateNameCounts = catalogItems.reduce((counts, item) => {
    const key = item.name.toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
    return counts;
  }, new Map());

  function renderItemRow(item) {
    const stats = getStats(getEntries(market, mode, item.id));
    const displayLabel = getItemDisplayLabel(item, t);
    const showGameId = item.l2dbId && duplicateNameCounts.get(item.name.toLowerCase()) > 1;
    return (
      <tr
        key={item.id}
        className={selectedItem?.id === item.id ? "selected" : ""}
        onClick={() => setSelectedId(item.id)}
      >
        <td>
          <div className="item-cell">
            <ItemIcon item={item} />
            <div>
              <span>{item.name}</span>
              {displayLabel ? <small>{displayLabel}</small> : null}
              {showGameId ? <small>{t("gameItemId")}: {item.l2dbId}</small> : null}
            </div>
          </div>
        </td>
        <td>{stats ? formatPrice(stats.min, t) : "-"}</td>
        <td>{stats ? formatPrice(stats.max, t) : "-"}</td>
        <td>{stats ? formatPrice(stats.avg, t) : "-"}</td>
        <td>{stats?.count || 0}</td>
      </tr>
    );
  }

  return (
    <aside className="panel resource-panel">
      <div className="tabs" role="tablist" aria-label="Тип торговой записи">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={mode === tab ? "active" : ""}
            onClick={() => setMode(tab)}
          >
            {t(tab)}
          </button>
        ))}
      </div>

      <div className="content-tabs" role="tablist" aria-label="Каталог">
        {contentTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={contentTab === tab ? "active" : ""}
            onClick={() => {
              setContentTab(tab);
              setExpandedGroups({});
            }}
          >
            {t(tab)}
          </button>
        ))}
      </div>

      <div className="search-row">
        <Search size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} />
        <button type="button" className="collapse-all-button" onClick={() => setExpandedGroups({})} title={t("collapseAll")}>
          <FoldVertical size={16} />
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("resource")}</th>
              <th>{t("min")}</th>
              <th>{t("max")}</th>
              <th>{t("average")}</th>
              <th>{t("recordsShort")}</th>
            </tr>
          </thead>
          <tbody>
            {groupedItems.map((group) => {
              const isExpanded = Boolean(expandedGroups[group.id]);
              const recordsCount = group.items.reduce((count, item) => count + getEntries(market, mode, item.id).length, 0);

              return (
                <React.Fragment key={group.id}>
                  <tr className="group-row" onClick={() => toggleGroup(group.id)}>
                    <td colSpan="5">
                      <button type="button" className="group-toggle">
                        <ChevronRight size={17} className={isExpanded ? "expanded" : ""} />
                        <span>{t(group.titleKey)}</span>
                        <small>{group.items.length} · {recordsCount} {t("recordsCount")}</small>
                      </button>
                    </td>
                  </tr>
                  {isExpanded && group.id === "custom" ? (
                    <tr>
                      <td colSpan="5">
                        <button type="button" className="custom-row-button" onClick={addCustomItem}>
                          <Plus size={16} />
                          <span>{t("addCustomItem")}</span>
                        </button>
                      </td>
                    </tr>
                  ) : null}
                  {isExpanded ? group.items.map(renderItemRow) : null}
                </React.Fragment>
              );
            })}
            {equipmentTree.map((gradeGroup) => {
              const gradeExpanded = Boolean(expandedGroups[`grade:${gradeGroup.id}`]);
              const gradeItems = gradeGroup.typeGroups.flatMap((typeGroup) => typeGroup.items);
              const recordsCount = gradeItems.reduce((count, item) => count + getEntries(market, mode, item.id).length, 0);

              return (
                <React.Fragment key={gradeGroup.id}>
                  <tr className="group-row grade-row" onClick={() => toggleGroup(`grade:${gradeGroup.id}`)}>
                    <td colSpan="5">
                      <button type="button" className="group-toggle">
                        <ChevronRight size={17} className={gradeExpanded ? "expanded" : ""} />
                        <span>{t(gradeGroup.titleKey)}</span>
                        <small>{gradeItems.length} · {recordsCount} {t("recordsCount")}</small>
                      </button>
                    </td>
                  </tr>
                  {gradeExpanded ? gradeGroup.typeGroups.map((typeGroup) => {
                    const typeExpanded = Boolean(expandedGroups[`type:${typeGroup.id}`]);
                    const typeRecordsCount = typeGroup.items.reduce((count, item) => count + getEntries(market, mode, item.id).length, 0);

                    return (
                      <React.Fragment key={typeGroup.id}>
                        <tr className="group-row type-row" onClick={() => toggleGroup(`type:${typeGroup.id}`)}>
                          <td colSpan="5">
                            <button type="button" className="group-toggle nested-toggle">
                              <ChevronRight size={16} className={typeExpanded ? "expanded" : ""} />
                              <span>{t(typeGroup.titleKey)}</span>
                              <small>{typeGroup.items.length} · {typeRecordsCount} {t("recordsCount")}</small>
                            </button>
                          </td>
                        </tr>
                        {typeExpanded ? typeGroup.items.map(renderItemRow) : null}
                      </React.Fragment>
                    );
                  }) : null}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </aside>
  );
}
