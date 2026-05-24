const { app, BrowserWindow } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.join(__dirname, "..");
const output = path.join(root, "screenshots", "dashboard-real.png");

async function main() {
  await app.whenReady();

  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    show: false,
    backgroundColor: "#050607",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const file = path.join(root, "apps", "desktop", "index.html");
  await win.loadFile(file);
  await win.webContents.executeJavaScript(`
    localStorage.setItem('batteryhub.v0.2', JSON.stringify({
      mockMode: true,
      settings: {
        lowThreshold: 20,
        staleTimeout: 90,
        offlineTimeout: 240,
        minimizeToTray: true,
        startOnBoot: false,
        enableAccessories: true,
        accessoryScanInterval: 120,
        showUnsupportedAccessories: true,
        enableGamepads: true,
        gamepadScanInterval: 60,
        gamepadLowThreshold: 20,
        showUnsupportedGamepads: true
      },
      devices: [],
      accessories: [],
      gamepads: [],
      history: {},
      scanStatus: {
        accessories: { state: 'ok', message: 'Windows provider found 3/4 accessories with battery data. Unsupported devices are shown only when enabled.' },
        gamepads: { state: 'ok', message: 'Windows provider found 1/3 gamepads with battery data.' }
      }
    }));
    location.reload();
  `);

  await new Promise((resolve) => setTimeout(resolve, 900));
  const image = await win.capturePage();
  await fs.writeFile(output, image.toPNG());
  win.destroy();
  app.quit();
}

main().catch((error) => {
  console.error(error);
  app.exit(1);
});
