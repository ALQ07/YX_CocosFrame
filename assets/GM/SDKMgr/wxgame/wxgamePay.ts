import GM from "../../GM";
import { PayCallback, PayParam } from "../SDKDefine";
import { guestPay } from "../guest/guestPay";
import { pb } from "../../Protobuf/pb";
import { excel } from "../../DataMgr/ExcelData/excel";


const wx = window["wx"]
export class wxgamePay extends guestPay {
    Pay(paydata: PayParam, cb: PayCallback): void {
        const priceInfo = excel.price_price[paydata.priceId];
        if (!priceInfo) {
            console.error("priceId not exist");
            return;
        }
        if (!priceInfo.ChargePoint || priceInfo.Price <= 0) {
            console.error("price is not exist");
            return;
        }
        if (!priceInfo.ChargePoint || priceInfo.ChargePoint.length <= 0) {
            console.error("point is not exist");
            return;
        }
        if (GM.player.privilegesSystem.closePay) {
            wx.showModal({
                title: "提示",
                content: "不支持支付功能！",
                showCancel: false,
                confirmText: "确定",
            });
        } else {
            this.cb = cb;
            GM.Network.SendMsg(1501, {
                priceId: paydata.priceId,
                buyNum: paydata.num,
                sdkType: 103, //SDKTYPE_WX_MINIGAME = 103;  // 微信小游戏支付渠道
                chanelId: 1,
                mockBill: true
            } as pb.ICSGenOrderId, async (proto: number, data: pb.ISCGenOrderId) => {
                if (data.errCode == 0) {
                    if (this.GetPlatFormString() == "ios") {
                        await this.PayForIOS(paydata, data.orderId, paydata.num);
                    } else {
                        await this.PayForAndroid(paydata, data.orderId);
                    }
                } else {
                    console.log("订单错误: " + data.errCode);
                }
            }, null);
        }
    }

    GetPlatFormString(): "windows" | "android" | "ios" | undefined {
        const obj = wx.getDeviceInfo();
        let system = obj.system;
        if (!system) {
            console.log("[wxgamePay error]:system is null");
            return undefined;
        }
        system = system.toLowerCase();
        if (/android/.test(system)) {
            return "android";
        }
        else if (/ios/.test(system)) {
            return "ios";
        }
        else if (/windows/.test(system)) {
            return "windows";
        }
        else {
            console.log("[wxgamePay error]:system is not support");
            return undefined
        }
    }

    async PayForAndroid(paydata: PayParam, orderNo: string) {
        const priceInfo = excel.price_price[paydata.priceId];
        const serverSignData = await this.GenSignature(JSON.stringify({
            mode: "goods",
            offerId: "1450259195",
            buyQuantity: paydata.num,
            env: 0, //0: 正式环境，1：沙箱环境
            currencyType: "CNY",
            platform: "android",
            zoneId: "1",
            productId: priceInfo.ChargePoint,
            goodsPrice: priceInfo.Price,
            outTradeNo: orderNo,
            attach: "",//附加数据
        }));

        wx.requestMidasPaymentGameItem({
            signData: serverSignData.signData,
            paySig: serverSignData.paySig,
            signature: serverSignData.signature,
            success: (res, errCode) => {
                console.log('pay', res, errCode);

            },
            fail: ({ errMsg, errCode }) => {
                console.error(errMsg, errCode)
            },
            complete: () => { },
        });
    }

    async PayForIOS(paydata: PayParam, orderNo: string, num: number) {
        if (GM.player.privilegesSystem.closeIosPay) {
            wx.showModal({
                title: "提示",
                content: "不支持iOS支付功能！",
                showCancel: false,
                confirmText: "确定",
            });
            return;
        } else {
            wx.showModal({
                title: "提示",
                content: "即将进入客服会话。在客服会话中点击右下角图片即可开始充值",
                showCancel: true,
                cancelText: "取消",
                confirmText: "去充值",
                confirmColor: "#546495",
                success: (res) => {
                    if (res.confirm) {
                        this.OpenWXKF(paydata, orderNo);
                    }
                },
                fail: () => {
                    console.warn("pay modal pop fail！");
                },
            });
        }
    }

    /**
    * 打开微信客服会话
    *
    * @returns 无返回值
    */
    OpenWXKF(paydata: PayParam, orderNo: string) {
        let option: any = {};
        option.success = () => {
            console.log("success")
        };
        option.fail = (a, b, c) => {
            console.log("fail" + a.errMsg);
        };
        const priceInfo = excel.price_price[paydata.priceId];
        const money = (priceInfo.Price / 100).toFixed(2);
        option.showMessageCard = true;
        option.sendMessageTitle = "我要充值" + money + "元";
        option.sendMessagePath = '';
        option.sendMessageImg = 'https://mmocgame.qpic.cn/wechatgame/ricwpGNOPrQ64T3E9O34x66QWjXs9HI4FehUquGBIZwfGbz2LiaQpZZSqFd8JCibQRh/0';
        option.sessionFrom = JSON.stringify({
            name: priceInfo.Name,
            price: priceInfo.Price,
            orderNo: orderNo,
            num: paydata.num,
        });
        let wx = window["wx"];
        wx.openCustomerServiceConversation(option);
    }

    GenSignature(signData: string): Promise<any> {
        return new Promise((resolve, reject) => {

            GM.SDKMgr.User.Login((err) => {
                if (err) {
                    console.error("GenSignature：wx login error：" + err);
                }
                else {
                    GM.Network.SendMsg(1502, {
                        signData,
                        code: GM.SDKMgr.User.GetToken(),
                    }, (proto, data) => {
                        if (data.errCode == 0) {
                            resolve(data);
                        }
                        else {
                            console.error("GenSignature：1502 error：" + data.errCode);
                        }
                    }, null);
                }
            })

        });
    }
}