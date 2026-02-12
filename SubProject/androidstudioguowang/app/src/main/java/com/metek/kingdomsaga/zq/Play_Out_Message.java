package com.metek.kingdomsaga.zq;


/**
 * 初始化发送
 */
public class Play_Out_Message {
    //0成功 -1失败 -2取消 -3受限
    private int code;
    private String message = "";

    private SDKLoginInfo SdkLoginInfo;


    public Play_Out_Message(int code, String message){
        this.code = code;
        this.message =  message;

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


}