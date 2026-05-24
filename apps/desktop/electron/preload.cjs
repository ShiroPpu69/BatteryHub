const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("__BATTERYHUB_DESKTOP__", {
  scanAccessories: (options) => ipcRenderer.invoke("batteryhub:scan-accessories", options),
  scanGamepads: (options) => ipcRenderer.invoke("batteryhub:scan-gamepads", options),
  notify: (message) => ipcRenderer.invoke("batteryhub:notify", message),
  onScanAccessories: (callback) => ipcRenderer.on("batteryhub:scan-accessories", callback),
  onScanGamepads: (callback) => ipcRenderer.on("batteryhub:scan-gamepads", callback)
});
