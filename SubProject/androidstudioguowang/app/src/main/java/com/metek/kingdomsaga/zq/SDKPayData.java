package com.metek.kingdomsaga.zq;

public class SDKPayData {

    private String callbackFunctionName;
    private String orderID;//订单号
    private Float price;//商品价格
    private String productID;//商品id
    private String productDescribe;//商品描述

    public SDKPayData(String callbackFunctionName,String orderID,Float price,String productID,String productDescribe){
        this.callbackFunctionName = callbackFunctionName;
        this.orderID = orderID;
        this.price = price;
        this.productID = productID;
        this.productDescribe = productDescribe;
    }

    public String getOrderID() {
        return orderID;
    }

    public Float getPrice() {
        return price;
    }

    public String getProductID() {
        return productID;
    }

    public String getProductDescribe() {
        return productDescribe;
    }

    public String getCallbackFunctionName() {
        return callbackFunctionName;
    }

    public void setOrderID(String orderID) {
        this.orderID = orderID;
    }

    public void setPrice(Float price) {
        this.price = price;
    }

    public void setProductID(String productID) {
        this.productID = productID;
    }

    public void setProductDescribe(String productDescribe) {
        this.productDescribe = productDescribe;
    }

    public void setCallbackFunctionName(String callbackFunctionName) {
        this.callbackFunctionName = callbackFunctionName;
    }
}
