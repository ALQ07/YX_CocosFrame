package com.metek.kingdomsaga.sdk;


import android.webkit.JavascriptInterface;

import androidx.fragment.app.FragmentActivity;

public interface SDKInterface {
    public void Init(FragmentActivity activity, String channel);//初始化sdk
    public void Login(String data);//登录或初始化sdk（js层调用)
    public void ShowBannerAD();//显示banner广告（js层调用)
    public void HideBannerAD();//影藏banner广告（js层调用)
    public void PlayAD(String data);   //播放激励视频（js层调用）
    public void showUser(); //进入用户中心
    public String GetCacheData(String key);    //获取玩家缓存
    public void SetCacheData(String key, String data);    //设置玩家缓存
    public void DeleteCacheData(String key);   //删除玩家缓存

    void InitSDK(String data);//初始化sdk

    void SDKLogin(String data);//sdk登录

    @JavascriptInterface
    void SDKLoginOut();

    void SDKPay(String data);//sdk支付

    void UploadData(String data);

    void Clipboard(String data);

    int GetNotchHeight(); //获取刘海高度
}
