mod hid_provider;
mod provider;
mod types;

use hid_provider::HidGamepadBatteryProvider;
use provider::GamepadBatteryProvider;
pub use types::GamepadBatteryDevice;

pub fn scan_gamepads() -> Vec<GamepadBatteryDevice> {
    HidGamepadBatteryProvider.scan()
}
