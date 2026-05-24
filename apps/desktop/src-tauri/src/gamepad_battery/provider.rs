use super::types::GamepadBatteryDevice;

pub trait GamepadBatteryProvider {
    fn scan(&self) -> Vec<GamepadBatteryDevice>;
}
