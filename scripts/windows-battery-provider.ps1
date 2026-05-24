param(
  [ValidateSet('all', 'accessory', 'gamepad')]
  [string]$Mode = 'all',
  [switch]$IncludeUnsupported
)

$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[Console]::OutputEncoding = $utf8NoBom
$OutputEncoding = $utf8NoBom

$now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$batteryKeys = @(
  '{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2'
)

function Read-Prop($props, $key) {
  $prop = $props | Where-Object { $_.KeyName -eq $key } | Select-Object -First 1
  if ($prop) { return $prop.Data }
  return $null
}

function Read-DeviceProp($instanceId, $key) {
  $prop = Get-PnpDeviceProperty -InstanceId $instanceId -KeyName $key -ErrorAction SilentlyContinue
  if ($prop) { return $prop.Data }
  return $null
}

function Read-RegistryDeviceValue($instanceId, $name) {
  try {
    $path = "HKLM:\SYSTEM\CurrentControlSet\Enum\$instanceId"
    $item = Get-ItemProperty -LiteralPath $path -ErrorAction SilentlyContinue
    if ($item) { return $item.$name }
  } catch {
  }
  return $null
}

function Clean-Name($name) {
  if ([string]::IsNullOrWhiteSpace($name)) { return $null }
  $value = $name
  $value = $value -replace '^Headphones\s*\((.*)\)$','$1'
  $value = $value -replace '^耳机\s*\((.*)\)$','$1'
  $value = $value -replace '^Keyboard\s*\((.*)\)$','$1'
  $value = $value -replace '^Mouse\s*\((.*)\)$','$1'
  $value = $value -replace '\s+Hands-Free AG$',''
  $value = $value -replace '\s+Hands-Free$',''
  $value = $value -replace '\s+Hands-Free HF Audio$',''
  $value = $value -replace '\s+Hands-Free HF$',''
  $value = $value -replace '\s+A2DP SNK$',''
  $value = $value -replace '\s+Avrcp.*$',''
  $value = $value -replace '\s+HID Device$',''
  $value = $value -replace '\s+�+$',''
  return $value.Trim()
}

function Is-SystemDevice($device) {
  $text = "$($device.FriendlyName) $($device.InstanceId)"
  if ([string]::IsNullOrWhiteSpace($device.FriendlyName)) { return $true }
  if ($device.Class -in @('Net', 'Ports')) { return $true }
  return $text -match 'Microsoft Bluetooth|Generic Access|Generic Attribute|RFCOMM|Device Identification|Bluetooth Peripheral Device|SRfcomm|Personal Area Network|Enumerator|Radio|Adapter|Root Hub|Composite Device|Object Push|Phonebook Access|Service Discovery|Sim Access|Steam Streaming|Realtek|Audio Gateway Service'
}

function Detect-ConnectionType($device) {
  if ($device.InstanceId -like 'USB\*' -or $device.InstanceId -like 'HID\VID_*') { return 'USB' }
  if ($device.InstanceId -like 'BTH*' -or $device.InstanceId -like 'HID\{00001124*') { return 'Bluetooth' }
  return 'Unknown'
}

function Detect-AccessoryType($name, $className) {
  $text = "$name $className".ToLowerInvariant()
  if ($text -match 'mouse') { return 'mouse' }
  if ($text -match 'keyboard') { return 'keyboard' }
  if ($text -match 'ipad|tablet') { return 'tablet' }
  if ($text -match 'phone|xiaomi|pixel|galaxy|iphone') { return 'phone' }
  if ($text -match 'headphone|headset|bose|airpods|buds|audio|media') { return 'headphones' }
  if ($text -match 'controller|gamepad|dualsense|xbox|wireless controller') { return 'controller' }
  return 'unknown'
}

function Detect-GamepadModel($name, $instanceId) {
  $text = "$name $instanceId"
  if ($text -match 'DualSense|VID_054C|VID&0002054C|PID_0CE6|PID&00000CE6') {
    return @{ vendor = 'Sony'; model = 'DualSense'; supportedName = 'DualSense Wireless Controller' }
  }
  if ($text -match 'Xbox|VID_045E') {
    return @{ vendor = 'Microsoft'; model = 'Xbox Wireless Controller'; supportedName = 'Xbox Wireless Controller' }
  }
  return @{ vendor = 'Unknown'; model = 'Generic Controller'; supportedName = 'Generic Controller' }
}

function Battery-From-Props($props, $device) {
  foreach ($key in $batteryKeys) {
    $value = Read-Prop $props $key
    if ($null -ne $value -and $value -is [ValueType]) {
      $number = [int]$value
      if ($number -ge 0 -and $number -le 100) {
        $source = if ($key -like '*104EA319*') {
          'HFP'
        } elseif ($key -like '*Bluetooth*') {
          'Windows Bluetooth'
        } elseif ($device.Class -eq 'HIDClass' -or $device.InstanceId -like 'HID\*') {
          'HID'
        } else {
          'Windows'
        }
        return @{ battery = $number; source = $source }
      }
    }
  }
  return @{ battery = $null; source = 'Unknown' }
}

