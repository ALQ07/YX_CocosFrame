import { IDataChange } from "../../DataMgr/PlayerMgr/PlayerMgr";
import GM from "../../GM";
import { pb } from "../../Protobuf/pb";
import { IPay, PayCallback, PayParam, PayResult } from "../SDKDefine";

export class guestPay implements IPay {

    cb: PayCallback;   //从付费到核销成功的回调

    constructor() {
        GM.EventMgr.Listen([1510], (proto: number, data: pb.ISCResult) => {
            if (data.code == 0) {
                this.SettlementOrder(0, null);
            } else {
                console.log("付费推送错误: " + data.code);
            }
        }, null);
    }

    Pay(data: PayParam, cb: PayCallback): void {
        this.cb = cb;
        GM.Network.SendMsg(1501, {
            priceId: data.priceId,
            buyNum: data.num,
            sdkType: 1,
            chanelId: 1,
            mockBill: true
        } as pb.ICSGenOrderId, (proto: number, data: pb.ISCGenOrderId) => {
            if (data.errCode == 0) {
                //todo 默认付费成功
            }
            else {
                console.log("订单错误: " + data.errCode);
            }
        }, null);
    }


    /**
     * 结算订单类
     *
     * @param type 订单类型，可选值为 0、1 或 2, 0: 实时推送，1: 杀进程登录，2: 重连回主界面
     */
    SettlementOrder(type: 0 | 1 | 2, pc: PayCallback) {
        console.log("结算订单: " + type);
        console.log("定单列表:", JSON.stringify(GM.player.billListMain));
        if (!GM.player.billListMain || !GM.player.billListMain.billList) {
            console.log("订单列表为空");
            return;
        }
        GM.player.billListMain.billList.forEach((item) => {
            console.log("订单列表: " + item.id + " state:" + item.state);
            if (item.state != 1) {
                GM.Network.SendMsg(1511, {
                    orderId: item.id,
                    origin: type,
                    num: GM.player.billListMain.billList.length
                } as pb.ICSOrderSettlement, (proto: number, data: pb.ISCResult, dclist: Readonly<IDataChange[]>) => {
                    if (data.code == 0) {
                        console.log("核销成功: " + data.code);
                        if (type == 0) {
                            if (this.cb) {
                                this.cb({ priceId: item.priceId, dclist });
                            }
                            if (pc) {
                                pc({ priceId: item.priceId, dclist });
                            }
                        }
                    }
                    else {
                        console.log("核销错误: " + data.code);
                    }

                }, null);
            }
        });
    }

}