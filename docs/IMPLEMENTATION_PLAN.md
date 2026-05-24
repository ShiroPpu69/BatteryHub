# BatteryHub v0.1 implementation plan

BatteryHub v0.1 is a narrow, local-first battery dashboard for Android devices on Windows.

## Scope

- Desktop dashboard with device cards, status labels, manual pairing, settings, and recent history.
- Mock demo mode for screenshots, README previews, and first-run evaluation without a phone.
- Tauri-ready Windows desktop shell with a system tray state model.
- Android Agent reference app that reports battery status only over the local network.
- GitHub-ready project documentation, privacy positioning, security notes, and roadmap.

## File structure

```text
BatteryHub/
  apps/
    desktop/
      index.html
      src/
        app.js
        styles.css
      src-tauri/
        Cargo.toml
        tauri.conf.json
        src/main.rs
    android-agent/
      settings.gradle.kts
      build.gradle.kts
      app/
        build.gradle.kts
        src/main/AndroidManifest.xml
        src/main/java/dev/batteryhub/agent/MainActivity.kt
  docs/
    IMPLEMENTATION_PLAN.md
    PRODUCT_NOTES.md
    ARCHITECTURE.md
    SCREENSHOTS.md
  screenshots/
    dashboard-placeholder.svg
    android-agent-placeholder.svg
  README.md
  SECURITY.md
  LICENSE
  package.json
```

## Practical v0.1 choices

- The desktop UI is dependency-free HTML, CSS, and JavaScript so it is easy to run and review.
- The desktop app stores paired devices, settings, and recent battery history in local storage.
- Live pairing uses a manually entered local endpoint. Mock mode is on by default for demos.
- The Android Agent uses Android battery APIs and a tiny local HTTP endpoint. It does not request SMS, contacts, files, photos, microphone, camera, or notification permissions.
- Tauri shell files are included for the Windows desktop path, including tray-ready commands and configuration. The web UI remains usable directly while native packaging matures.