function Battery-From-Device($device) {
  foreach ($key in $batteryKeys) {
    $value = Read-DeviceProp $device.InstanceId $key
    if ($null -ne $value -and $value -is [ValueType]) {
      $number = [int]$value
      if ($number -ge 0 -and $number -le 100) {
        $source = if ($key -like '*104EA319*') {
          'HFP'
        } elseif ($key -like '*Bluetooth*') {
          'Windows Bluetooth'
        } elseif ($device.Class -eq 'HIDClass' -or $device.InstanceId -like 'HID\*') {
          'HID'
        } else {
          'Windows'
        }
        return @{ battery = $number; source = $source }
      }
    }
  }
  return @{ battery = $null; source = 'Unknown' }
}

function Bluetooth-Address($instanceId) {
  $matches = [regex]::Matches($instanceId, '[A-Fa-f0-9]{12}')
  if ($matches.Count -gt 0) {
    return $matches[$matches.Count - 1].Value.ToUpperInvariant()
  }
  return $null
}

function Read-DevicePropsSafe($instanceId) {
  $job = Start-Job -ScriptBlock {
    param($id)
    Get-PnpDeviceProperty -InstanceId $id -ErrorAction SilentlyContinue
  } -ArgumentList $instanceId

  $completed = Wait-Job $job -Timeout 18
  if (-not $completed) {
    Stop-Job $job -ErrorAction SilentlyContinue
    Remove-Job $job -Force -ErrorAction SilentlyContinue
    return @()
  }

  $props = Receive-Job $job -ErrorAction SilentlyContinue
  Remove-Job $job -Force -ErrorAction SilentlyContinue
  return $props
}

function Is-Candidate($device) {
  if ($device.Status -ne 'OK') { return $false }
  if (Is-SystemDevice $device) { return $false }
  if ($device.InstanceId -like 'BTH*') { return $true }
  if ($device.InstanceId -like 'HID\*') { return $true }
  if ($device.InstanceId -like 'USB\*' -and $device.Class -in @('HIDClass', 'Mouse', 'Keyboard', 'MEDIA')) { return $true }
  if ($device.Class -in @('Bluetooth', 'HIDClass', 'Mouse', 'Keyboard', 'MEDIA')) { return $true }
  return $false
}

function Is-UsefulAccessoryDevice($device) {
  if ($device.Status -ne 'OK') { return $false }
  if ($device.InstanceId -notlike 'BTH*') { return $false }
  if ($device.Class -in @('Net', 'Ports')) { return $false }
  if (Is-SystemDevice $device) { return $false }
  if (Is-Gamepad $device) { return $false }
  $name = [string]$device.FriendlyName
  if ($device.Class -eq 'System' -and $name -notmatch 'Bose|headphone|headset|airpods|buds|sony|jbl|beats|Hands-Free AG|Hands-Free HF') { return $false }
  if ($device.Class -eq 'Bluetooth' -and $device.InstanceId -notmatch '^BTHLE\\DEV_|^BTHENUM\\DEV_') { return $false }
  if ($device.Class -eq 'Bluetooth') {
    return $name -match 'ipad|tablet|mouse|keyboard|airpods|buds|anker|logitech|razer|steelseries|mx master|mx keys'
  }
  return $name -match 'headphone|headset|hands-free|airpods|buds|bose|sony|jbl|beats|LE-'
}

function Is-Gamepad($device) {
  $text = "$($device.FriendlyName) $($device.InstanceId)"
  return $text -match 'DualSense|Wireless Controller|Xbox|Gamepad|Controller|VID_054C|VID_045E'
}

function Confidence($battery, $device) {
  if ($null -ne $battery) { return 'high' }
  if ($device.InstanceId -like 'BTH*' -and $device.Class -in @('Bluetooth', 'MEDIA', 'HIDClass')) { return 'medium' }
  if ($device.InstanceId -like 'HID\*' -and $device.Class -eq 'HIDClass') { return 'medium' }
  return 'low'
}

function Battery-Reliability($battery, $deviceType, $source) {
  if ($null -eq $battery) { return 'unavailable' }
  if ($deviceType -in @('phone', 'tablet') -and $source -in @('HFP', 'Windows Bluetooth')) { return 'windows_cached' }
  if ($source -eq 'HFP') { return 'estimated' }
  return 'reported'
}

function Battery-StatusReason($battery, $deviceType, $source) {
  if ($null -eq $battery) { return 'Windows reports this device as present, but exposes no standard battery value.' }
  if ($deviceType -in @('phone', 'tablet') -and $source -in @('HFP', 'Windows Bluetooth')) {
    return 'Windows Bluetooth reported this battery value. Phone and tablet Bluetooth battery values can be cached or delayed by Windows.'
  }
  if ($source -eq 'HFP') {
    return 'Battery value reported through a Bluetooth hands-free profile. This can be an estimate and may update slowly.'
  }
  return 'Battery value exposed by Windows device properties.'
}

