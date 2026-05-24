package dev.batteryhub.agent;

import android.content.Context;

import java.util.UUID;

final class AgentIdentity {
    private static final String PREFS = "batteryhub_agent";
    private static final String TOKEN = "token";

    private AgentIdentity() {
    }

    static String token(Context context) {
        String existing = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(TOKEN, null);
        if (existing != null && !existing.trim().isEmpty()) {
            return existing;
        }
        String next = UUID.randomUUID().toString().substring(0, 8);
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(TOKEN, next).apply();
        return next;
    }
}
