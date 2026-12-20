package com.badgeiq.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import android.util.Base64;
import org.json.JSONObject;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

// Badge IQ 27. Shows the planner page full screen. The page is bundled for offline use;
// each launch also fetches the latest page from the website and checks version.json for a newer APK.
public class MainActivity extends Activity {
    static final String BASE = "https://badgeiq.app/";
    static final String SITE = "https://nmeaden.github.io/badge-iq-27/";
    // Public half of the page-signing key. Updates are only used if index.html.sig verifies against it,
    // so a changed or tampered page on the website can't reach installed apps.
    static final String PAGE_KEY = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEX46iZBR0InrNeSGpQiVPTo62GFpiSJ69gaFjjG5btx8acEBykqC4bsUbjKnp+MaimtnlnZ3mBvUiOTx8m79SFA==";
    private WebView web;
    private File cached;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.parseColor("#0b0c10"));
        getWindow().setNavigationBarColor(Color.parseColor("#0b0c10"));
        cached = new File(getFilesDir(), "index.html");
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0b0c10"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        web.setWebViewClient(new LinkClient(this, BASE));
        web.addJavascriptInterface(new AppBridge(this), "BadgeIQApp");
        setContentView(web);
        loadPage();
        new Thread(this::checkForUpdates).start();
    }

    private void loadPage() {
        String html = null;
        if (cached.exists()) html = readStream(fileIn(cached));
        if (html == null || !html.contains("Badge IQ")) html = readStream(assetIn("index.html"));
        if (html == null) html = "<p>Could not load Badge IQ.</p>";
        web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null);
    }

    private void checkForUpdates() {
        // 1. newest planner page
        try {
            long t = System.currentTimeMillis();
            byte[] bytes = downloadBytes(SITE + "index.html?t=" + t);
            byte[] sig = downloadBytes(SITE + "index.html.sig?t=" + t);
            String fresh = bytes != null && sig != null && verified(bytes, sig) ? new String(bytes, "UTF-8") : null;
            if (fresh != null && fresh.contains("<title>Badge IQ 27") && fresh.contains("ENGINE")) {
                String old = cached.exists() ? readStream(fileIn(cached)) : readStream(assetIn("index.html"));
                if (!fresh.equals(old)) {
                    try (FileOutputStream out = new FileOutputStream(cached)) { out.write(fresh.getBytes("UTF-8")); }
                    runOnUiThread(() -> {
                        if (isFinishing() || isDestroyed()) return;
                        loadPage();
                        Toast.makeText(this, "Badge IQ updated to the latest version", Toast.LENGTH_SHORT).show();
                    });
                }
            }
        } catch (Exception e) { }
        // 2. newer app (APK) version
        try {
            String v = download(SITE + "version.json?t=" + System.currentTimeMillis());
            if (v == null) return;
            JSONObject j = new JSONObject(v);
            int latest = j.optInt("versionCode", 0);
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (latest > pi.versionCode) {
                String name = j.optString("versionName", "");
                String notes = j.optString("notes", "");
                String apk = SITE + j.optString("apk", "BadgeIQ27.apk");
                runOnUiThread(() -> { if (isFinishing() || isDestroyed()) return; new AlertDialog.Builder(this)
                    .setTitle("New version " + name)
                    .setMessage((notes.isEmpty() ? "" : notes + "\n\n") + "Download it and tap the file to install over this one. Your saved builds stay.")
                    .setPositiveButton("Download", (d, w) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(apk))); } catch (Exception e) { } })
                    .setNegativeButton("Later", null)
                    .show(); });
            }
        } catch (Exception e) { }
    }

    static boolean verified(byte[] data, byte[] sigB64) {
        try {
            PublicKey key = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(Base64.decode(PAGE_KEY, Base64.DEFAULT)));
            Signature v = Signature.getInstance("SHA256withECDSA");
            v.initVerify(key);
            v.update(data);
            return v.verify(Base64.decode(new String(sigB64, "UTF-8").trim(), Base64.DEFAULT));
        } catch (Exception e) {
            return false;
        }
    }

    private byte[] downloadBytes(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(10000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return null;
            try (InputStream i = c.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = i.read(buf)) > 0) out.write(buf, 0, n);
                return out.toByteArray();
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private String download(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(10000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return null;
            return readStream(c.getInputStream());
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private InputStream assetIn(String name) { try { return getAssets().open(name); } catch (Exception e) { return null; } }
    private InputStream fileIn(File f) { try { return new FileInputStream(f); } catch (Exception e) { return null; } }

    private static String readStream(InputStream in) {
        if (in == null) return null;
        try (InputStream i = in) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = i.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
