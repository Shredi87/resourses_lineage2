const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("lineage2MarketStorage", {
  load: () => ipcRenderer.invoke("market-storage:load"),
  save: (state) => ipcRenderer.invoke("market-storage:save", state),
  path: () => ipcRenderer.invoke("market-storage:path")
});
