package com.metek.kingdomsaga.zq;


/**
 * 初始化发送
 */
public class Login_Out_Message {
    //0成功 -1失败
    private int code;
    private String message = "";

    private SDKLoginInfo SdkLoginInfo;


    public Login_Out_Message(int code, String message,SDKLoginInfo sdkLoginInfo){
        this.code = code;
        this.message =  message;
        this.SdkLoginInfo = sdkLoginInfo;
    }

    public int getCode() {
        return code;
    }

    public void setCode(int code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public SDKLoginInfo getSdkLoginInfo() {
        return SdkLoginInfo;
    }

    public void setSdkLoginInfo(SDKLoginInfo sdkLoginInfo) {
        this.SdkLoginInfo = sdkLoginInfo;
    }
}