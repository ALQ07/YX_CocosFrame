package com.metek.kingdomsaga.zq;

public class SDKLoginInfo {
    private String uid;
    private String token;

    public SDKLoginInfo(String uid, String token){
        this.uid = uid;
        this.token =  token;
    }

    public String getToken() {
        return token;
    }

    public String getUid() {
        return uid;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public void setUid(String uid) {
        this.uid = uid;
    }
}
