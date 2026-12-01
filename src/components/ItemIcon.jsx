import React from "react";
import { getResourceCategory } from "../items";
import { iconManifest } from "../assets/icon-manifest";
import noItemDataIcon from "../assets/no-item-data.svg";

const iconModules = import.meta.globEager("../assets/icons/*.png");
const brokenIconFiles = new Set([
  "BranchSys2_icon_etc_Journeyman_deco_beads_i00.png",
  "BranchSys2_icon_etc_blackorenecklace_beads_i00.png",
  "BranchSys2_icon_etc_elvenearing_beads_i00.png",
  "BranchSys2_icon_etc_elvennecklace_beads_i00.png",
  "BranchSys2_icon_etc_sealed_majesticbeads_i00.png",
  "BranchSys2_icon_etc_sealed_phoenixbeads_i00.png",
  "BranchSys_icon_br_valentine_cake_1_i00.png",
  "BranchSys_icon_br_valentine_cream_i00.png",
  "BranchSys_icon_br_valentine_darkchoco_i00.png",
  "BranchSys_icon_br_valentine_recipe_i00.png",
  "BranchSys_icon_br_valentine_whitechoco_i00.png",
  "etc_sealed_blluelycan_circlet_piece_I00.png",
  "etc_sealed_blluelycan_helmet_piece_I00.png",
  "etc_sealed_blluelycan_leather_helmet_piece_I00.png",
  "etc_sealed_bluelycan_boots_piece_I00.png",
  "etc_sealed_bluelycan_cuirass_piece_I00.png",
  "etc_sealed_bluelycan_gaiter_piece_I00.png",
  "etc_sealed_bluelycan_gauntlet_piece_I00.png",
  "etc_sealed_bluelycan_gloves_piece_I00.png",
  "etc_sealed_bluelycan_hose_piece_I00.png",
  "etc_sealed_bluelycan_houberk_piece_I00.png",
  "etc_sealed_bluelycan_jaket_piece_I00.png",
  "etc_sealed_bluelycan_leather_boots_piece_I00.png",
  "etc_sealed_bluelycan_leather_gloves_piece_I00.png",
  "etc_sealed_bluelycan_leather_legging_piece_I00.png",
  "etc_sealed_bluelycan_shield_piece_I01.png",
  "etc_sealed_bluelycan_shoes_piece_I00.png",
  "etc_sealed_bluelycan_sigil_piece_I00.png",
  "etc_sealed_vesper_boots_piece_I00.png",
  "etc_sealed_vesper_circlet_piece_I00.png",
  "etc_sealed_vesper_cuirass_piece_I00.png",
  "etc_sealed_vesper_gaiter_piece_I00.png",
  "etc_sealed_vesper_gauntlet_piece_I00.png",
  "etc_sealed_vesper_gloves_piece_I00.png",
  "etc_sealed_vesper_helmet_piece_I00.png",
  "etc_sealed_vesper_hose_piece_I00.png",
  "etc_sealed_vesper_houberk_piece_I00.png",
  "etc_sealed_vesper_jaket_piece_I00.png",
  "etc_sealed_vesper_leather_boots_piece_I00.png",
  "etc_sealed_vesper_leather_gloves_piece_I00.png",
  "etc_sealed_vesper_leather_helmet_piece_I00.png",
  "etc_sealed_vesper_leather_legging_piece_I00.png",
  "etc_sealed_vesper_shoes_piece_I00.png",
  "etc_sealed_vesper_sigil_piece_I00.png",
  "etc_sealed_vesper_verteidiger_piece_I00.png"
]);

export function ItemIcon({ item, size = "normal" }) {
  const iconFile = iconManifest[item.id] || item.iconFile;
  const iconModule = iconFile && !brokenIconFiles.has(iconFile) ? iconModules[`../assets/icons/${iconFile}`] : null;
  const iconSrc = iconModule?.default || iconModule || noItemDataIcon;
  const resourceCategory = getResourceCategory(item);
  const categoryClass = resourceCategory ? `resource-${resourceCategory}` : "";

  return (
    <span className={`item-icon ${size} ${item.grade} ${item.icon || "resource"} ${categoryClass} ${iconSrc ? "game-icon" : ""}`} title={item.name}>
      <img
        src={iconSrc}
        alt=""
        onError={(event) => {
          if (event.currentTarget.src !== noItemDataIcon) event.currentTarget.src = noItemDataIcon;
        }}
      />
    </span>
  );
}
