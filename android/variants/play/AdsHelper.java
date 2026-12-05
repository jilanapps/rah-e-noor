package com.jilanapps.rahenoor;

import android.app.Activity;
import android.view.View;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.initialization.InitializationStatus;
import com.google.android.gms.ads.initialization.OnInitializationCompleteListener;

/** Google Play build only: one anchored adaptive banner at the bottom (own container, never over content). */
public class AdsHelper {
    public static View create(final Activity a, String unitId) {
        try {
            MobileAds.initialize(a, new OnInitializationCompleteListener() {
                @Override public void onInitializationComplete(InitializationStatus status) {}
            });
            final AdView v = new AdView(a);
            v.setVisibility(View.GONE); // shown only after an ad actually loads
            v.setAdUnitId(unitId);
            AdSize size;
            try {
                android.util.DisplayMetrics dm = a.getResources().getDisplayMetrics();
                int w = (int) (dm.widthPixels / dm.density);
                if (w <= 0) w = 320;
                size = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(a, w);
            } catch (Exception e) { size = AdSize.BANNER; }
            v.setAdSize(size);
            v.setAdListener(new AdListener() {
                @Override public void onAdLoaded() {
                    a.runOnUiThread(new Runnable() { public void run() {
                        try { v.setVisibility(View.VISIBLE); } catch (Exception e) {}
                    }});
                }
                @Override public void onAdFailedToLoad(LoadAdError error) { /* stay hidden */ }
            });
            v.loadAd(new AdRequest.Builder().build());
            return v;
        } catch (Exception e) { return null; }
    }
    public static void pause(View v) { if (v instanceof AdView) ((AdView) v).pause(); }
    public static void resume(View v) { if (v instanceof AdView) ((AdView) v).resume(); }
    public static void destroy(View v) { if (v instanceof AdView) ((AdView) v).destroy(); }
}
