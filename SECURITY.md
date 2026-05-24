# Security Policy

## Supported versions

BatteryHub is pre-1.0 software. Security fixes target the latest `main` branch until versioned releases begin.

## Reporting a vulnerability

Please open a private security advisory on GitHub if available. If advisories are not enabled yet, open an issue with minimal detail and request a maintainer contact path.

Do not include working exploit details in public issues.

## Security model

BatteryHub is local-first. The Android Agent exposes battery status on the local network for manually paired desktop clients.

BatteryHub should never require:

- Cloud accounts
- SMS access
- Contacts access
- File or photo access
- Microphone or camera access
- Notification-reading permission
- Remote control privileges

## Out of scope

Requests to add notification sync, SMS, file transfer, clipboard sync, remote control, screen mirroring, or cloud sync are product-scope changes and should be rejected for v0.1.
