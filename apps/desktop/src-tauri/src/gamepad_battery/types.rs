use serde::Serialize;

#[derive(Serialize, Clone)]
pub struct GamepadBatteryDevice {
    pub id: String,
    pub name: String,
    pub category: String,
    pub vendor: String,
    pub model: String,
    pub connection_type: String,
    pub battery_level: Option<u8>,
    pub power_state: String,
    pub is_low_battery: bool,
    pub last_seen_at: u64,
    pub source: String,
    pub status: String,
    pub supported: bool,
    pub unsupported_reason: String,
}