if ($Mode -eq 'accessory') {
  $devices = foreach ($className in @('System', 'Bluetooth')) {
    Get-PnpDevice -PresentOnly -Class $className -ErrorAction SilentlyContinue
  }
  $devices = $devices |
    Where-Object { Is-UsefulAccessoryDevice $_ } |
    Select-Object -First 8
} else {
  if ($Mode -eq 'gamepad') {
    $scanClasses = @('Bluetooth', 'HIDClass')
  } else {
    $scanClasses = @('Bluetooth', 'HIDClass', 'Mouse', 'Keyboard', 'MEDIA')
  }
  $devices = foreach ($className in $scanClasses) {
    Get-PnpDevice -PresentOnly -Class $className -ErrorAction SilentlyContinue
  }

  $devices = $devices |
    Where-Object { $_ -and (Is-Candidate $_) } |
    Sort-Object InstanceId -Unique |
    Select-Object -First 45
}

$items = foreach ($device in $devices) {
  $name = Clean-Name $device.FriendlyName
  if (-not $name) { continue }
  $isGamepad = Is-Gamepad $device
  if ($Mode -eq 'accessory' -and $isGamepad) { continue }
  if ($Mode -eq 'gamepad' -and -not $isGamepad) { continue }

  $props = Get-PnpDeviceProperty -InstanceId $device.InstanceId -ErrorAction SilentlyContinue
  $batteryResult = Battery-From-Props $props $device
  $battery = $batteryResult.battery
  $source = $batteryResult.source
  $connectionType = Detect-ConnectionType $device
  $confidence = Confidence $battery $device
  $deviceType = Detect-AccessoryType $name $device.Class
  $reliability = Battery-Reliability $battery $deviceType $source

  if ($null -eq $battery -and -not $IncludeUnsupported) { continue }
  if ($null -eq $battery -and $confidence -eq 'low') { continue }

  $container = Read-Prop $props 'DEVPKEY_Device_ContainerId'
  if (-not $container) { $container = Read-Prop $props 'DEVPKEY_Device_BaseContainerId' }
  if (-not $container) { $container = Read-RegistryDeviceValue $device.InstanceId 'ContainerID' }
  $address = Bluetooth-Address $device.InstanceId

  if ($isGamepad) {
    $modelInfo = Detect-GamepadModel $name $device.InstanceId
    [pscustomobject]@{
      id = if ($container) { [string]$container } elseif ($address) { [string]$address } else { $device.InstanceId }
      name = if ($name -match 'Wireless Controller|DualSense|Xbox') { $name } else { $modelInfo.supportedName }
      category = 'gamepad'
      vendor = $modelInfo.vendor
      model = $modelInfo.model
      connectionType = $connectionType
      batteryLevel = $battery
      battery = $battery
      powerState = if ($battery -eq 100) { 'charged' } elseif ($null -ne $battery) { 'on battery' } else { 'unknown' }
      isLowBattery = if ($null -ne $battery) { $battery -le 20 } else { $false }
      lastSeenAt = $now
      updatedAt = $now
      source = if ($source -eq 'Unknown') { 'Windows' } else { $source }
      dataSource = if ($source -eq 'Unknown') { 'Windows' } else { $source }
      status = if ($null -ne $battery) { 'online' } else { 'unsupported' }
      supported = $null -ne $battery
      unsupportedReason = if ($null -eq $battery) { 'Battery not reported by this controller.' } else { '' }
      provider = 'WindowsBatteryProvider'
      providerStatus = $confidence
      statusReason = if ($null -eq $battery) { 'Windows reports this controller as present, but exposes no standard battery value.' } else { 'Battery value exposed by Windows device properties.' }
    }
  } else {
    [pscustomobject]@{
      id = if ($container) { [string]$container } elseif ($address) { [string]$address } else { $device.InstanceId }
      name = $name
      category = 'accessory'
      deviceType = $deviceType
      connectionType = $connectionType
      class_name = $device.Class
      battery = $battery
      connectionState = if ($null -ne $battery) { 'connected' } else { 'present' }
      batterySource = $source
      source = $source
      connected = $true
      supported = $null -ne $battery
      unsupportedReason = if ($null -eq $battery) { 'Battery not reported by this device.' } else { '' }
      updatedAt = $now
      provider = 'WindowsBatteryProvider'
      providerStatus = $confidence
      batteryReliability = $reliability
      statusReason = Battery-StatusReason $battery $deviceType $source
    }
  }
}

$items |
  Where-Object {
    if ($Mode -eq 'accessory') { $_.category -eq 'accessory' }
    elseif ($Mode -eq 'gamepad') { $_.category -eq 'gamepad' }
    else { $true }
  } |
  Group-Object id |
  ForEach-Object {
    $group = $_.Group
    $withBattery = $group | Where-Object { $null -ne $_.battery -or $null -ne $_.batteryLevel } | Select-Object -First 1
    if ($withBattery) { $withBattery } else { $group | Select-Object -First 1 }
  } |
  ConvertTo-Json -Depth 6
