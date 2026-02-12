package com.metek.bmonster;

import android.app.Activity;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.metek.bmonster.sdk.SDKDelegate;
import com.metek.hongshen.R;



public class WebViewHelper {
    private static WebView _webView = null;

    public static  WebViewHelper webViewHelper;

    private WebViewHelper() {

    }

    public static WebViewHelper getInstance() {
        if (webViewHelper == null) {
            synchronized (WebViewHelper.class) {
                if (webViewHelper == null) {
                    webViewHelper = new WebViewHelper();
                }
            }
        }
        return webViewHelper;
    }


    public void Init(final Activity activity, String URL)
    {
        _webView = (WebView) activity.findViewById(R.id.webview);

        _webView.addJavascriptInterface(SDKDelegate.getInstance(), "NativeSDKDelegate");
//        _webView.addJavascriptInterface(new AndroidNativeInterface(), "NativeSDKDelegate");
        _webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {//不跳转到新浏览器
                view.loadUrl(url);
                return true;
            }

        });
        _webView.setWebChromeClient(new WebChromeClient(){
            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                super.onConsoleMessage(consoleMessage);
                String msg = consoleMessage.message();
                System.out.println("web console：" + msg );
                return true;
            }
        });

        // WebSettings
        _webView.getSettings().setJavaScriptEnabled(true);  // 设置WebView支持JS
//        _webView.getSettings().setAppCacheEnabled(true);    // 是否启用缓存模式。
        _webView.getSettings().setDomStorageEnabled(true);  // 是否开启DOM缓存。
//        _webView.getSettings().setAppCacheMaxSize(1024 * 1024 * 80);    // 设置 AppCache 最大缓存值(现在官方已经不提倡使用，已废弃)
        String appCachePath = activity.getApplicationContext().getCacheDir().getAbsolutePath();
//        _webView.getSettings().setAppCachePath(appCachePath);   // Android 私有缓存存储，如果你不调用setAppCachePath方法，WebView将不会产生这个目录。
        _webView.getSettings().setAllowFileAccess(true);    // 是否允许加载本地 html 文件
        _webView.getSettings().setAllowFileAccessFromFileURLs(true);
        //加载游戏
        _webView.loadUrl(URL);

        //

    }

    public void CallJS(String FuntionName, String param)
    {
        _webView.evaluateJavascript(("javascript:" + FuntionName + "('" + param + "')"),null);
        Log.d("CallJS","FuntionName:" + FuntionName + "param:" +param);
    }

    class AndroidNativeInterface {
        // 接收来自 H5 页面的消息，并在原生应用中处理
        @JavascriptInterface
        public void UploadData(String message) {
            // 处理来自 H5 页面的消息
            // 这里可以执行一些原生操作，或者将数据传递给其他组件
            // 为了简单起见，我们只是打印接收到的消息
            System.out.println("Received message from H5: " + message);

        }
    }
}
