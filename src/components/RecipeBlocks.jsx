import React from "react";
import { getItemById, getResourceCategory } from "../items";
import {
  calculateCraftCost,
  calculateCraftCostWithRecipe,
  formatPrice,
  getEntries,
  getGradeRank,
  getStats,
  numberFormat
} from "../market-utils";
import { ItemIcon } from "./ItemIcon";

export function CraftCostBlock({ item, minCraft, maxCraft, t }) {
  const outputQty = minCraft?.outputQty || maxCraft?.outputQty || item?.craftOutputQty || 1;
  const isBatchCraft = outputQty > 1;
  const minValue = isBatchCraft ? minCraft?.unitTotal : minCraft?.total;
  const maxValue = isBatchCraft ? maxCraft?.unitTotal : maxCraft?.total;

  return (
    <div className="craft-costs">
      <div>
        <span>{isBatchCraft ? t("craftMinUnitCost") : t("craftMinCost")}</span>
        <strong>{Number.isFinite(minValue) ? formatPrice(minValue, t) : t("notEnoughPrices")}</strong>
        {isBatchCraft && minCraft ? <small>{t("batchCost")}: {formatPrice(minCraft.total, t)} / {numberFormat.format(outputQty)} {t("pieces")}</small> : null}
      </div>
      <div>
        <span>{isBatchCraft ? t("craftMaxUnitCost") : t("craftMaxCost")}</span>
        <strong>{Number.isFinite(maxValue) ? formatPrice(maxValue, t) : t("notEnoughPrices")}</strong>
        {isBatchCraft && maxCraft ? <small>{t("batchCost")}: {formatPrice(maxCraft.total, t)} / {numberFormat.format(outputQty)} {t("pieces")}</small> : null}
      </div>
    </div>
  );
}

function getIngredientCost(part, market, mode, variant, itemLookup = getItemById) {
  const partItem = itemLookup(part.id);
  const stats = getStats(getEntries(market, mode, part.id));
  const nested = calculateCraftCost(partItem, market, mode, variant, new Set(), itemLookup);
  const unit = partItem?.fixedPrice ?? stats?.[variant] ?? nested?.total;
  return Number.isFinite(unit) ? unit * part.qty : null;
}

function getLocalizedValue(value, language) {
  if (typeof value === "string") return value;
  return value?.[language] || value?.ru || value?.en || value?.es;
}

export function ItemBonusDetails({ item, language, t, className = "item-bonus-details" }) {
  const setBonus = getLocalizedValue(item?.setBonus, language);
  const foundationBonus = getLocalizedValue(item?.foundationBonus, language);
  if (!setBonus && !foundationBonus) return null;

  return (
    <div className={className}>
      {setBonus ? <p><span>{t("setBonus")}</span>{setBonus}</p> : null}
      {foundationBonus ? <p><span>{t("foundationBonus")}</span>{foundationBonus}</p> : null}
    </div>
  );
}

function getComparisonKey(partId) {
  const recipeMatch = partId.match(/^(recipe-.+)-(60|100)$/);
  return recipeMatch ? recipeMatch[1] : partId;
}

function getComparisonLabel(partItem, componentKey) {
  if (!partItem) return componentKey;
  if (!partItem.id.startsWith("recipe-")) return partItem.name;
  return partItem.name
    .replace(/^Recipe: Sealed /, "Recipe: ")
    .replace(/\s*\((60|100)%\)\s*$/, "");
}

function getComparisonSortRank(componentKey, itemLookup) {
  const item = itemLookup(componentKey) || itemLookup(`${componentKey}-60`) || itemLookup(`${componentKey}-100`);
  if (!item) return 90;
  if (item.itemType === "recipe") return 0;
  if (item.grade === "parts") return 1;
  if (item.id.includes("crystal")) return 5;
  if (item.id.includes("gemstone")) return 6;
  if (item.id === "ancient-adenas" || item.id === "adena" || item.id.includes("seal-stone")) return 7;

  const resourceCategory = getResourceCategory(item);
  if (resourceCategory === "complex") return 2;
  if (resourceCategory === "compound") return 3;
  if (resourceCategory === "simple") return 4;
  return 8;
}

