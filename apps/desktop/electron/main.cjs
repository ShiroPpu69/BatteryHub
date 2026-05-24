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

function appIcon() {
  const icoPath = rootPath("apps", "desktop", "assets", "icon.ico");
  const ico = nativeImage.createFromPath(icoPath);
  if (!ico.isEmpty()) {
    return ico;
  }

  const svg = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="256" height="256" rx="48" fill="#050607"/>
      <rect x="28" y="28" width="200" height="200" rx="28" fill="#101214" stroke="#2A3036" stroke-width="4"/>
      <rect x="52" y="70" width="132" height="78" rx="10" fill="#05080A" stroke="#6EE7FF" stroke-width="6"/>
      <rect x="188" y="94" width="18" height="30" rx="4" fill="#6EE7FF"/>
      <rect x="68" y="88" width="82" height="42" rx="5" fill="#7CFFB2"/>
      <path d="M74 177H102V163H120V177H150V126H170V195H142V209H124V195H94V209H74V177Z" fill="#F2F5F7"/>
    </svg>
  `);
  return nativeImage.createFromDataURL(svg);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    title: "BatteryHub",
    icon: appIcon(),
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
  tray = new Tray(appIcon().resize({ width: 16, height: 16 }));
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
