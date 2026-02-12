package com.metek.kingdomsaga.zq;


/**
 * 初始化发送
 */
public class InitSDK_Out_Message{
    //0成功 -1失败
    private int code;
    private String message = "";

    public InitSDK_Out_Message(int code,String message){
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