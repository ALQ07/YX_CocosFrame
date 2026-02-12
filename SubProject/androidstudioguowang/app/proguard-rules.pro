# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

-keep class android.support.v4.** { *; }
-keep class com.alipay.android.app.** { *; }
-keep class com.alipay.sdk.app.** { *; }
-keep class com.tencent.mm.opensdk.** { *; }
-keep class com.tencent.wxop.** { *; }
-keep class com.tencent.mm.sdk.** { *; }
-keep class com.metek.bill.** { *; }
-keep class com.metek.gamesdk.** { *; }
-keep class com.metek.kingdomsaga.FullscreenActivity { *; }
-keep class com.metek.kingdomsaga.FullscreenActivity$* { *; }
-keep class com.metek.kingdomsaga.wxapi.WXPayEntryActivity { *; }
-keep class com.metek.kingdomsaga.wxapi.WXPayEntryActivity* { *; }
-keep class com.metek.kingdomsaga.wxapi.AppRegister { *; }
-keep class com.metek.kingdomsaga.wxapi.AppRegister* { *; }
-keep class com.metek.kingdomsaga.R$* { *; }
-keep class com.metek.kingdomsaga.R  { *; }
#秒验混淆

-ignorewarnings

#关闭某个运营商功能时编译通不过可以加上下面的代码
#-dontpreverify

# for SecVerify
-keep class com.mob.**{*;}
# for CTCC
-keep class cn.com.chinatelecom.account.api.**{*;}
# for CUCC
-dontwarn com.unicom.online.account.shield.**
-keep class com.unicom.online.account.shield.** {*;}
-keep class com.sdk.**{*;}
# for CMCC
-dontwarn com.cmic.gen.sdk.**
-keep class com.cmic.gen.sdk.**{*;}
-keep class com.cmic.sso.sdk.**{*;}
# for CUCCXW
-keep class com.unicom.xiaowo.account.shield.**{*;}
-keep class cn.smssdk.**{*;}
-dontwarn com.mob.**

#秒验混淆结束