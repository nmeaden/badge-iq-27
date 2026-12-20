package com.badgeiq.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// Keeps the app's own page inside the WebView and opens every other link (sources, credits) in the browser.
public class LinkClient extends WebViewClient {
    private final Activity act;
    private final String base;

    public LinkClient(Activity act, String base) { this.act = act; this.base = base; }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (u.toString().startsWith(base)) return false;
        try { act.startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
    }
}
