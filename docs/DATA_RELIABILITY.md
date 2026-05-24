# Battery Data Reliability

BatteryHub reports the battery value exposed by the local device provider. It does not invent or smooth battery percentages.

## Reliability Labels

| Label | Meaning |
| --- | --- |
| `reported` | The provider exposed a direct battery value through a standard device property. |
| `estimated` | The value came from a Bluetooth profile such as HFP. It may be coarse or slow to update. |
| `windows_cached` | Windows reported the value, but phone/tablet Bluetooth battery values may be cached or delayed. |
| `unavailable` | Windows sees the device, but no standard battery value is exposed. |

## Why Windows Can Be Wrong

BatteryHub reads local Windows device properties. If the Windows Bluetooth panel shows an old value, BatteryHub will see the same old value.

Common fixes:

- Disconnect and reconnect the Bluetooth device.
- Turn Bluetooth off and on again.
- Remove and re-pair the device.
- Wait for Windows to refresh its Bluetooth cache.

BatteryHub labels uncertain values instead of presenting them as guaranteed real-time readings.
