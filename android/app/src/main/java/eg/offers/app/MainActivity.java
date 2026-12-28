package eg.offers.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

/**
 * A thin shell around the live site. Every screen comes from
 * https://offers-eg.ahmadzaky8010.workers.dev, so a deploy reaches the app
 * without shipping a new APK.
 */
public class MainActivity extends Activity {

    private static final String HOME = "https://offers-eg.ahmadzaky8010.workers.dev";
    private static final String HOME_HOST = "offers-eg.ahmadzaky8010.workers.dev";
    private static final int SAND = Color.parseColor("#f4efec");
    private static final int INK = Color.parseColor("#251f21");
    private static final int MUTED = Color.parseColor("#585254");
    private static final int TEAL = Color.parseColor("#73a89a");

    private WebView web;
    private FrameLayout offline;
    private ProgressBar progress;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(SAND);
        root.setFitsSystemWindows(true);

        web = new WebView(this);
        web.setBackgroundColor(SAND);
        web.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " OffersEGApp/1.0");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return openElsewhere(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return openElsewhere(Uri.parse(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progress.setVisibility(View.GONE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showOffline();
            }

            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                showOffline();
            }
        });

        progress = new ProgressBar(this);
        FrameLayout.LayoutParams progressParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        progressParams.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        progressParams.topMargin = 32;
        progress.setLayoutParams(progressParams);

        offline = buildOfflineView();
        offline.setVisibility(View.GONE);

        root.addView(web);
        root.addView(progress);
        root.addView(offline);
        setContentView(root);

        if (savedInstanceState == null) {
            web.loadUrl(HOME);
        } else {
            web.restoreState(savedInstanceState);
        }
    }

    private FrameLayout buildOfflineView() {
        FrameLayout overlay = new FrameLayout(this);
        overlay.setBackgroundColor(SAND);
        overlay.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        int pad = dp(24);
        box.setPadding(pad, pad, pad, pad);
        FrameLayout.LayoutParams boxParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        boxParams.gravity = Gravity.CENTER;
        box.setLayoutParams(boxParams);

        TextView title = new TextView(this);
        title.setText(R.string.offline_title);
        title.setTextSize(22);
        title.setTextColor(INK);
        title.setGravity(Gravity.CENTER);

        TextView body = new TextView(this);
        body.setText(R.string.offline_body);
        body.setTextSize(15);
        body.setTextColor(MUTED);
        body.setGravity(Gravity.CENTER);
        body.setPadding(0, dp(12), 0, dp(20));

        Button retry = new Button(this);
        retry.setText(R.string.offline_retry);
        retry.setAllCaps(false);
        retry.setBackgroundColor(TEAL);
        retry.setTextColor(Color.WHITE);
        retry.setPadding(dp(28), dp(10), dp(28), dp(10));
        retry.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                offline.setVisibility(View.GONE);
                progress.setVisibility(View.VISIBLE);
                web.reload();
            }
        });

        box.addView(title);
        box.addView(body);
        box.addView(retry);
        overlay.addView(box);
        return overlay;
    }

    private void showOffline() {
        progress.setVisibility(View.GONE);
        offline.setVisibility(View.VISIBLE);
    }

    /** True when the URL was handed to another app, so the WebView must not load it. */
    private boolean openElsewhere(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();

        if (("http".equals(scheme) || "https".equals(scheme)) && HOME_HOST.equals(host)) {
            return false;
        }

        Intent intent;
        if ("tel".equals(scheme)) {
            intent = new Intent(Intent.ACTION_DIAL, uri);
        } else if ("mailto".equals(scheme) || "sms".equals(scheme) || "whatsapp".equals(scheme)
                || "geo".equals(scheme) || "market".equals(scheme)) {
            intent = new Intent(Intent.ACTION_VIEW, uri);
        } else if ("http".equals(scheme) || "https".equals(scheme)) {
            intent = new Intent(Intent.ACTION_VIEW, uri);
        } else {
            return false;
        }

        try {
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException notFound) {
            Toast.makeText(this, R.string.link_unavailable, Toast.LENGTH_SHORT).show();
            return true;
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null) web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.setWebViewClient(null);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
