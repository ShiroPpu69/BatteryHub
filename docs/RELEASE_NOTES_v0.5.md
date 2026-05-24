# BatteryHub v0.5 Release Notes

BatteryHub v0.5 focuses on making the project feel ready for public GitHub discovery.

## Highlights

- New app and tray icon.
- New Diagnostics page for scan timing, provider state, battery source, and reliability labels.
- Data reliability labels: `reported`, `estimated`, `windows_cached`, and `unavailable`.
- Faster Windows accessory scanning path for known Bluetooth battery sources.
- README-ready demo GIF and release checklist.
- Clearer messaging when Windows reports cached Bluetooth battery values.

## Downloads

Attach these files to the GitHub Release:

- `BatteryHub-0.5.0-win-unpacked.zip`
- `BatteryHub-Agent-v0.5-debug.apk`

## Notes

The Windows desktop build is currently unsigned, so Windows SmartScreen may show a warning.

The Windows app is distributed as an unpacked folder. Keep the whole folder together and run `BatteryHub.exe`.

BatteryHub remains battery-status-only. It does not sync notifications, SMS, files, contacts, photos, media, clipboard, or cloud data.
