package com.jilanapps.rahenoor;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Fires azan notification / silent-mode changes, then arms the next event. */
public class AzanReceiver extends BroadcastReceiver {
    static final String[] UR = {"Fajr", "فجر", "Dhuhr", "ظہر", "Asr", "عصر", "Maghrib", "مغرب", "Isha", "عشاء"};

    static String urName(String p) {
        for (int i = 0; i < UR.length; i += 2) if (UR[i].equalsIgnoreCase(p)) return UR[i + 1];
        return "";
    }

    @Override public void onReceive(Context c, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        try {
            if (AzanScheduler.ACTION_STOP.equals(a)) {
                NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
                nm.cancel(AzanScheduler.NOTIF_ID);
                return;
            }
            if (AzanScheduler.ACTION_FIRE.equals(a)) {
                handleDue(c);
            }
        } catch (Exception e) { }
        // BOOT_COMPLETED, TIME_SET, TIMEZONE_CHANGED, MY_PACKAGE_REPLACED, or after firing
        AzanScheduler.armNext(c);
    }

    static void handleDue(Context c) {
        JSONArray ev = AzanScheduler.load(c);
        long now = System.currentTimeMillis();
        JSONArray keep = new JSONArray();
        for (int i = 0; i < ev.length(); i++) {
            JSONObject o = ev.optJSONObject(i);
            if (o == null) continue;
            long t = o.optLong("t", 0);
            if (t <= now + 1500) {
                // due (allow late delivery up to 20 min for azan; silent events any time)
                String k = o.optString("k", "azan");
                if ("azan".equals(k)) { if (now - t < 20 * 60000L) showAzan(c, o.optString("p", "")); }
                else if ("silent_on".equals(k)) { if (now - t < 60 * 60000L) silent(c, true); }
                else if ("silent_off".equals(k)) silent(c, false);
            } else keep.put(o);
        }
        c.getSharedPreferences(AzanScheduler.PREFS, Context.MODE_PRIVATE).edit()
                .putString(AzanScheduler.KEY_EVENTS, keep.toString()).apply();
    }

    static void showAzan(Context c, String prayer) {
        try {
            AzanScheduler.ensureChannels(c);
            boolean fajr = "Fajr".equalsIgnoreCase(prayer);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            Intent open = new Intent(c, MainActivity.class);
            open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent openPI = PendingIntent.getActivity(c, 4201, open, fl);
            Intent stop = new Intent(c, AzanReceiver.class);
            stop.setAction(AzanScheduler.ACTION_STOP);
            PendingIntent stopPI = PendingIntent.getBroadcast(c, 4202, stop, fl);
            String title = prayer + " ka waqt ho gaya \u2022 " + urName(prayer);
            String text = "Hayya 'alas-Salah \u2014 namaz ki taraf aao";
            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(c, fajr ? AzanScheduler.fajrChannel(c) : AzanScheduler.CH_AZAN)
                    : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat_azan)
                    .setContentTitle(title)
                    .setContentText(text)
                    .setContentIntent(openPI)
                    .setAutoCancel(true)
                    .setCategory(Notification.CATEGORY_ALARM)
                    .setVisibility(Notification.VISIBILITY_PUBLIC)
                    .addAction(new Notification.Action.Builder(null, "Stop azan", stopPI).build());
            if (Build.VERSION.SDK_INT < 26) {
                b.setSound(AzanScheduler.soundUri(c, fajr), AudioManager.STREAM_ALARM);
                b.setPriority(Notification.PRIORITY_MAX);
            }
            nm.notify(AzanScheduler.NOTIF_ID, b.build());
        } catch (Exception e) { }
    }

    static void silent(Context c, boolean on) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            SharedPreferences sp = c.getSharedPreferences(AzanScheduler.PREFS, Context.MODE_PRIVATE);
            if (on) {
                int cur = am.getRingerMode();
                if (cur == AudioManager.RINGER_MODE_NORMAL) {
                    try { am.setRingerMode(AudioManager.RINGER_MODE_SILENT); }
                    catch (SecurityException se) { am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE); }
                    sp.edit().putBoolean("silenced", true).apply();
                }
            } else if (sp.getBoolean("silenced", false)) {
                try { am.setRingerMode(AudioManager.RINGER_MODE_NORMAL); } catch (SecurityException se) { }
                sp.edit().putBoolean("silenced", false).apply();
            }
        } catch (Exception e) { }
    }
}
