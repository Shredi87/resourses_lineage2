const storageKey = "lineage2-market-monitor-v1";
const backupStorageKey = "lineage2-market-monitor-v1-backup";
const lastGoodStorageKey = "lineage2-market-monitor-v1-last-good";

function parseStoredState(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  return JSON.parse(raw);
}

function countMarketRecords(market) {
  if (!market) return 0;
  return Object.values(market.sell || {}).reduce((count, entries) => count + entries.length, 0)
    + Object.values(market.buy || {}).reduce((count, entries) => count + entries.length, 0)
    + (Array.isArray(market.customItems) ? market.customItems.length : 0);
}

function countStateRecords(state) {
  if (!state) return 0;
  const profileRecords = Array.isArray(state.serverProfiles)
    ? state.serverProfiles.reduce((count, profile) => count + countMarketRecords(profile.market), 0)
    : 0;
  return profileRecords + countMarketRecords(state.market);
}

function pickBestState(states) {
  return states
    .filter(Boolean)
    .sort((a, b) => countStateRecords(b) - countStateRecords(a))[0] || null;
}

export function loadState() {
  try {
    const current = parseStoredState(storageKey);
    if (countStateRecords(current) > 0) return current;

    return pickBestState([
      current,
      parseStoredState(lastGoodStorageKey),
      parseStoredState(backupStorageKey)
    ]);
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    const previous = localStorage.getItem(storageKey);
    if (previous) localStorage.setItem(backupStorageKey, previous);

    localStorage.setItem(storageKey, JSON.stringify(state));
    if (countStateRecords(state) > 0) {
      localStorage.setItem(lastGoodStorageKey, JSON.stringify(state));
    }
  } catch (error) {
    console.warn("Could not save market monitor state", error);
  }
}

export async function loadPersistentState() {
  const appStorage = window.lineage2MarketStorage;
  if (!appStorage?.load) return loadState();

  try {
    const persistentState = await appStorage.load();
    return pickBestState([persistentState, loadState()]);
  } catch (error) {
    console.warn("Could not load persistent market state", error);
    return loadState();
  }
}

export async function savePersistentState(state) {
  saveState(state);

  const appStorage = window.lineage2MarketStorage;
  if (!appStorage?.save) return;

  try {
    await appStorage.save(state);
  } catch (error) {
    console.warn("Could not save persistent market state", error);
  }
}

export function createEmptyMarket() {
  return {
    sell: {},
    buy: {},
    customItems: []
  };
}
