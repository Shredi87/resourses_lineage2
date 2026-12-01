import { createWriteStream } from "node:fs";
import { mkdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import https from "node:https";
import { items } from "../src/items.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const iconDir = join(root, "src/assets/icons");
const manifestPath = join(root, "src/assets/icon-manifest.js");
const baseUrl = "https://l2db.info";
const knownMissingIconFiles = new Set([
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

function requestText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        let data = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          data += chunk;
        });
        response.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

async function withRetry(task, label, retries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      const delay = 500 * attempt;
      console.warn(`${label} failed, retry ${attempt}/${retries}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

async function downloadFile(url, filePath) {
  await mkdir(dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.download`;

  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`HTTP ${response.statusCode} for ${url}`));
          return;
        }

        const file = createWriteStream(tempPath);
        response.pipe(file);
        file.on("finish", () => {
          file.close(async () => {
            try {
              const fileStat = await stat(tempPath);
              if (fileStat.size <= 0) throw new Error(`empty file for ${url}`);
              await rename(tempPath, filePath);
              resolve();
            } catch (error) {
              await unlink(tempPath).catch(() => {});
              reject(error);
            }
          });
        });
        file.on("error", async (error) => {
          await unlink(tempPath).catch(() => {});
          reject(error);
        });
      })
      .on("error", async (error) => {
        await unlink(tempPath).catch(() => {});
        reject(error);
      });
  });
}

async function exists(filePath) {
  try {
    const fileStat = await stat(filePath);
    return fileStat.size > 0;
  } catch {
    return false;
  }
}

async function resolveIconFile(item) {
  if (item.iconFile) return item.iconFile;
  if (!item.l2dbId) return null;

  const html = await withRetry(
    () => requestText(`${baseUrl}/high-five/items/${item.l2dbId}`),
    `item ${item.id}`
  );
  const match = html.match(/uploads\/images\/icons\/([^"') ]+\.png)/);
  if (!match) return null;
  return match[1];
}

await mkdir(iconDir, { recursive: true });

const manifest = {};
const uniqueIconFiles = new Set();

for (const item of items) {
  const iconFile = await resolveIconFile(item);
  if (!iconFile) continue;

  manifest[item.id] = iconFile;
  uniqueIconFiles.add(iconFile);
}

for (const iconFile of uniqueIconFiles) {
  if (knownMissingIconFiles.has(iconFile)) continue;
  const outputPath = join(iconDir, iconFile);
  if (await exists(outputPath)) continue;
  try {
    await withRetry(
      () => downloadFile(`${baseUrl}/uploads/images/icons/${iconFile}`, outputPath),
      `icon ${iconFile}`
    );
    console.log(`downloaded ${iconFile}`);
  } catch (error) {
    console.warn(`skipped ${iconFile}: ${error.message}`);
  }
}

const manifestCode = `export const iconManifest = ${JSON.stringify(manifest, null, 2)};\n`;
await writeFile(manifestPath, manifestCode);

console.log(`icons: ${uniqueIconFiles.size}`);
console.log(`mapped items: ${Object.keys(manifest).length}/${items.length}`);
