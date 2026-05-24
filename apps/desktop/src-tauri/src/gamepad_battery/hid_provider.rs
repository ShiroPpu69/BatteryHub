use super::provider::GamepadBatteryProvider;
use super::types::GamepadBatteryDevice;
use serde::Deserialize;
use std::process::Command;

#[derive(Deserialize)]
struct RawGamepad {
    id: Option<String>,
    name: Option<String>,
    vendor: Option<String>,
    model: Option<String>,
    #[serde(rename = "connectionType")]
    connection_type: Option<String>,
    #[serde(rename = "batteryLevel")]
    battery_level: Option<u8>,
    #[serde(rename = "powerState")]
    power_state: Option<String>,
    #[serde(rename = "lastSeenAt")]
    last_seen_at: Option<u64>,
    source: Option<String>,
    status: Option<String>,
    supported: Option<bool>,
    #[serde(rename = "unsupportedReason")]
    unsupported_reason: Option<String>,
}

pub struct HidGamepadBatteryProvider;

impl GamepadBatteryProvider for HidGamepadBatteryProvider {
    fn scan(&self) -> Vec<GamepadBatteryDevice> {
        let script = include_str!("../../../../../scripts/scan-gamepads.ps1");
        let output = Command::new("powershell")
            .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script])
            .output();

        let Ok(output) = output else {
            return Vec::new();
        };
        if !output.status.success() {
            return Vec::new();
        }

        let stdout = String::from_utf8_lossy(&output.stdout);
        parse_gamepads(stdout.trim())
    }
}

fn parse_gamepads(input: &str) -> Vec<GamepadBatteryDevice> {
    if input.is_empty() {
        return Vec::new();
    }

    let parsed_array: Result<Vec<RawGamepad>, _> = serde_json::from_str(input);
    let raw = match parsed_array {
        Ok(items) => items,
        Err(_) => serde_json::from_str::<RawGamepad>(input)
            .map(|item| vec![item])
            .unwrap_or_default(),
    };

    raw.into_iter().map(normalize).collect()
}

fn normalize(raw: RawGamepad) -> GamepadBatteryDevice {
    let battery = raw.battery_level;
    let supported = raw.supported.unwrap_or(battery.is_some());
    GamepadBatteryDevice {
        id: raw.id.unwrap_or_else(|| "unknown-gamepad".to_string()),
        name: raw
            .name
            .unwrap_or_else(|| "DualSense Wireless Controller".to_string()),
        category: "gamepad".to_string(),
        vendor: raw.vendor.unwrap_or_else(|| "Sony".to_string()),
        model: raw.model.unwrap_or_else(|| "DualSense".to_string()),
        connection_type: raw.connection_type.unwrap_or_else(|| "Unknown".to_string()),
        battery_level: battery,
        power_state: raw.power_state.unwrap_or_else(|| "unknown".to_string()),
        is_low_battery: battery.map(|level| level <= 20).unwrap_or(false),
        last_seen_at: raw.last_seen_at.unwrap_or_else(unix_millis),
        source: raw.source.unwrap_or_else(|| "Windows".to_string()),
        status: raw.status.unwrap_or_else(|| {
            if supported {
                "online".to_string()
            } else {
                "unsupported".to_string()
            }
        }),
        supported,
        unsupported_reason: raw.unsupported_reason.unwrap_or_else(|| {
            if battery.is_none() {
                "Battery not reported by this controller.".to_string()
            } else {
                String::new()
            }
        }),
    }
}

fn unix_millis() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .unwrap_or(0)
}
