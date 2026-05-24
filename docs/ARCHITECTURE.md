# Architecture

## Desktop

The desktop UI in `apps/desktop` is dependency-free HTML, CSS, and JavaScript for a low-friction preview. It stores Android devices, accessories, settings, and history in local storage.

The Tauri shell in `apps/desktop/src-tauri` is the intended Windows packaging path. It provides a native window, tray entry, close-to-tray behavior, and a native command boundary for Windows accessory scanning, notifications, and startup integration.

## Android Agent

The Android Agent reads battery information from Android system broadcasts and exposes a tiny local HTTP endpoint:

```text
GET /battery?token=<pairing-token>
```

The JSON response contains only:

- device name
- battery percentage
- charging state
- charging method
- temperature when available
- health when available
- update timestamp

## Data model

BatteryHub stores recent history locally per Android device or accessory. v0.2 keeps this lightweight and suitable for dashboard history, not long-term analytics.

## Network model

The desktop app connects to an Android Agent endpoint manually entered by the user. LAN discovery and QR pairing are roadmap items, not v0.1 requirements.

## Accessory model

Accessories are devices already paired or connected to Windows. BatteryHub only surfaces battery status when Windows or standard Bluetooth profiles expose it.

The v0.2 Tauri command uses Windows Plug and Play device properties as a narrow first pass, matching the direction of the Windows Bluetooth settings panel. It reports Bluetooth accessories when Windows exposes a readable battery value, including HFP battery fields used by some headphones.

Windows can keep paired-but-disconnected devices in the present PnP tree, so the native scanner is conservative: real scans prioritize accessories with a readable Windows battery value. Mock mode still demonstrates unsupported accessories calmly until BatteryHub has a more reliable native connection-state provider.

## Gamepad Battery Support

Gamepad support is desktop-only and isolated under `apps/desktop/src-tauri/src/gamepad_battery/`.

The module shape is intentionally provider-based:

- `types.rs`: shared gamepad battery device model.
- `provider.rs`: provider trait.
- `hid_provider.rs`: first Windows/HID/PnP implementation for DualSense detection.
- `mod.rs`: public scan boundary.

SDL3 remains a good future provider candidate because SDL has controller HIDAPI support and joystick power APIs. v0.3 starts with the lighter provider abstraction so BatteryHub can detect DualSense controllers without taking a heavy runtime dependency immediately.

BatteryHub does not read from Steam, depend on Steam, or integrate with DS4Windows.

Supported source labels:

- Windows Bluetooth
- BLE Battery Service
- HFP
- HID
- Unknown

Unsupported or battery-unavailable accessories are displayed calmly as unavailable, not as application errors.
