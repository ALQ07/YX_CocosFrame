package com.metek.kingdomsaga.zq;

/**
 * 初始化接收
 */
public class InitSDK_In_Message {

    private String callbackFunctionName;

    public InitSDK_In_Message(String callbackFunctionName) {
        this.callbackFunctionName = callbackFunctionName;
    }

    public String getCallbackFunctionName() {
        return callbackFunctionName;
    }

    public void setCallbackFunctionName(String callbackFunctionName) {
        this.callbackFunctionName = callbackFunctionName;
    }
}