function sortComparisonKeys(a, b, itemLookup) {
  const rankDiff = getComparisonSortRank(a, itemLookup) - getComparisonSortRank(b, itemLookup);
  if (rankDiff) return rankDiff;
  const itemA = itemLookup(a) || itemLookup(`${a}-60`) || itemLookup(`${a}-100`);
  const itemB = itemLookup(b) || itemLookup(`${b}-60`) || itemLookup(`${b}-100`);
  const gradeDiff = getGradeRank(itemA) - getGradeRank(itemB);
  if (gradeDiff) return gradeDiff;
  return (itemA?.name || a).localeCompare(itemB?.name || b);
}

export function RecipeComparisonBlock({ item, variants, market, mode, t, language, itemLookup = getItemById }) {
  const componentKeys = Array.from(new Set(variants.flatMap((variant) => variant.ingredients.map((part) => getComparisonKey(part.id))))).sort((a, b) => sortComparisonKeys(a, b, itemLookup));
  const componentColumnWidth = variants.length > 2 ? 34 : 42;
  const variantColumnWidth = (100 - componentColumnWidth) / variants.length;

  return (
    <div className="recipe-block">
      <div className="recipe-compare-summary" style={{ gridTemplateColumns: `${componentColumnWidth}% repeat(${variants.length}, ${variantColumnWidth}%)` }}>
        <div className="compare-item-summary">
          <div className="compare-item-title">
            <ItemIcon item={item} size="small" />
            <strong>{item.name}</strong>
          </div>
          <ItemBonusDetails item={item} language={language} t={t} className="compare-item-bonuses" />
        </div>
        {variants.map((variant) => {
          const minCraft = calculateCraftCostWithRecipe(item, variant.ingredients, market, mode, "min", new Set(), itemLookup);
          const maxCraft = calculateCraftCostWithRecipe(item, variant.ingredients, market, mode, "max", new Set(), itemLookup);
          return (
            <div key={variant.id || variant.label} className="compare-total">
              <strong>{variant.label}</strong>
              <span>{t("min")}: {minCraft ? formatPrice(minCraft.total, t) : "-"}</span>
              <span>{t("max")}: {maxCraft ? formatPrice(maxCraft.total, t) : "-"}</span>
            </div>
          );
        })}
      </div>

      <table className="recipe-table comparison-table">
        <colgroup>
          <col style={{ width: `${componentColumnWidth}%` }} />
          {variants.map((variant) => (
            <col key={variant.id || variant.label} style={{ width: `${variantColumnWidth}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th>{t("component")}</th>
            {variants.map((variant) => (
              <th key={variant.id || variant.label}>{variant.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {componentKeys.map((componentKey) => {
            const firstPart = variants.flatMap((variant) => variant.ingredients).find((ingredient) => getComparisonKey(ingredient.id) === componentKey);
            const partItem = firstPart ? itemLookup(firstPart.id) : itemLookup(componentKey);
            return (
              <tr key={componentKey}>
                <td>
                  <div className="item-cell compact">
                    {partItem ? <ItemIcon item={partItem} size="small" /> : null}
                    <span>{getComparisonLabel(partItem, componentKey)}</span>
                  </div>
                </td>
                {variants.map((variant) => {
                  const part = variant.ingredients.find((ingredient) => getComparisonKey(ingredient.id) === componentKey);
                  const minCost = part ? getIngredientCost(part, market, mode, "min", itemLookup) : null;
                  const maxCost = part ? getIngredientCost(part, market, mode, "max", itemLookup) : null;
                  return (
                    <td key={`${variant.id || variant.label}-${componentKey}`}>
                      {part ? (
                        <div className="compare-cell">
                          <strong>{part.qty}</strong>
                          <span>{t("min")}: {Number.isFinite(minCost) ? formatPrice(minCost, t) : "-"}</span>
                          <span>{t("max")}: {Number.isFinite(maxCost) ? formatPrice(maxCost, t) : "-"}</span>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function UnsealingBlock({ options, market, mode, t, itemLookup = getItemById }) {
  if (!options?.length) return null;

  return (
    <div className="unsealing-block">
      <h3>{t("unsealing")}</h3>
      {options.map((option, optionIndex) => {
        const target = itemLookup(option.targetId);
        const minCosts = option.ingredients.map((part) => getIngredientCost(part, market, mode, "min", itemLookup));
        const maxCosts = option.ingredients.map((part) => getIngredientCost(part, market, mode, "max", itemLookup));
        const minTotal = minCosts.every(Number.isFinite) ? minCosts.reduce((sum, value) => sum + value, 0) : null;
        const maxTotal = maxCosts.every(Number.isFinite) ? maxCosts.reduce((sum, value) => sum + value, 0) : null;

        return (
          <div className="unsealing-option" key={`${option.kind}-${option.targetId}-${optionIndex}`}>
            <div className="unsealing-heading">
              <div className="item-cell compact">
                {target ? <ItemIcon item={target} size="small" /> : null}
                <span><small>{t(`unsealing_${option.kind}`)}</small><strong>{target?.name || option.targetId}</strong></span>
              </div>
              <div className="unsealing-totals">
                <span>{t("min")}: <strong>{Number.isFinite(minTotal) ? formatPrice(minTotal, t) : "-"}</strong></span>
                <span>{t("max")}: <strong>{Number.isFinite(maxTotal) ? formatPrice(maxTotal, t) : "-"}</strong></span>
              </div>
            </div>
            <table className="recipe-table unsealing-table">
              <thead>
                <tr>
                  <th>{t("component")}</th>
                  <th>{t("quantity")}</th>
                  <th>{t("min")}</th>
                  <th>{t("max")}</th>
                </tr>
              </thead>
              <tbody>
                {option.ingredients.map((part, index) => {
                  const partItem = itemLookup(part.id);
                  return (
                    <tr key={`${part.id}-${index}`}>
                      <td><div className="item-cell compact">{partItem ? <ItemIcon item={partItem} size="small" /> : null}<span>{partItem?.name || part.id}</span></div></td>
                      <td>{numberFormat.format(part.qty)}</td>
                      <td>{Number.isFinite(minCosts[index]) ? formatPrice(minCosts[index], t) : "-"}</td>
                      <td>{Number.isFinite(maxCosts[index]) ? formatPrice(maxCosts[index], t) : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

export function RecipeBlock({ recipe, market, mode, t, itemLookup = getItemById }) {
  return (
    <div className="recipe-block">
      <table className="recipe-table">
        <thead>
          <tr>
            <th>{t("component")}</th>
            <th>{t("quantity")}</th>
            <th>{t("min")}</th>
            <th>{t("max")}</th>
          </tr>
        </thead>
        <tbody>
          {recipe.map((part) => {
            const partItem = itemLookup(part.id);
            const minCost = getIngredientCost(part, market, mode, "min", itemLookup);
            const maxCost = getIngredientCost(part, market, mode, "max", itemLookup);

            return (
              <tr key={part.id}>
                <td>
                  <div className="item-cell compact">
                    {partItem ? <ItemIcon item={partItem} size="small" /> : null}
                    <span>{partItem?.name || part.id}</span>
                  </div>
                </td>
                <td>{part.qty}</td>
                <td>{Number.isFinite(minCost) ? formatPrice(minCost, t) : "-"}</td>
                <td>{Number.isFinite(maxCost) ? formatPrice(maxCost, t) : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
