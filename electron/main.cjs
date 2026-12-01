const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");

const isDev = !app.isPackaged;
let mainWindow;
let storageFilePath;

async function ensureStorageFilePath() {
  if (!storageFilePath) {
    storageFilePath = path.join(app.getPath("userData"), "market-data.json");
  }
  return storageFilePath;
}

async function readPersistentState() {
  try {
    const filePath = await ensureStorageFilePath();
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code !== "ENOENT") console.warn("Could not read persistent market state", error);
    return null;
  }
}

async function writePersistentState(state) {
  const filePath = await ensureStorageFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(state, null, 2), "utf8");
}

function registerStorageHandlers() {
  ipcMain.handle("market-storage:load", readPersistentState);
  ipcMain.handle("market-storage:save", async (_event, state) => {
    await writePersistentState(state);
    return true;
  });
  ipcMain.handle("market-storage:path", ensureStorageFilePath);
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: "#111318",
    title: "Lineage 2 Market Monitor",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5177");
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

function createMenu() {
  const template = [
    {
      label: "Файл",
      submenu: [
        {
          label: "Перезагрузить",
          accelerator: "CmdOrCtrl+R",
          click: () => mainWindow?.reload()
        },
        {
          label: "Закрыть",
          accelerator: "CmdOrCtrl+W",
          click: () => mainWindow?.close()
        }
      ]
    },
    {
      label: "Вид",
      submenu: [
        { role: "zoomIn", label: "Увеличить" },
        { role: "zoomOut", label: "Уменьшить" },
        { role: "resetZoom", label: "Сбросить масштаб" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Полный экран" }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  registerStorageHandlers();
  createMenu();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
