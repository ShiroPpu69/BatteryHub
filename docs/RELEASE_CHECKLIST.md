# Release Checklist

Use this before tagging a public BatteryHub release.

- Run `npm.cmd run check`.
- Run `node --check apps/desktop/src/app.js`.
- Capture `screenshots/dashboard-real.png` with `npm.cmd run screenshot`.
- Build the Windows desktop folder with `npm.cmd run build:win:dir`.
- Zip `dist/win-unpacked`.
- Build the Android Agent debug APK.
- Verify README screenshots render on GitHub.
- Confirm the privacy section still says battery-status-only.
