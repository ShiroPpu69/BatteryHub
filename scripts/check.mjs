import { existsSync, readFileSync } from "node:fs";

const required = [
  "README.md",
  "SECURITY.md",
  "LICENSE",
  "docs/PRODUCT_NOTES.md",
  "docs/ARCHITECTURE.md",
  "apps/desktop/index.html",
  "apps/desktop/src/app.js",
  "apps/desktop/src/styles.css",
  "apps/android-agent/app/src/main/AndroidManifest.xml",
  "apps/android-agent/app/src/main/java/dev/batteryhub/agent/MainActivity.java",
  "apps/android-agent/app/src/main/java/dev/batteryhub/agent/BatteryHubAgentService.java",
  "scripts/windows-battery-provider.ps1"
];

const missing = required.filter((file) => !existsSync(file));
if (missing.length) {
  console.error(`Missing required files:\n${missing.join("\n")}`);
  process.exit(1);
}

const readme = readFileSync("README.md", "utf8");
const requiredReadmeText = [
  "A local-first battery dashboard for your Android devices.",
  "What BatteryHub does not do",
  "Privacy",
  "Quick start",
  "Roadmap"
];

const missingReadmeText = requiredReadmeText.filter((text) => !readme.includes(text));
if (missingReadmeText.length) {
  console.error(`README is missing expected sections:\n${missingReadmeText.join("\n")}`);
  process.exit(1);
}

console.log("BatteryHub repository check passed.");
