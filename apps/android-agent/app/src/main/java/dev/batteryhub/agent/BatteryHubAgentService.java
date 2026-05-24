package dev.batteryhub.agent;

import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.IBinder;
import android.provider.Settings;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

public class BatteryHubAgentService extends Service {
    private MainActivity.BatterySnapshot latest = new MainActivity.BatterySnapshot();
    private ServerSocket server;
    private Thread serverThread;

    private final BroadcastReceiver batteryReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            latest = MainActivity.readBattery(intent);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        registerReceiver(batteryReceiver, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        startServer();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        unregisterReceiver(batteryReceiver);
        if (server != null) {
            try {
                server.close();
            } catch (Exception ignored) {
            }
        }
        if (serverThread != null) {
            serverThread.interrupt();
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void startServer() {
        if (serverThread != null && serverThread.isAlive()) {
            return;
        }
        serverThread = new Thread(() -> {
            try {
                server = new ServerSocket(MainActivity.PORT);
                while (!Thread.currentThread().isInterrupted()) {
                    Socket socket = server.accept();
                    handleClient(socket);
                }
            } catch (Exception ignored) {
            }
        }, "BatteryHubAgentServer");
        serverThread.setDaemon(true);
        serverThread.start();
    }

    private void handleClient(Socket socket) {
        try (Socket ignored = socket;
             BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream()));
             PrintWriter out = new PrintWriter(socket.getOutputStream())) {
            String request = reader.readLine();
            boolean authorized = request != null && request.contains("token=" + AgentIdentity.token(this));
            String body = authorized ? batteryJson() : "{\"error\":\"invalid token\"}";
            String status = authorized ? "200 OK" : "401 Unauthorized";

            out.print("HTTP/1.1 " + status + "\r\n");
            out.print("Content-Type: application/json\r\n");
            out.print("Access-Control-Allow-Origin: *\r\n");
            out.print("Connection: close\r\n\r\n");
            out.print(body);
            out.flush();
        } catch (Exception ignored) {
        }
    }

    private String batteryJson() {
        return "{"
            + "\"deviceName\":\"" + MainActivity.escapeJson(deviceName()) + "\","
            + "\"batteryPercent\":" + latest.percent + ","
            + "\"chargingState\":\"" + latest.chargingState + "\","
            + "\"chargingMethod\":\"" + latest.chargingMethod + "\","
            + "\"temperatureC\":" + (latest.temperatureC == null ? "null" : latest.temperatureC) + ","
            + "\"health\":\"" + latest.health + "\","
            + "\"agentMode\":\"background-service\","
            + "\"updatedAt\":" + System.currentTimeMillis()
            + "}";
    }

    private String deviceName() {
        String name = Settings.Global.getString(getContentResolver(), Settings.Global.DEVICE_NAME);
        return name == null || name.trim().isEmpty() ? android.os.Build.MODEL : name;
    }
}
