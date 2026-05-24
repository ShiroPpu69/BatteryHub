package dev.batteryhub.agent;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Bundle;
import android.provider.Settings;
import android.text.format.Formatter;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.Locale;

public class MainActivity extends Activity {
    static final int PORT = 8787;

    private TextView statusView;
    private TextView pairingView;
    private BatterySnapshot latest = new BatterySnapshot();

    private final BroadcastReceiver batteryReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            latest = readBattery(intent);
            render();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        startService(new Intent(this, BatteryHubAgentService.class));
        buildUi();
        registerReceiver(batteryReceiver, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
    }

    @Override
    protected void onDestroy() {
        unregisterReceiver(batteryReceiver);
        super.onDestroy();
    }

    private void buildUi() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        layout.setPadding(44, 44, 44, 44);
        layout.setBackgroundColor(0xFF0C0F14);

        TextView title = new TextView(this);
        title.setText("BatteryHub Agent");
        title.setTextSize(30);
        title.setTextColor(0xFFEEF3F8);

        statusView = new TextView(this);
        statusView.setTextSize(18);
        statusView.setTextColor(0xFF94A2B4);
        statusView.setPadding(0, 28, 0, 28);

        pairingView = new TextView(this);
        pairingView.setTextSize(16);
        pairingView.setTextColor(0xFF68D8F5);

        TextView privacy = new TextView(this);
        privacy.setText("BatteryHub only reports battery status on your local network. It does not read notifications, SMS, contacts, files, photos, camera, or microphone.");
        privacy.setTextSize(15);
        privacy.setTextColor(0xFF94A2B4);
        privacy.setPadding(0, 28, 0, 0);

        TextView background = new TextView(this);
        background.setText("Background service: running while Android allows this app to stay active. If your phone stops updating, disable battery optimization for BatteryHub Agent.");
        background.setTextSize(14);
        background.setTextColor(0xFF6EE7FF);
        background.setPadding(0, 22, 0, 0);

        layout.addView(title);
        layout.addView(statusView);
        layout.addView(pairingView);
        layout.addView(privacy);
        layout.addView(background);
        setContentView(layout);
        render();
    }

    private void render() {
        statusView.setText(
            "Device: " + deviceName() + "\n" +
            "Battery: " + latest.percent + "%\n" +
            "Charging: " + latest.chargingState + "\n" +
            "Method: " + latest.chargingMethod + "\n" +
            "Temperature: " + formatTemperature() + "\n" +
            "Health: " + latest.health
        );

        pairingView.setText(
            "Pair in BatteryHub for Windows:\n" +
            "http://" + localIp() + ":" + PORT + "\n" +
            "Token: " + AgentIdentity.token(this)
        );
    }

    static BatterySnapshot readBattery(Intent intent) {
        int level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
        int scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
        int percent = level >= 0 && scale > 0 ? level * 100 / scale : 0;
        int plugged = intent.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0);
        int status = intent.getIntExtra(BatteryManager.EXTRA_STATUS, BatteryManager.BATTERY_STATUS_UNKNOWN);
        int temp = intent.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Integer.MIN_VALUE);
        int health = intent.getIntExtra(BatteryManager.EXTRA_HEALTH, BatteryManager.BATTERY_HEALTH_UNKNOWN);

        return new BatterySnapshot(
            percent,
            chargingState(status),
            chargingMethod(plugged),
            temp == Integer.MIN_VALUE ? null : temp / 10.0,
            healthState(health)
        );
    }

    private static String chargingState(int status) {
        switch (status) {
            case BatteryManager.BATTERY_STATUS_CHARGING:
                return "Charging";
            case BatteryManager.BATTERY_STATUS_FULL:
                return "Full";
            case BatteryManager.BATTERY_STATUS_DISCHARGING:
                return "Discharging";
            case BatteryManager.BATTERY_STATUS_NOT_CHARGING:
                return "Not charging";
            default:
                return "Unknown";
        }
    }

    private static String chargingMethod(int plugged) {
        switch (plugged) {
            case BatteryManager.BATTERY_PLUGGED_USB:
                return "USB";
            case BatteryManager.BATTERY_PLUGGED_AC:
                return "AC";
            case BatteryManager.BATTERY_PLUGGED_WIRELESS:
                return "Wireless";
            default:
                return "None";
        }
    }

    private static String healthState(int health) {
        switch (health) {
            case BatteryManager.BATTERY_HEALTH_GOOD:
                return "Good";
            case BatteryManager.BATTERY_HEALTH_OVERHEAT:
                return "Overheat";
            case BatteryManager.BATTERY_HEALTH_DEAD:
                return "Dead";
            case BatteryManager.BATTERY_HEALTH_OVER_VOLTAGE:
                return "Over voltage";
            case BatteryManager.BATTERY_HEALTH_COLD:
                return "Cold";
            default:
                return "Unknown";
        }
    }

    private String formatTemperature() {
        if (latest.temperatureC == null) {
            return "Unavailable";
        }
        return String.format(Locale.US, "%.1f C", latest.temperatureC);
    }

    private String deviceName() {
        String name = Settings.Global.getString(getContentResolver(), Settings.Global.DEVICE_NAME);
        return name == null || name.trim().isEmpty() ? android.os.Build.MODEL : name;
    }

    private String localIp() {
        WifiManager wifi = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wifi == null || wifi.getConnectionInfo() == null) {
            return "0.0.0.0";
        }
        return Formatter.formatIpAddress(wifi.getConnectionInfo().getIpAddress());
    }

    static String escapeJson(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    static final class BatterySnapshot {
        final int percent;
        final String chargingState;
        final String chargingMethod;
        final Double temperatureC;
        final String health;

        BatterySnapshot() {
            this(0, "Unknown", "Unknown", null, "Unknown");
        }

        BatterySnapshot(int percent, String chargingState, String chargingMethod, Double temperatureC, String health) {
            this.percent = percent;
            this.chargingState = chargingState;
            this.chargingMethod = chargingMethod;
            this.temperatureC = temperatureC;
            this.health = health;
        }
    }
}
