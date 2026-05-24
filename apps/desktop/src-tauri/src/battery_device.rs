use serde::Serialize;

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct BatteryDevice {
    pub id: String,
    pub name: String,
    pub category: BatteryDeviceCategory,
    pub battery_level: Option<u8>,
    pub status: String,
    pub source: String,
    pub last_seen_at: u64,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub enum BatteryDeviceCategory {
    Android,
    Accessory,
    Gamepad,
}
