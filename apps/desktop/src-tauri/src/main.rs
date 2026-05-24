use serde::{Deserialize, Serialize};
use std::process::Command;
use tauri::api::notification::Notification;
use tauri::{CustomMenuItem, Manager, SystemTray, SystemTrayEvent, SystemTrayMenu};

mod battery_device;
mod gamepad_battery;

#[derive(Serialize)]
struct AccessorySnapshot {
    id: String,
    category: String,
    name: String,
    device_type: String,
    battery: Option<u8>,
    connection_state: String,
    battery_source: String,
    supported: bool,
    updated_at: u64,
}

#[derive(Deserialize)]
struct WindowsAccessory {
    id: Option<String>,
    name: Option<String>,
    class_name: Option<String>,
    battery: Option<u8>,
    source: Option<String>,
    connected: Option<bool>,
}

#[tauri::command]
fn scan_gamepads() -> Vec<gamepad_battery::GamepadBatteryDevice> {
    gamepad_battery::scan_gamepads()
}

#[tauri::command]
fn send_low_battery_notification(app: tauri::AppHandle, message: String) {
    let _ = Notification::new(&app.config().tauri.bundle.identifier)
        .title("BatteryHub")
        .body(&message)
        .show();
}

#[tauri::command]
fn scan_accessories() -> Vec<AccessorySnapshot> {
    let script = r#"
$batteryKeys = @(
  '{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2',
  'DEVPKEY_Bluetooth_DeviceBatteryLevel',
  'DEVPKEY_Device_BatteryLife',
  'DEVPKEY_Device_BatteryLevel'
)

function Read-Prop($props, $key) {
  $prop = $props | Where-Object { $_.KeyName -eq $key } | Select-Object -First 1
  if ($prop) { return $prop.Data }
  return $null
}

function Clean-Name($name) {
  if ([string]::IsNullOrWhiteSpace($name)) { return $null }
  $value = $name
  $value = $value -replace '^耳机\s*\((.*)\)$','$1'
  $value = $value -replace '^扬声器\s*\((.*)\)$','$1'
  $value = $value -replace '\s+Hands-Free$',''
  $value = $value -replace '\s+Hands-Free AG$',''
  $value = $value -replace '\s+Avrcp Transport$',''
  return $value.Trim()
}

function Is-UsefulBluetoothDevice($device) {
  if ($device.Status -ne 'OK') { return $false }
  if ($device.InstanceId -notlike 'BTH*') { return $false }
  if ($device.Class -in @('Net','Ports')) { return $false }
  if ([string]::IsNullOrWhiteSpace($device.FriendlyName)) { return $false }
  return $device.FriendlyName -notmatch 'Microsoft Bluetooth|Generic Access|Generic Attribute|RFCOMM|Device Identification|Bluetooth Peripheral Device|SRfcomm|标准串行|Avrcp Transport|Personal Area Network'
}

$devices = Get-PnpDevice -PresentOnly -ErrorAction SilentlyContinue |
  Where-Object { Is-UsefulBluetoothDevice $_ } |
  Select-Object -First 40

$items = foreach ($device in $devices) {
  $battery = $null
  $source = 'Unknown'
  $container = $null
  $address = $null
  $category = $null
  $friendly = Clean-Name $device.FriendlyName
  if (-not $friendly) { continue }

  $props = Get-PnpDeviceProperty -InstanceId $device.InstanceId -ErrorAction SilentlyContinue
  $container = Read-Prop $props 'DEVPKEY_Device_ContainerId'
  if (-not $container) { $container = Read-Prop $props 'DEVPKEY_Device_BaseContainerId' }
  $address = Read-Prop $props 'DEVPKEY_Bluetooth_DeviceAddress'

  foreach ($key in $batteryKeys) {
    $value = Read-Prop $props $key
    if ($null -ne $value -and $value -is [ValueType]) {
      $number = [int]$value
      if ($number -ge 0 -and $number -le 100) {
        $battery = $number
        $source = if ($key -like '*104EA319*') { 'HFP' } elseif ($key -like '*Bluetooth*') { 'Windows Bluetooth' } elseif ($device.Class -eq 'HIDClass') { 'HID' } else { 'BLE Battery Service' }
        break
      }
    }
  }

  [pscustomobject]@{
    id = if ($container) { $container } elseif ($address) { $address } else { $device.InstanceId }
    name = $friendly
    class_name = $device.Class
    battery = $battery
    source = $source
    connected = $true
  }
}

$items |
  Group-Object id |
  ForEach-Object {
    $group = $_.Group
    $withBattery = $group | Where-Object { $null -ne $_.battery } | Select-Object -First 1
    $best = if ($withBattery) { $withBattery } else { $group | Select-Object -First 1 }
    [pscustomobject]@{
      id = $_.Name
      name = $best.name
      class_name = ($group.class_name | Select-Object -Unique) -join ','
      battery = $best.battery
      source = $best.source
      connected = $true
    }
  } |
  Where-Object { $null -ne $_.battery } |
  ConvertTo-Json -Compress
"#;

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
    let parsed_array: Result<Vec<WindowsAccessory>, _> = serde_json::from_str(stdout.trim());
    let parsed = match parsed_array {
        Ok(items) => items,
        Err(_) => serde_json::from_str::<WindowsAccessory>(stdout.trim()).map(|item| vec![item]).unwrap_or_default(),
    };

    let now = unix_millis();
    parsed
        .into_iter()
        .filter_map(|item| {
            let name = item.name?;
            let id = item.id.unwrap_or_else(|| name.clone());
            let device_type = detect_type(&name, item.class_name.as_deref());
            let supported = item.battery.is_some();
            Some(AccessorySnapshot {
                id,
                category: "accessory".to_string(),
                name,
                device_type,
                battery: item.battery,
                connection_state: if item.connected.unwrap_or(false) {
                    "connected".to_string()
                } else {
                    "disconnected".to_string()
                },
                battery_source: item.source.unwrap_or_else(|| "Unknown".to_string()),
                supported,
                updated_at: now,
            })
        })
        .collect()
}

