package com.metek.bmonstera;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.PopupWindow;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.bytedance.ads.convert.event.ConvertReportHelper;
import com.bytedance.ads.convert.config.BDConvertConfig;
import com.bytedance.applog.AppLog;
import com.bytedance.applog.InitConfig;
import com.bytedance.applog.game.GameReportHelper;
import com.bytedance.applog.util.UriConstants;
import com.metek.bmonstera.sdk.SDKDelegate;
import com.metek.bmonstera.utlis.SharedPreferencesHelper;
import com.metek.bmonstera.utlis.Utils;

import java.util.Date;

import com.bytedance.ads.convert.BDConvert;



public class FullscreenActivity extends AppCompatActivity {
    private CoordinatorLayout rootView;
    private int safeAreaTop = 0;
    private SharedPreferencesHelper sharedPreferencesHelper;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setBar();
        setContentView(R.layout.activity_fullscreen);
        rootView = findViewById(R.id.ll_rootview);
        sharedPreferencesHelper = new SharedPreferencesHelper(this);
        if (!sharedPreferencesHelper.getFirstInfo()){
            showPopPrivacy(() -> {
                InitJuLiang();
              //  JuliangCheck();
                OpenWebView();
            });
        }else {
            InitJuLiang();
           // JuliangCheck();
            OpenWebView();
        }

// 设置 WindowInsets 监听器
        ViewCompat.setOnApplyWindowInsetsListener(rootView, (view, insets) -> {
            safeAreaTop = insets.getInsets(WindowInsetsCompat.Type.systemBars()).top;
            Log.d("SafeArea", "状态栏高度: " + safeAreaTop + "px");
            return insets;
        });

        // 确保初始应用
        rootView.post(() -> {
            WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(rootView);
            if (insets != null) {
                safeAreaTop = insets.getInsets(WindowInsetsCompat.Type.systemBars()).top;

            }
        });
        Log.d("1SafeArea", "状态栏高度: " + getStatusBarHeight() + "px");

    }



    // 备用方法：获取状态栏高度
    public int getStatusBarHeight() {
        int result = 0;
        int resourceId = getResources().getIdentifier("status_bar_height", "dimen", "android");
        if (resourceId > 0) {
            result = getResources().getDimensionPixelSize(resourceId);
        }
        return result;
    }
    void setBar(){
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
        );

    }

    void OpenWebView(){
        SDKDelegate.getInstance().Init(this,"");


          WebViewHelper.getInstance().Init(this, "https://rouge-cn-obt-cdn-tx.3gpk.net/apk_web/index.html?channel=zhiqu");
//        WebViewHelper.getInstance().Init(this, "https://rouge-cn-obt-cdn-tx.3gpk.net/P250514/index.html?channel=zhiqu");//测试
      //  WebViewHelper.getInstance().Init(this, "http://172.16.16.125:7456/?channel=zhiqu");//内网


//        WebViewHelper.getInstance().Init(this, "http://172.16.16.145:7456");//测试
//        WebViewHelper.getInstance().Init(this, "https://xyzw-cn-obt-cdn-tx.3gpk.net/p20240928_10_1/index.html");//测试


        if (!isNetworkAvailable(this)) {
            Toast.makeText(this,"当前无网络连接",Toast.LENGTH_SHORT).show();
        }
    }


    void JuliangCheck(){

//        //当后台检测通过时，屏蔽这个上报信息
//
//        GameReportHelper.onEventRegister("wechat",true);
////        //内置事件 “支付”，属性：商品类型，商品名称，商品ID，商品数量，支付渠道，币种，是否成功（必传），金额（必传）
////        // 付费金额单位为元
//        GameReportHelper.onEventPurchase("gift","flower", "008",1, "wechat","¥", true, 1);
//        ConvertReportHelper.onEventRegister("wechat",true);
////内置事件 “支付”，属性：商品类型，商品名称，商品ID，商品数量，支付渠道，币种，是否成功（必传），金额（必传）
//// 付费金额单位为元
//        ConvertReportHelper.onEventPurchase("gift","flower", "008",1, "wechat","¥", true, 1);
    }

    @Override
    protected void onResume() {
        super.onResume();


    }

    //上次点击返回按钮时间
    private long _liastClickBackTime = 0;
    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event)
    {
        switch (keyCode)
        {
            case KeyEvent.KEYCODE_BACK:
                long now = new Date().getTime();
                if(now - this._liastClickBackTime < 1500)
                {
                    return super.onKeyDown(keyCode, event);
                }
                this._liastClickBackTime = now;
                Toast.makeText(this.getApplicationContext(), "再次点击即可退出", Toast.LENGTH_SHORT).show();
                return  true;
                //break;
        }
        return super.onKeyDown(keyCode, event);
    }

    public boolean isNetworkAvailable(Context context) {
        ConnectivityManager connectivityManager
                = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
        return activeNetworkInfo != null && activeNetworkInfo.isConnected();
    }

    private void showPopPrivacy(Runnable callback){
        PopupWindow popupWindow = new PopupWindow(FullscreenActivity.this);
        LayoutInflater inflater = LayoutInflater.from(FullscreenActivity.this);
        View view = inflater.inflate(R.layout.pop_privacy, null);
        Button btOk = view.findViewById(R.id.bt_ok);
        Button btNo = view.findViewById(R.id.bt_no);
        btOk.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                popupWindow.dismiss();
                sharedPreferencesHelper.putFirstInfo(true);
                callback.run();
            }
        });
        btNo.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                sharedPreferencesHelper.putFirstInfo(false);
                popupWindow.dismiss();
                finish();
            }
        });
        popupWindow.setContentView(view);
        popupWindow.setWidth(Utils.convertDpToPx(FullscreenActivity.this,300));
        popupWindow.setHeight(Utils.convertDpToPx(FullscreenActivity.this,450));

        popupWindow.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        popupWindow.setFocusable(false);
        popupWindow.setOutsideTouchable(false);

        if (rootView.getWindowToken() != null){//判断一下如果windowToken不为空才显示，不然延迟1s再试试
            popupWindow.showAtLocation(rootView,Gravity.CENTER,0,0);
        }else{
            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                @Override
                public void run() {
                    if (rootView.getWindowToken()  != null){//延迟1s后再判断保证windowToken不为空才显示
                        popupWindow.showAtLocation(rootView,Gravity.CENTER,0,0);
                    }
                }
            }, 1000);
        }
//        popupWindow.showAtLocation(rootView,Gravity.CENTER,0,0);
    }

    final String Android_ID = "rougezhiqu250507";

    void InitJuLiang(){


        final InitConfig config = new InitConfig("782494", "zq");
        // 设置数据上送地址
        config.setUriConfig(UriConstants.DEFAULT);
        config.setImeiEnable(false);//建议关停获取IMEI（出于合规考虑）
        config.setAutoTrackEnabled(true); // 全埋点开关，true开启，false关闭
        config.setLogEnable(true); // true:开启日志，参考4.3节设置logger，false:关闭日志
        AppLog.setEncryptAndCompress(true); // 加密开关，true开启，false关闭
        config.setEnablePlay(true); // 配置心跳事件（时长统计）
        BDConvertConfig config2 = new BDConvertConfig();

        config2.setCustomAndroidIDCallback(() -> {
            return Android_ID;
        });
        BDConvert.INSTANCE.init(this, config2,this);
        //立即初始化,如果联调时没有注册和激活事件，可以根据文档的此方法，关闭自动start，手动开始
      //  config.setAutoStart(false);
        AppLog.init(this, config);
       // AppLog.start();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.d("关闭","");
    }
}
