const { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, Notification } = require("electron");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const path = require("node:path");

const execFileAsync = promisify(execFile);
let mainWindow;
let tray;

function rootPath(...segments) {
  return path.join(app.getAppPath(), ...segments);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    title: "BatteryHub",
    backgroundColor: "#050607",
    webPreferences: {
      preload: rootPath("apps", "desktop", "electron", "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(rootPath("apps", "desktop", "index.html"));
  mainWindow.on("close", (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const image = nativeImage.createEmpty();
  tray = new Tray(image);
  tray.setToolTip("BatteryHub");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "BatteryHub", enabled: false },
    { type: "separator" },
    { label: "Show", click: () => showWindow() },
    { label: "Scan Accessories", click: () => mainWindow?.webContents.send("batteryhub:scan-accessories") },
    { label: "Scan Gamepads", click: () => mainWindow?.webContents.send("batteryhub:scan-gamepads") },
    { type: "separator" },
    { label: "Quit", click: () => { app.isQuitting = true; app.quit(); } }
  ]));
  tray.on("click", () => showWindow());
}

function showWindow() {
  if (!mainWindow) return;
  mainWindow.show();
  mainWindow.focus();
}

async function runPowerShellScript(scriptName, options = {}) {
  const scriptPath = rootPath("scripts", scriptName);
  const args = ["-ExecutionPolicy", "Bypass", "-File", scriptPath];
  if (options.includeUnsupported) args.push("-IncludeUnsupported");
  const { stdout } = await execFileAsync(
    "powershell.exe",
    args,
    { timeout: 120_000, windowsHide: true }
  );
  const text = stdout.trim();
  if (!text) return [];
  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : [parsed];
}

ipcMain.handle("batteryhub:scan-accessories", async (_event, options) => runPowerShellScript("scan-accessories.ps1", options));
ipcMain.handle("batteryhub:scan-gamepads", async (_event, options) => runPowerShellScript("scan-gamepads.ps1", options));
ipcMain.handle("batteryhub:notify", async (_event, message) => {
  if (Notification.isSupported()) {
    new Notification({ title: "BatteryHub", body: String(message || "") }).show();
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  createTray();
});

app.on("window-all-closed", (event) => {
  event.preventDefault();
});
