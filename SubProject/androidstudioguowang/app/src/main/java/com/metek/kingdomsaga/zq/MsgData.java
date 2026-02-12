package com.metek.kingdomsaga.zq;

public class MsgData {
    // 事件类型 0注册 1支付
    private String type;
    // 渠道(注册方式)
    private String channel;
    // 商品属性
    private GoodsData goodsData;

    public MsgData() {
        this.type = "";
        this.channel = "";
        this.goodsData = new GoodsData();
    }

    public MsgData(String type, String channel, GoodsData goodsData) {
        this.type = type;
        this.channel = channel;
        this.goodsData = goodsData;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getChannel() {
        return channel;
    }

    public void setChannel(String channel) {
        this.channel = channel;
    }

    public GoodsData getGoodsData() {
        return goodsData;
    }

    public void setGoodsData(GoodsData goodsData) {
        this.goodsData = goodsData;
    }

    public static class GoodsData {
        // 商品类型
        private String goodsType;
        // 商品名称
        private String goodsName;
        // 商品ID
        private String goodsID;
        // 商品数量
        private Number goodsNum;
        // 支付渠道
        private String payChannel;
        // 币种 人民币默认为 ¥
        private String currency;
        // 是否成功
        private boolean whether;
        // 金额
        private Number price;

        public GoodsData() {
            this.goodsType = "";
            this.goodsName = "";
            this.goodsID = "";
            this.goodsNum = 0;
            this.payChannel = "";
            this.currency = "¥";
            this.whether = false;
            this.price = 0;
        }

        public GoodsData(String goodsType, String goodsName, String goodsID, Number goodsNum, String payChannel,
                         String currency, boolean whether, Number price) {
            this.goodsType = goodsType;
            this.goodsName = goodsName;
            this.goodsID = goodsID;
            this.goodsNum = goodsNum;
            this.payChannel = payChannel;
            this.currency = currency;
            this.whether = whether;
            this.price = price;
        }

        public String getGoodsType() {
            return goodsType;
        }

        public void setGoodsType(String goodsType) {
            this.goodsType = goodsType;
        }

        public String getGoodsName() {
            return goodsName;
        }

        public void setGoodsName(String goodsName) {
            this.goodsName = goodsName;
        }

        public String getGoodsID() {
            return goodsID;
        }

        public void setGoodsID(String goodsID) {
            this.goodsID = goodsID;
        }

        public Number getGoodsNum() {
            return goodsNum;
        }

        public void setGoodsNum(Number goodsNum) {
            this.goodsNum = goodsNum;
        }

        public String getPayChannel() {
            return payChannel;
        }

        public void setPayChannel(String payChannel) {
            this.payChannel = payChannel;
        }

        public String getCurrency() {
            return currency;
        }

        public void setCurrency(String currency) {
            this.currency = currency;
        }

        public boolean isWhether() {
            return whether;
        }

        public void setWhether(boolean whether) {
            this.whether = whether;
        }

        public Number getPrice() {
            return price;
        }

        public void setPrice(Number price) {
            this.price = price;
        }
    }
}
