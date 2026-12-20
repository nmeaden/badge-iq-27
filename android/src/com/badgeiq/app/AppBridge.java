package com.badgeiq.app;

import android.app.Activity;
import android.webkit.JavascriptInterface;

// Lets the page show which app (APK) version is installed.
public class AppBridge {
    private final Activity act;

    public AppBridge(Activity act) { this.act = act; }

    @JavascriptInterface
    public String version() {
        try { return act.getPackageManager().getPackageInfo(act.getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
    }
}
