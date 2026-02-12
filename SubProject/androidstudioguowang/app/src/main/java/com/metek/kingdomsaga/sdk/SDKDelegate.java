package com.metek.kingdomsaga.sdk;

import android.util.Log;
import android.webkit.JavascriptInterface;

import androidx.fragment.app.FragmentActivity;

import com.bytedance.applog.game.GameReportHelper;
import com.google.gson.Gson;
import com.metek.kingdomsaga.zq.MsgData;
import com.metek.kingdomsaga.zq.ZQSDKDelegate;


public class SDKDelegate implements SDKInterface {
    private  FragmentActivity _activity;

    private SDKInterface _delegate = null;
    private ZQSDKDelegate _zqDelegate = null;
    private static final SDKDelegate ourInstance = new SDKDelegate();

    public static SDKDelegate getInstance() {
        return ourInstance;
    }

    protected SDKDelegate() {
    }

    public void Init(FragmentActivity activity, String channel)
    {

        this._activity = activity;
        this._zqDelegate = new ZQSDKDelegate();
        if(channel.equals("chuanshanjia"))
        {
            //this._delegate = new ChuanShanJiaSDK();
        }
        if(null != this._delegate)
        {
            this._delegate.Init(this._activity, channel);
        }

        if(null != this._zqDelegate)
        {
            this._zqDelegate.Init(this._activity,channel);

        }

    }


    @Override@JavascriptInterface
    public void Login(String data) {
        if(null != this._zqDelegate) {
            this._zqDelegate.Login(data);
            Log.d("Login","登录回调");
        }
    }

    @Override@JavascriptInterface
    public void ShowBannerAD() {
        if(null != this._delegate) {
            this._delegate.ShowBannerAD();
        }
    }

    @Override@JavascriptInterface
    public void HideBannerAD() {
        if(null != this._delegate) {
            this._delegate.HideBannerAD();
        }
    }

    @Override@JavascriptInterface
    public void PlayAD(String data) {
        if(null != this._delegate) {
            this._delegate.PlayAD(data);
        }
    }

    @Override@JavascriptInterface
    public void showUser() {
        if(null != this._delegate) {
            this._delegate.showUser();
        }
    }

    @Override@JavascriptInterface
    public String GetCacheData(String key) {
        if(null != this._delegate) {
            return this._delegate.GetCacheData(key);
        }
        return null;
    }

    @Override@JavascriptInterface
    public void SetCacheData(String key, String data) {
        if(null != this._delegate) {
            this._delegate.SetCacheData(key, data);
        }
    }

    @Override@JavascriptInterface
    public void DeleteCacheData(String key) {
        if(null != this._delegate) {
            this._delegate.DeleteCacheData(key);
        }
    }

    @Override@JavascriptInterface
    public void InitSDK(String data) {
        Log.d("InitSDK","InitSDK回调" + data.toString());
        if (this._zqDelegate != null){
            this._zqDelegate.InitSDK(data);
        }
    }

    @Override@JavascriptInterface
    public void SDKLogin(String data) {
        Log.d("Login","Login回调" + data.toString());
        if(null != this._zqDelegate) {
            this._zqDelegate.SDKLogin(data);

        }
    }

    @Override@JavascriptInterface
    public void SDKLoginOut() {
        Log.d("SDKLoginOut","SDKLoginOut");
        if(null != this._zqDelegate) {
            this._zqDelegate.SDKLoginOut();

        }
    }

    @Override@JavascriptInterface
    public void SDKPay(String data) {
        Log.d("SDKPay","SDKPay回调" + data.toString());
        if(null != this._zqDelegate) {
            this._zqDelegate.SDKPay(data);

        }
    }


    @Override@JavascriptInterface
    public void UploadData(String data) {
        Log.i("UploadData",data.toString());
        Gson gson = new Gson();
        MsgData msgData= gson.fromJson(data,MsgData.class);;
        if (msgData != null){
            switch (msgData.getType()){
                case "0" :
                    Log.d("注册事件",data.toString());
//                    ConvertReportHelper.onEventRegister(msgData.getChannel(),true);
                    GameReportHelper.onEventRegister(msgData.getChannel(),true);
                    break;
                case "1" :
                    Log.d("支付事件",data.toString());

                    break;
            }
        }

    }

    @Override@JavascriptInterface
    public void Clipboard(String data) {
        Log.d("Clipboard",data);
        if(null != this._zqDelegate) {
            this._zqDelegate.Clipboard(data);

        }
    }

    @Override@JavascriptInterface
    public int GetNotchHeight() {
        int height = 0;
        if(null != this._zqDelegate) {
          height =   this._zqDelegate.GetNotchHeight();
        }
        Log.d("GetBangsHeight",height+"");
        return height;
    }
}
