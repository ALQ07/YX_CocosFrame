package com.metek.kingdomsaga.zq;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.View;

import androidx.localbroadcastmanager.content.LocalBroadcastManager;

import com.metek.bill.DynamicNetDexFileManager;
import com.tencent.mm.opensdk.modelbase.BaseReq;
import com.tencent.mm.opensdk.modelbase.BaseResp;
import com.tencent.mm.opensdk.openapi.IWXAPI;
import com.tencent.mm.opensdk.openapi.IWXAPIEventHandler;
import com.tencent.mm.opensdk.openapi.WXAPIFactory;

import java.lang.ref.WeakReference;

public class WXPayEntryActivity extends Activity implements IWXAPIEventHandler {

	private static final String TAG = "WXPayEntryActivity";

	private IWXAPI api;

	private static WeakReference<Activity> weakReference;

	public static Activity getActivity() {
		if (weakReference == null) {
			return null;
		}
		return weakReference.get();
	}

	@Override
	public void onCreate(Bundle savedInstanceState) {
		super.onCreate(savedInstanceState);
		weakReference = new WeakReference<Activity>(this);

		try {
			View v = DynamicNetDexFileManager.getInstance(this).getDynamicViewFactory().createActivityView(this);
			setContentView(v, v.getLayoutParams());
		} catch (Exception e) {

		}
		int id = getResources().getIdentifier("bill_plugin_net_WEIXIN_APP_ID", "string", getPackageName());
		Log.d(TAG, "onResp id=" + getString(id));
		api = WXAPIFactory.createWXAPI(this, getString(id));
		api.handleIntent(getIntent(), this);
	}

	@Override
	protected void onNewIntent(Intent intent) {
		super.onNewIntent(intent);
		setIntent(intent);
		api.handleIntent(intent, this);
	}

	@Override
	public void onReq(BaseReq req) {
		Log.d(TAG, "onReq");
	}

	@Override
	public void onResp(BaseResp resp) {
		Log.d(TAG, "onResp" + resp.errCode);
		Intent intent = new Intent("com.metek.bill.paycallback.WEIXIN");
		Bundle bundle = new Bundle();
		bundle.putInt("errcode", resp.errCode);
		bundle.putInt("type", resp.getType());
		bundle.putString("errstr", resp.errStr);
		bundle.putString("transaction", resp.transaction);
		bundle.putString("openid", resp.openId);
		intent.putExtra("onResp", bundle);
		LocalBroadcastManager.getInstance(this).sendBroadcast(intent);
		finish();
	}

	@Override
	protected void onDestroy() {
		super.onDestroy();
		weakReference.clear();
	}
}