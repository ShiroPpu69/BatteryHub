# Product notes

## Positioning

BatteryHub is a local-first Windows dashboard for Android device and Windows-connected accessory battery status.

It is not a KDE Connect clone, a Phone Link replacement, or a remote-control suite. Its value is focus: a clean desktop utility for seeing which Android devices and Windows-connected accessories need power, which are charging, and which have gone stale or offline.

## Target users

- Developers with multiple Android test devices
- Android power users
- People with spare phones or tablets on a desk
- Minimalist desktop utility users
- Privacy-conscious users avoiding broad phone-control suites
- Desk setup users with Bluetooth mice, keyboards, headphones, and controllers
- PC players who want a quiet low-battery view for controllers such as DualSense

## v0.1 promise

Open the Android Agent, see the battery status and pairing information. Open BatteryHub on Windows, add the device manually, scan already-connected accessories, and monitor batteries from the dashboard or tray.

Mock mode makes the app demoable without physical hardware.

## Product boundaries

BatteryHub must not request broad phone or personal data access. Any feature that needs SMS, contacts, files, photos, notifications, microphone, camera, location, browser data, cloud sync, or remote control is outside the product.

Accessory support is limited to devices already paired or connected to Windows. BatteryHub does not read accessories connected to an Android phone.

Gamepad support is battery-only. Controller remapping, input mapping, virtual controllers, rumble, gyro, adaptive triggers, LED control, overlays, Steam integration, and DS4Windows integration are outside the product.
