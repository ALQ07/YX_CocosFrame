package com.metek.kingdomsaga.wxapi;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import com.metek.bill.Log;
import com.tencent.mm.opensdk.openapi.IWXAPI;
import com.tencent.mm.opensdk.openapi.WXAPIFactory;

public class AppRegister extends BroadcastReceiver {

	@Override
	public void onReceive(Context context, Intent intent) {
		Log.d(AppRegister.class.getSimpleName(), intent.getAction());
		IWXAPI iwxapi = WXAPIFactory.createWXAPI(context, null);
		int id = context.getResources().getIdentifier("bill_plugin_net_WEIXIN_APP_ID", "string", context.getPackageName());
		iwxapi.registerApp(context.getString(id) + "");
	}
}
