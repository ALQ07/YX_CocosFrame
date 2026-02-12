import { sys } from "cc";
import { excel } from "../../DataMgr/ExcelData/excel";
import GM from "../../GM";
import { pb } from "../../Protobuf/pb";
import { PayCallback, PayParam } from "../SDKDefine";
import { guestPay } from "../guest/guestPay";


const micro = window["NativeSDKDelegate"];
export class microPay extends guestPay {

  Pay(paydata: PayParam, cb: PayCallback): void {
    this.cb = cb;
    GM.Network.SendMsg(1501, {
      priceId: paydata.priceId,
      buyNum: paydata.num,
      sdkType: 103, //SDKTYPE_WX_MINIGAME = 103;  // 微信小游戏支付渠道
      chanelId: 1,
      mockBill: false
    } as pb.ICSGenOrderId, async (proto: number, data: pb.ISCGenOrderId) => {
      if (data.errCode == 0) {
        this.NativePay(paydata, data.orderId);
      }
      else {
        console.log("订单错误: " + data.errCode);
      }
    }, null);

  }


  NativePay(paydata: PayParam, orderID: string) {

    if (!excel.price_price[paydata.priceId]) {
      console.error("priceId not exist");
      return;
    }
    const price = excel.price_price[paydata.priceId].Price;
    const point = excel.price_price[paydata.priceId].ChargePoint;
    const desc = excel.price_price[paydata.priceId].Name;

    const funcName = "MetekLoginCallback" + sys.now();
    window[funcName] = (arg) => {
      console.log(arg);
    }
    micro.SDKPay(JSON.stringify({
      orderID: orderID,
      price: "" + price,//分为单位
      productID: "" + point,
      productDescribe: "" + desc,
      callbackFunctionName: funcName
    }));
  }
}