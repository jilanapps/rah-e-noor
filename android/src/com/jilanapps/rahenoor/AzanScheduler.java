package com.jilanapps.rahenoor;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * v3.0 native azan + silent scheduler.
 * The web app sends a list of upcoming events (epoch millis). We keep ONE exact alarm
 * armed for the next event; when it fires AzanReceiver handles it and arms the next one.
 * Works with the app closed and after reboot (BOOT_COMPLETED re-arms).
 * Azan audio = notification channel custom sound (res/raw/azan), alarm usage, so it plays
 * at prayer time without a foreground service. Fajr slot: if res/raw/azan_fajr exists it is
 * used for Fajr on its own channel, otherwise the normal azan is used.
 */
public class AzanScheduler {
    static final String PREFS = "rn_azan";
    static final String KEY_EVENTS = "events";
    static final String ACTION_FIRE = "com.jilanapps.rahenoor.AZAN_FIRE";
    static final String ACTION_STOP = "com.jilanapps.rahenoor.AZAN_STOP";
    static final int RC_ALARM = 4101;
    static final int NOTIF_ID = 7101;
    static final String CH_AZAN = "azan_main_v3";
    static final String CH_SILENT = "rn_info_v3";

    static int fajrRes(Context c) {
        int id = c.getResources().getIdentifier("azan_fajr", "raw", c.getPackageName());
        return id;
    }
    static String fajrChannel(Context c) {
        return fajrRes(c) != 0 ? "azan_fajr_v3" : CH_AZAN;
    }
    static Uri soundUri(Context c, boolean fajr) {
        String name = (fajr && fajrRes(c) != 0) ? "azan_fajr" : "azan";
        return Uri.parse("android.resource://" + c.getPackageName() + "/raw/" + name);
    }

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build();
            if (nm.getNotificationChannel(CH_AZAN) == null) {
                NotificationChannel ch = new NotificationChannel(CH_AZAN, "Azan (namaz ka waqt)", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Har namaz ke waqt azan ki awaz");
                ch.setSound(soundUri(c, false), aa);
                ch.enableVibration(true);
                ch.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
            if (fajrRes(c) != 0 && nm.getNotificationChannel("azan_fajr_v3") == null) {
                NotificationChannel ch = new NotificationChannel("azan_fajr_v3", "Azan - Fajr", NotificationManager.IMPORTANCE_HIGH);
                ch.setSound(soundUri(c, true), aa);
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
            if (nm.getNotificationChannel(CH_SILENT) == null) {
                NotificationChannel ch = new NotificationChannel(CH_SILENT, "Silent mode info", NotificationManager.IMPORTANCE_LOW);
                ch.setSound(null, null);
                nm.createNotificationChannel(ch);
            }
        } catch (Exception e) { }
    }

    static boolean canExact(Context c) {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
                return am.canScheduleExactAlarms();
            }
        } catch (Exception e) { return false; }
        return true;
    }

    /** events JSON: [{"t":epochMillis,"k":"azan"|"silent_on"|"silent_off","p":"Fajr","d":35}, ...] */
    static void save(Context c, String json) {
        try {
            JSONArray in = new JSONArray(json);
            JSONArray out = new JSONArray();
            long now = System.currentTimeMillis();
            for (int i = 0; i < in.length(); i++) {
                JSONObject o = in.getJSONObject(i);
                if (o.optLong("t", 0) > now - 60000) out.put(o);
            }
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY_EVENTS, out.toString()).apply();
        } catch (Exception e) { }
        armNext(c);
    }

    static JSONArray load(Context c) {
        try {
            return new JSONArray(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_EVENTS, "[]"));
        } catch (Exception e) { return new JSONArray(); }
    }

    static PendingIntent firePI(Context c) {
        Intent i = new Intent(c, AzanReceiver.class);
        i.setAction(ACTION_FIRE);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(c, RC_ALARM, i, fl);
    }

    static long nextTime(Context c) {
        JSONArray ev = load(c);
        long now = System.currentTimeMillis(), best = Long.MAX_VALUE;
        for (int i = 0; i < ev.length(); i++) {
            long t = ev.optJSONObject(i) == null ? 0 : ev.optJSONObject(i).optLong("t", 0);
            if (t > now + 1000 && t < best) best = t;
        }
        return best == Long.MAX_VALUE ? 0 : best;
    }

    static void armNext(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = firePI(c);
            am.cancel(pi);
            long t = nextTime(c);
            if (t <= 0) return;
            // v3.0.3: setAlarmClock is exempt from Doze/App Standby batching and needs no
            // SCHEDULE_EXACT_ALARM permission — Infinix XOS was delaying
            // setExactAndAllowWhileIdle by ~14 min (Isha due 6:39 PM rang 6:53 PM).
            // showIntent opens the app when the user taps the alarm-clock icon.
            try {
                Intent li = new Intent(c, MainActivity.class);
                li.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
                PendingIntent show = PendingIntent.getActivity(c, 0, li, fl);
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, show), pi);
            } catch (Exception e) {
                if (canExact(c)) {
                    if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
                    else am.setExact(AlarmManager.RTC_WAKEUP, t, pi);
                } else {
                    if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
                    else am.set(AlarmManager.RTC_WAKEUP, t, pi);
                }
            }
        } catch (Exception e) { }
    }

    static String status(Context c) {
        try {
            JSONObject o = new JSONObject();
            boolean notif = true;
            if (Build.VERSION.SDK_INT >= 33) {
                notif = c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == android.content.pm.PackageManager.PERMISSION_GRANTED;
            }
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) notif = false;
            o.put("notif", notif);
            o.put("exact", canExact(c));
            boolean dnd = true;
            if (Build.VERSION.SDK_INT >= 23) dnd = nm.isNotificationPolicyAccessGranted();
            o.put("dnd", dnd);
            o.put("next", nextTime(c));
            o.put("count", load(c).length());
            o.put("fajrFile", fajrRes(c) != 0);
            o.put("native", true);
            return o.toString();
        } catch (Exception e) { return "{\"native\":true}"; }
    }
}
