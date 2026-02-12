package com.metek.kingdomsaga.zq;


import static com.metek.gamesdk.callback.ResultCode.INIT_FAIL;
import static com.metek.gamesdk.callback.ResultCode.INIT_SUCCESS;
import static com.metek.gamesdk.callback.ResultCode.LOGIN_CANCEL;
import static com.metek.gamesdk.callback.ResultCode.LOGIN_FAIL;
import static com.metek.gamesdk.callback.ResultCode.LOGIN_SUCCESS;
import static com.metek.gamesdk.callback.ResultCode.LOGOUT_FAIL;
import static com.metek.gamesdk.callback.ResultCode.LOGOUT_SUCCESS;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.AsyncTask;
import android.util.Log;
import android.widget.Toast;

import androidx.fragment.app.FragmentActivity;


import com.bytedance.ads.convert.event.ConvertReportHelper;
import com.google.gson.Gson;
import com.metek.gamesdk.ZQGameSDK;
import com.metek.gamesdk.callback.IResponse;
import com.metek.gamesdk.callback.ResultCode;
import com.metek.kingdomsaga.WebViewHelper;
import com.metek.kingdomsaga.sdk.SDKInterface;
import com.metek.kingdomsaga.utlis.NotchUtils;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.MalformedURLException;
import java.net.URL;
import java.net.URLConnection;
import java.util.Hashtable;

public class ZQSDKDelegate implements SDKInterface {

    private FragmentActivity mainActivity = null;

    private String TAG = "ZQSDKDelegate";
    @Override
    public void Init(FragmentActivity activity, String channel) {

        this.mainActivity = activity;

    }

    @Override
    public void Login(String data) {

    }

    @Override
    public void ShowBannerAD() {

    }

    @Override
    public void HideBannerAD() {

    }

    @Override
    public void PlayAD(String data) {

    }

    @Override
    public void showUser() {

    }

    @Override
    public String GetCacheData(String key) {
        return null;
    }

    @Override
    public void SetCacheData(String key, String data) {

    }

    @Override
    public void DeleteCacheData(String key) {

    }


