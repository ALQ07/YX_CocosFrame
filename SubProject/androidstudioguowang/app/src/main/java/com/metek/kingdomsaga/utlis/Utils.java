package com.metek.kingdomsaga.utlis;

import android.content.Context;

public class Utils {

    public static int convertDpToPx(Context context, int dp) {
        float density = context.getResources().getDisplayMetrics().density;
        return (int) (dp * density);
    }
}
