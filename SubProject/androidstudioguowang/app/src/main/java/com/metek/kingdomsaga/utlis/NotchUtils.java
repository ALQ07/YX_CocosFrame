package com.metek.kingdomsaga.utlis;

import android.app.Activity;
import android.graphics.Rect;
import android.os.Build;
import android.view.DisplayCutout;
import android.view.WindowInsets;

import java.lang.reflect.Method;

public class NotchUtils {

    /**
     * 获取刘海屏高度（单位：像素）
     * @param activity 当前Activity
     * @return 刘海高度（无刘海返回0）
     */
    public static int getNotchHeight(Activity activity) {
        if (activity == null || activity.getWindow() == null) return 0;

        // 1. Android P+ 官方API（推荐）
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowInsets insets = activity.getWindow().getDecorView().getRootWindowInsets();
            if (insets != null) {
                DisplayCutout cutout = insets.getDisplayCutout();
                if (cutout != null) {
                    return cutout.getSafeInsetTop();
                }
            }
        }

        // 2. 厂商私有API（兼容旧设备）
        return getVendorNotchHeight(activity);
    }

    // 厂商私有刘海高度获取
    private static int getVendorNotchHeight(Activity activity) {
        try {
            // 华为/荣耀
            if (Build.MANUFACTURER.equalsIgnoreCase("Huawei") ||
                    Build.MANUFACTURER.equalsIgnoreCase("HONOR")) {
                Class<?> clz = Class.forName("com.huawei.android.util.HwNotchSizeUtil");
                Method getNotchSize = clz.getMethod("getNotchSize");
                int[] size = (int[]) getNotchSize.invoke(clz);
                return size != null && size.length >= 2 ? size[1] : 0; // [0]=宽度, [1]=高度
            }

            // OPPO
            if (Build.MANUFACTURER.equalsIgnoreCase("OPPO")) {
                return activity.getResources().getDimensionPixelSize(
                        activity.getResources().getIdentifier("status_bar_height", "dimen", "android"));
            }

            // VIVO
            if (Build.MANUFACTURER.equalsIgnoreCase("Vivo")) {
                Class<?> clz = Class.forName("android.util.FtFeature");
                Method getFeature = clz.getMethod("getFeature", int.class);
                return (int) getFeature.invoke(clz, 0x00000020); // 刘海高度常量
            }
        } catch (Exception e) {
            // 忽略反射异常
        }

        // 其他情况（小米/三星等）返回状态栏高度
        return getStatusBarHeight(activity);
    }

    // 获取状态栏高度（兼容方法）
    private static int getStatusBarHeight(Activity activity) {
        int resourceId = activity.getResources().getIdentifier(
                "status_bar_height", "dimen", "android");
        return resourceId > 0 ?
                activity.getResources().getDimensionPixelSize(resourceId) : 0;
    }
}