    /**
     * 初始化sdk
     * @param data
     */
    @Override
    public void InitSDK(String data) {
        Log.d("ZQSDK","InitSDK");

        ZQGameSDK.getInstance().init(this.mainActivity, (resultCode, resultDesc, extraData) -> {
            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                e.printStackTrace();
                Log.e("4509",e.toString());
            }
            Gson gson = new Gson();
            InitSDK_In_Message msgDataInitSDK = gson.fromJson(data, InitSDK_In_Message.class);
            String funcName = "";
            if (msgDataInitSDK != null && msgDataInitSDK.getCallbackFunctionName() != null){
                funcName = msgDataInitSDK.getCallbackFunctionName();
            }
            switch (resultCode) {
                case INIT_SUCCESS:
                    Toast.makeText(mainActivity, "初始化成功", Toast.LENGTH_SHORT).show();

                    InitSDK_Out_Message message = new InitSDK_Out_Message(0, "初始化成功");
                    String toJson = gson.toJson(message);

                    WebViewHelper.getInstance().CallJS(funcName,toJson);
                    ZQGameSDK.getInstance().setLoginResponser(loginIResponse);
                    break;
                case INIT_FAIL:
                    Toast.makeText(mainActivity, "初始化失败", Toast.LENGTH_SHORT).show();

                    InitSDK_Out_Message messageError = new InitSDK_Out_Message(-1, "失败");
                    String toJsonError = gson.toJson(messageError);
                    WebViewHelper.getInstance().CallJS(funcName,toJsonError);
                    break;
            }
        });


    }

    private String dataLogin = "";
    @Override
    public void SDKLogin(String data) {
        Log.d("ZQSDK","Login");
        dataLogin = data;
        ZQGameSDK.getInstance().newZQLogin();
    }

    @Override
    public void SDKLoginOut() {
        ZQGameSDK.getInstance().logout();
//        mainActivity.finishAffinity();
//        mainActivity.finish();
        System.exit(0);
    }

    private String dataPay = "";
    @Override
    public void SDKPay(String data) {
        Gson gson = new Gson();
        SDKPayData sdkPayData = gson.fromJson(data, SDKPayData.class);
        //调用支付接口
        final String orderID = sdkPayData.getOrderID();
        final float price = (sdkPayData.getPrice()/100);
        final String productID = sdkPayData.getProductID();
        String productDescribe = sdkPayData.getProductDescribe();
        final String name = sdkPayData.getCallbackFunctionName();
        if (productDescribe.isEmpty()){
            productDescribe = "内购商品";
        }
        final String finalProductDescribe = productDescribe;
        ZQGameSDK.getInstance().pay(orderID, price, productDescribe, null, new IResponse<Void>() {
            @Override
            public void onResponse(int resultCode, String resultDesc, Void extraData) {
                Log.i(TAG, "@@@@resultCode: " + String.valueOf(resultCode));
                switch (resultCode) {
                    case ResultCode.PAY_SUCCESS:

                        String json1 = gson.toJson(new Play_Out_Message(0, "支付成功"));
                        WebViewHelper.getInstance().CallJS(name,json1);
                        ConvertReportHelper.onEventPurchase(finalProductDescribe, finalProductDescribe, productID,1,"zq","¥", true, 1);
                        break;
                    case ResultCode.PAY_FAIL:
                        String json2 = gson.toJson(new Play_Out_Message(-1, "支付失败"));
                        WebViewHelper.getInstance().CallJS(name,json2);
                        break;
                    case ResultCode.PAY_CANCEL:
                        String json3 = gson.toJson(new Play_Out_Message(-2, "取消支付"));
                        WebViewHelper.getInstance().CallJS(name,json3);
                        break;
                    case ResultCode.PAY_FAIL_LIMITED:
                        String json4 = gson.toJson(new Play_Out_Message(-3, "限制支付"));
                        WebViewHelper.getInstance().CallJS(name,json4);
                        //调佣sdk限制显示
                        ZQGameSDK.getInstance().showSubmitIdCardView();
                        break;
                }
            }
        });
    }




    @Override
    public void UploadData(String data) {

    }

    @Override
    public void Clipboard(String data) {
        ClipboardManager clipboard = (ClipboardManager) mainActivity.getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("UID", data);
        clipboard.setPrimaryClip(clip);
    }

    @Override
    public int GetNotchHeight() {
        int result = 0;
        int resourceId = mainActivity.getResources().getIdentifier("status_bar_height", "dimen", "android");
        if (resourceId > 0) {
            result = mainActivity.getResources().getDimensionPixelSize(resourceId);
        }
        Log.d("12SafeArea", "状态栏高度: " + result + "px");
        return result;
    }

    private IResponse<Void> loginIResponse = new IResponse<Void>() {

        @Override
        public void onResponse(int resultCode, String resultDesc, Void extraData) {
            Gson gson = new Gson();

            String funcName = "";
            InitSDK_In_Message msg = gson.fromJson(dataLogin, InitSDK_In_Message.class);
            if (msg != null && msg.getCallbackFunctionName() != null){
                funcName = msg.getCallbackFunctionName();
            }
            switch (resultCode) {
                case LOGIN_SUCCESS:
                    Toast.makeText(mainActivity, "登录成功", Toast.LENGTH_SHORT).show();
                    String uid = ZQGameSDK.getInstance().getLoginUid();
                    String token = ZQGameSDK.getInstance().getLoginAccessToken();

                    SDKLoginInfo loginInfo = new SDKLoginInfo(uid, token);
                    Login_Out_Message message = new Login_Out_Message(0, "知趣SDK登录成功", loginInfo);
                    String json = gson.toJson(message);
                    String urlstr = "uid=" + uid + "&token=" + token;
                    Log.d("urlstr",urlstr);

                    mainActivity.sendBroadcast(new Intent("com.metek.LogswitchReceiver").putExtra("Debug", true));
                    ZQGameSDK.getInstance().setLogoutResponser(logoutIResponse);

                    WebViewHelper.getInstance().CallJS(funcName,json);
                    break;
                case LOGIN_CANCEL:
//                    Toast.makeText(MainActivity.this, "取消登录", Toast.LENGTH_SHORT).show();
                    break;
                case LOGIN_FAIL:
                    Login_Out_Message loginFail = new Login_Out_Message(-1, "知趣SDK登录失败", null);
                    String js = gson.toJson(loginFail);
                    Toast.makeText(mainActivity, "登录失败", Toast.LENGTH_SHORT).show();

                    WebViewHelper.getInstance().CallJS(funcName,js);
                    break;
            }
        }
    };


    private class CheckAsyncTask extends AsyncTask<String, Integer, Integer> {

        @Override
        protected Integer doInBackground(String... params) {
            try {
                URL url = new URL(params[0]);
                URLConnection connection = url.openConnection();
                connection.setConnectTimeout(3000);
                InputStream is = connection.getInputStream();
                BufferedReader reader = new BufferedReader(new InputStreamReader(is, "utf-8"), 8);

                StringBuilder sb = new StringBuilder();
                String line = null;
                while ((line = reader.readLine()) != null) {
                    sb.append(line + "\n");
                }
                if (is != null)
                    is.close();
                String result = sb.toString();

                JSONObject jo = new JSONObject(result);
                int ret = jo.optInt("isok");
                return ret;
            } catch (MalformedURLException e1) {
                e1.printStackTrace();
            } catch (IOException e) {
                e.printStackTrace();
            } catch (JSONException e) {
                e.printStackTrace();
            }
            return -1;
        }

        @Override
        protected void onPostExecute(Integer result) {
            super.onPostExecute(result);
            if (result == 0) {
                Toast.makeText(mainActivity, "游戏服务器登录成功", Toast.LENGTH_SHORT).show();
            } else if (result == 101) {
                Toast.makeText(mainActivity, "uid不存在", Toast.LENGTH_SHORT).show();
            } else if (result == 100) {
                Toast.makeText(mainActivity, "appId失效", Toast.LENGTH_SHORT).show();
            } else if (result == 111) {
                Toast.makeText(mainActivity, "token错误", Toast.LENGTH_SHORT).show();
            } else {
                Toast.makeText(mainActivity, "游戏服务器登录失败", Toast.LENGTH_SHORT).show();
            }
        }
    }

    private IResponse logoutIResponse = new IResponse<Void>() {

        @Override
        public void onResponse(int resultCode, String resultDesc, Void extraData) {
            switch (resultCode) {
                case LOGOUT_SUCCESS:
                    ZQGameSDK.getInstance().login();
                    break;
                case LOGOUT_FAIL:
                    break;
            }
        }
    };

}
