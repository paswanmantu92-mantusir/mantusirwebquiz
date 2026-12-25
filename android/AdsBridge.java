package com.example.bpsc; // change to your package

import android.app.Activity;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.widget.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.appopen.AppOpenAd;
import com.google.android.gms.ads.interstitial.*;
import com.google.android.gms.ads.nativead.*;

/** webView.addJavascriptInterface(new AdsBridge(this, slot), "AndroidBpscAds"); */
public class AdsBridge {
    static final boolean TEST = true; // set false only for the release build
    static final String INTER = TEST ? "ca-app-pub-3940256099942544/1033173712" : "ca-app-pub-5927800302920093/2668847125";
    static final String NATIVE = TEST ? "ca-app-pub-3940256099942544/2247696110" : "ca-app-pub-5927800302920093/2855150586";
    static final String OPEN = TEST ? "ca-app-pub-3940256099942544/9257395921" : "ca-app-pub-5927800302920093/9230550340";

    private final Activity act;
    private final FrameLayout slot; // below the WebView, initially GONE
    private InterstitialAd inter;
    private AppOpenAd open;
    private long lastFull = System.currentTimeMillis(), openLoaded;
    private volatile boolean testing;
    private boolean wantNative, nativeReady;

    public AdsBridge(Activity a, FrameLayout s) {
        act = a; slot = s;
        MobileAds.initialize(a); // call after UMP consent
        loadInter(); loadOpen(); loadNative();
    }
    private void loadInter() {
        InterstitialAd.load(act, INTER, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd ad) { inter = ad; }
        });
    }
    private void loadOpen() {
        AppOpenAd.load(act, OPEN, new AdRequest.Builder().build(), new AppOpenAd.AppOpenAdLoadCallback() {
            @Override public void onAdLoaded(AppOpenAd ad) { open = ad; openLoaded = System.currentTimeMillis(); }
        });
    }
    private void loadNative() {
        new AdLoader.Builder(act, NATIVE).forNativeAd(ad -> {
            NativeAdView v = new NativeAdView(act);
            LinearLayout row = new LinearLayout(act);
            row.setPadding(24, 12, 24, 12);
            TextView head = new TextView(act);
            head.setText("Ad · " + ad.getHeadline());
            row.addView(head, new LinearLayout.LayoutParams(0, -2, 1));
            Button cta = new Button(act);
            cta.setText(ad.getCallToAction());
            row.addView(cta);
            v.addView(row);
            v.setHeadlineView(head); v.setCallToActionView(cta);
            v.setNativeAd(ad);
            slot.removeAllViews(); slot.addView(v);
            nativeReady = true; apply();
        }).build().loadAd(new AdRequest.Builder().build());
    }
    private void apply() { slot.setVisibility(wantNative && nativeReady ? View.VISIBLE : View.GONE); }

    @JavascriptInterface public void setTesting(boolean t) { testing = t; }
    @JavascriptInterface public void setNativeVisible(boolean v) {
        act.runOnUiThread(() -> { wantNative = v; apply(); });
    }
    @JavascriptInterface public void showInterstitial() {
        act.runOnUiThread(() -> {
            if (inter == null) { loadInter(); return; }
            if (System.currentTimeMillis() - lastFull < 180_000) return;
            inter.show(act); inter = null; lastFull = System.currentTimeMillis(); loadInter();
        });
    }
    /** Call from the Activity's onStart(). */
    public void showAppOpen() {
        long now = System.currentTimeMillis();
        if (testing || open == null || now - lastFull < 180_000) return;
        if (now - openLoaded < 4 * 3600_000L) { open.show(act); lastFull = now; }
        open = null; loadOpen();
    }
}