fn detect_type(name: &str, class_name: Option<&str>) -> String {
    let text = format!("{} {}", name, class_name.unwrap_or("")).to_lowercase();
    if text.contains("mouse") {
        "mouse"
    } else if text.contains("keyboard") {
        "keyboard"
    } else if text.contains("headphone") || text.contains("headset") || text.contains("airpods") || text.contains("audio") {
        "headphones"
    } else if text.contains("controller") || text.contains("gamepad") || text.contains("xbox") {
        "controller"
    } else {
        "unknown"
    }
    .to_string()
}

fn unix_millis() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .unwrap_or(0)
}

fn tray_menu() -> SystemTrayMenu {
    SystemTrayMenu::new()
        .add_item(CustomMenuItem::new("show".to_string(), "Show BatteryHub"))
        .add_item(CustomMenuItem::new("android".to_string(), "Android Devices"))
        .add_item(CustomMenuItem::new("accessories".to_string(), "Accessories"))
        .add_item(CustomMenuItem::new("gamepads".to_string(), "Gamepads"))
        .add_item(CustomMenuItem::new("quit".to_string(), "Quit"))
}

fn main() {
    let tray = SystemTray::new().with_menu(tray_menu());

    tauri::Builder::default()
        .system_tray(tray)
        .invoke_handler(tauri::generate_handler![
            scan_accessories,
            scan_gamepads,
            send_low_battery_notification
        ])
        .on_system_tray_event(|app, event| {
            if let SystemTrayEvent::MenuItemClick { id, .. } = event {
                match id.as_str() {
                    "show" | "android" | "accessories" | "gamepads" => {
                        if let Some(window) = app.get_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                }
            }
        })
        .on_window_event(|event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event.event() {
                let _ = event.window().hide();
                api.prevent_close();
            }
        })
        .run(tauri::generate_context!())
        .expect("failed to run BatteryHub");
}
