package tc.gt.mercurealdatasaver.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.MimeTypeMap;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * MercuReal Data Saver — lightweight native WebView shell.
 *
 * Supports Android 5.0 (API 21) and up: framework APIs only, no AndroidX,
 * no native code, one universal APK.
 *
 * The built web app (dist/, copied to assets/www by CI) is served from the
 * fake HTTPS origin https://appassets.androidplatform.net/ via
 * shouldInterceptRequest, so absolute asset paths, localStorage and the
 * HTTPS speed test all behave like they do on the website. Cleartext
 * traffic is disabled in the manifest.
 */
public class MainActivity extends Activity {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/index.html";
    private static final int REQUEST_FILE_CHOOSER = 1001;
    private static final int REQUEST_CREATE_DOCUMENT = 1002;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    // Pending download held while the pre-API-29 document picker is open.
    private byte[] pendingDownloadBytes;
    private String pendingDownloadName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Splash theme is set in the manifest; swap to the normal theme now.
        setTheme(R.style.AppTheme);
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.setStatusBarColor(Color.parseColor("#020617"));
        window.setNavigationBarColor(Color.parseColor("#020617"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#020617"));
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        // Bundled content is served over the fake HTTPS origin, never file://.
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUserAgentString(settings.getUserAgentString() + " MercuRealDataSaver/2.0.0");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, false);

        // Bridge used by the injected download hook (blob:/data: downloads).
        webView.addJavascriptInterface(new DownloadBridge(), "AndroidDownload");
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimeType, long contentLength) {
                downloadHttpFile(url, contentDisposition, mimeType);
            }
        });

        webView.setWebViewClient(new AssetWebViewClient());
        webView.setWebChromeClient(new AppWebChromeClient());

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    // ------------------------------------------------------------------ assets

    private class AssetWebViewClient extends WebViewClient {

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!ASSET_HOST.equals(uri.getHost())) {
                return null; // e.g. https://speed.cloudflare.com speed test
            }
            String path = uri.getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }
            // Strip leading slash and refuse path traversal outside assets/www.
            String assetPath = path.startsWith("/") ? path.substring(1) : path;
            if (assetPath.contains("..")) {
                return notFound();
            }
            try {
                InputStream stream = getAssets().open("www/" + assetPath);
                String mime = mimeTypeFor(assetPath);
                String encoding = mime.startsWith("text/") || mime.contains("javascript")
                        || mime.contains("json") ? "UTF-8" : null;
                WebResourceResponse response = new WebResourceResponse(mime, encoding, stream);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-cache");
                headers.put("Access-Control-Allow-Origin", "*");
                response.setResponseHeaders(headers);
                return response;
            } catch (IOException e) {
                return notFound();
            }
        }

        private WebResourceResponse notFound() {
            byte[] body = "Not found".getBytes(StandardCharsets.UTF_8);
            WebResourceResponse response = new WebResourceResponse(
                    "text/plain", "UTF-8", new ByteArrayInputStream(body));
            response.setStatusCodeAndReasonPhrase(404, "Not Found");
            return response;
        }

        // API 24+
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return handleNavigation(request.getUrl());
        }

        // API 21-23
        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return handleNavigation(Uri.parse(url));
        }

        private boolean handleNavigation(Uri uri) {
            String scheme = uri.getScheme();
            if (scheme == null) {
                return true;
            }
            if (("https".equals(scheme) || "http".equals(scheme))
                    && ASSET_HOST.equals(uri.getHost())) {
                return false; // bundled app navigation stays in the WebView
            }
            if ("blob".equals(scheme) || "data".equals(scheme)) {
                return false; // handled by the injected download hook
            }
            // External links (https, tel:, mailto:, sms:, whatsapp:, ...) open
            // in the user's browser / relevant app.
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            } catch (ActivityNotFoundException e) {
                toast("No app found to open this link");
            }
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            view.evaluateJavascript(DOWNLOAD_HOOK_JS, null);
        }
    }

    private static String mimeTypeFor(String path) {
        String ext = "";
        int dot = path.lastIndexOf('.');
        if (dot >= 0 && dot < path.length() - 1) {
            ext = path.substring(dot + 1).toLowerCase(Locale.US);
        }
        switch (ext) {
            case "html":
            case "htm":
                return "text/html";
            case "js":
            case "mjs":
                return "text/javascript";
            case "css":
                return "text/css";
            case "json":
            case "webmanifest":
                return "application/json";
            case "svg":
                return "image/svg+xml";
            case "png":
                return "image/png";
            case "jpg":
            case "jpeg":
                return "image/jpeg";
            case "webp":
                return "image/webp";
            case "ico":
                return "image/x-icon";
            case "woff2":
                return "font/woff2";
            case "woff":
                return "font/woff";
            case "txt":
                return "text/plain";
            default:
                String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return mime != null ? mime : "application/octet-stream";
        }
    }

    // ------------------------------------------------------------- file chooser

    private class AppWebChromeClient extends WebChromeClient {

        @Override
        public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> callback,
                                         FileChooserParams params) {
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(null);
            }
            filePathCallback = callback;

            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            String[] acceptTypes = params.getAcceptTypes();
            String type = "*/*";
            if (acceptTypes != null && acceptTypes.length > 0
                    && acceptTypes[0] != null && !acceptTypes[0].isEmpty()) {
                type = acceptTypes[0];
                if (acceptTypes.length > 1) {
                    intent.putExtra(Intent.EXTRA_MIME_TYPES, acceptTypes);
                    type = "*/*";
                }
            }
            intent.setType(type);
            if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            }
            try {
                startActivityForResult(
                        Intent.createChooser(intent, "Choose file"), REQUEST_FILE_CHOOSER);
            } catch (ActivityNotFoundException e) {
                filePathCallback = null;
                callback.onReceiveValue(null);
                toast("No file picker found");
                return false;
            }
            return true;
        }

        @Override
        public boolean onJsAlert(WebView view, String url, String message, final JsResult result) {
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle(R.string.app_name)
                    .setMessage(message)
                    .setPositiveButton(android.R.string.ok, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.confirm();
                        }
                    })
                    .setOnCancelListener(new DialogInterface.OnCancelListener() {
                        @Override
                        public void onCancel(DialogInterface dialog) {
                            result.cancel();
                        }
                    })
                    .show();
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView view, String url, String message, final JsResult result) {
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle(R.string.app_name)
                    .setMessage(message)
                    .setPositiveButton(android.R.string.ok, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.confirm();
                        }
                    })
                    .setNegativeButton(android.R.string.cancel, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.cancel();
                        }
                    })
                    .setOnCancelListener(new DialogInterface.OnCancelListener() {
                        @Override
                        public void onCancel(DialogInterface dialog) {
                            result.cancel();
                        }
                    })
                    .show();
            return true;
        }

        @Override
        public boolean onJsPrompt(WebView view, String url, String message, String defaultValue,
                                  final JsPromptResult result) {
            // The app does not use prompt(); cancel cleanly instead of hanging.
            result.cancel();
            return true;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == REQUEST_FILE_CHOOSER) {
            if (filePathCallback == null) {
                return;
            }
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                ClipData clipData = data.getClipData();
                if (clipData != null && clipData.getItemCount() > 0) {
                    results = new Uri[clipData.getItemCount()];
                    for (int i = 0; i < clipData.getItemCount(); i++) {
                        results[i] = clipData.getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        } else if (requestCode == REQUEST_CREATE_DOCUMENT) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null
                    && pendingDownloadBytes != null) {
                final Uri target = data.getData();
                final byte[] bytes = pendingDownloadBytes;
                final String name = pendingDownloadName;
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        boolean ok = writeToUri(target, bytes);
                        toastOnUi(ok ? "Saved " + name : "Could not save " + name);
                    }
                }).start();
            } else if (pendingDownloadName != null) {
                toast("Save cancelled");
            }
            pendingDownloadBytes = null;
            pendingDownloadName = null;
        }
    }

    // ---------------------------------------------------------------- downloads

    /**
     * Receives blob:/data: downloads (CSV export, JSON backup, compressed
     * images) from the injected JS hook as base64 and saves them.
     */
    public class DownloadBridge {
        @JavascriptInterface
        public void saveBase64(final String fileName, final String mimeType, final String base64) {
            final String name = sanitizeFileName(fileName);
            final String mime = (mimeType == null || mimeType.isEmpty())
                    ? "application/octet-stream" : mimeType;
            final byte[] bytes;
            try {
                bytes = Base64.decode(base64, Base64.DEFAULT);
            } catch (IllegalArgumentException e) {
                toastOnUi("Download failed");
                return;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                // API 29+: save straight to Downloads via MediaStore,
                // no storage permission needed.
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        boolean ok = saveToDownloadsMediaStore(name, mime, bytes);
                        toastOnUi(ok ? "Saved to Downloads: " + name
                                : "Could not save " + name);
                    }
                }).start();
            } else {
                // API 21-28: let the user pick the destination with the
                // system document picker (keeps the app Internet-only).
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        pendingDownloadBytes = bytes;
                        pendingDownloadName = name;
                        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType(mime);
                        intent.putExtra(Intent.EXTRA_TITLE, name);
                        try {
                            startActivityForResult(intent, REQUEST_CREATE_DOCUMENT);
                        } catch (ActivityNotFoundException e) {
                            pendingDownloadBytes = null;
                            pendingDownloadName = null;
                            toast("No app found to save the file");
                        }
                    }
                });
            }
        }
    }

    private boolean saveToDownloadsMediaStore(String name, String mime, byte[] bytes) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.Downloads.DISPLAY_NAME, name);
        values.put(MediaStore.Downloads.MIME_TYPE, mime);
        values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        values.put(MediaStore.Downloads.IS_PENDING, 1);
        Uri uri = null;
        try {
            uri = getContentResolver().insert(
                    MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) {
                return false;
            }
            OutputStream out = getContentResolver().openOutputStream(uri);
            if (out == null) {
                return false;
            }
            try {
                out.write(bytes);
            } finally {
                out.close();
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(uri, values, null, null);
            return true;
        } catch (IOException | RuntimeException e) {
            if (uri != null) {
                try {
                    getContentResolver().delete(uri, null, null);
                } catch (RuntimeException ignored) {
                    // best effort cleanup
                }
            }
            return false;
        }
    }

    private boolean writeToUri(Uri target, byte[] bytes) {
        try {
            OutputStream out = getContentResolver().openOutputStream(target);
            if (out == null) {
                return false;
            }
            try {
                out.write(bytes);
            } finally {
                out.close();
            }
            return true;
        } catch (IOException | RuntimeException e) {
            return false;
        }
    }

    /** Plain http(s) downloads (none in the app today) via DownloadManager. */
    private void downloadHttpFile(String url, String contentDisposition, String mimeType) {
        try {
            String fileName = sanitizeFileName(
                    URLUtil.guessFileName(url, contentDisposition, mimeType));
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            if (mimeType != null) {
                request.setMimeType(mimeType);
            }
            request.setTitle(fileName);
            request.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (dir != null) {
                request.setDestinationUri(Uri.fromFile(new File(dir, fileName)));
            }
            DownloadManager manager =
                    (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (manager != null) {
                manager.enqueue(request);
                toast("Downloading " + fileName);
            }
        } catch (RuntimeException e) {
            toast("Download failed");
        }
    }

    private static String sanitizeFileName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return "mercureal-data-saver-download";
        }
        String clean = name.replaceAll("[\\\\/:*?\"<>|]", "_").trim();
        return clean.isEmpty() ? "mercureal-data-saver-download" : clean;
    }

    // --------------------------------------------------------------- JS hook

    /**
     * Intercepts <a download> clicks pointing at blob:/data: URLs — which
     * WebView cannot download by itself — and forwards the bytes to
     * AndroidDownload.saveBase64(). Covers both anchors in the DOM
     * (compressed-image download) and detached anchors clicked from JS
     * (CSV / JSON export), by patching HTMLAnchorElement.prototype.click.
     */
    private static final String DOWNLOAD_HOOK_JS =
            "(function(){"
            + "if(window.__mdsDownloadHook)return;window.__mdsDownloadHook=true;"
            + "function send(name,mime,base64){try{AndroidDownload.saveBase64(name,mime,base64);}catch(e){}}"
            + "function handle(a){"
            + "  if(!a||!a.href)return false;"
            + "  var href=a.href;"
            + "  var name=a.getAttribute('download')||'mercureal-data-saver-download';"
            + "  if(href.indexOf('data:')===0){"
            + "    var comma=href.indexOf(',');"
            + "    var meta=href.substring(5,comma);"
            + "    var mime=meta.split(';')[0]||'application/octet-stream';"
            + "    var data=href.substring(comma+1);"
            + "    if(meta.indexOf('base64')>=0){send(name,mime,data);}"
            + "    else{send(name,mime,btoa(unescape(encodeURIComponent(decodeURIComponent(data)))));}"
            + "    return true;"
            + "  }"
            + "  if(href.indexOf('blob:')===0){"
            + "    var xhr=new XMLHttpRequest();"
            + "    xhr.open('GET',href,true);xhr.responseType='blob';"
            + "    xhr.onload=function(){"
            + "      var blob=xhr.response;"
            + "      var reader=new FileReader();"
            + "      reader.onloadend=function(){"
            + "        var result=String(reader.result||'');"
            + "        var base64=result.substring(result.indexOf(',')+1);"
            + "        send(name,blob.type||'application/octet-stream',base64);"
            + "      };"
            + "      reader.readAsDataURL(blob);"
            + "    };"
            + "    xhr.send();"
            + "    return true;"
            + "  }"
            + "  return false;"
            + "}"
            + "var originalClick=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){"
            + "  if(this.hasAttribute('download')&&handle(this))return;"
            + "  return originalClick.apply(this,arguments);"
            + "};"
            + "document.addEventListener('click',function(event){"
            + "  var el=event.target;"
            + "  while(el&&el.tagName!=='A')el=el.parentElement;"
            + "  if(el&&el.hasAttribute('download')&&handle(el)){"
            + "    event.preventDefault();event.stopPropagation();"
            + "  }"
            + "},true);"
            + "})();";

    // ---------------------------------------------------------------- lifecycle

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidDownload");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }

    private void toastOnUi(final String message) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                toast(message);
            }
        });
    }
}
