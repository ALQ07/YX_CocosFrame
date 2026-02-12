import { _decorator, Component, Node, Sprite, Button, instantiate, Label, replaceProperty } from 'cc';
const { ccclass, property } = _decorator;
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIMailShop } from './UIMailShop'
import { ShopFunc } from './Shopfunc';
import { Indextype, UITipUIArg } from './UIShopCommon';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { PB_t_GemInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
import Utils from '../../../GM/Utils/Utils';
enum ChestCountIndex {//宝箱抽奖货币索引
    key = 1,
    currency = 0
}
export interface UIChestUIArg extends UIArg {
    curQuality: number;//商品数量
    CurrencySignalCost: number;//单抽所需货币
    CurrencyMultiCost: number;//多抽所需货币
    keySignalCost: number;//单抽所需钥匙
    keyMultiCost: number;//多抽所需钥匙
    keyId: number;//钥匙道具id
    currencyId: number//货币道具id
    takeNum: number,//抽奖数
    ChestCallback?: () => void;
};
interface UIChestIntroductUIArg extends UIArg {
    ChestIndex: number;
}
//不同宝箱的索引不同
interface ChestIndex { [key: string]: number };
export class ChestShop extends ShopFunc {
    //保存各个字符串
    private signalButtonString: string = null;
    private multiButtonString: string = null;
    private accumulatedString: string = null;
    private static CommonChestIndex: ChestIndex = {
        SignalChest: 3,
        MultiChest: 4,
        MinimumGuarantee: 1,
        qualityId: 101
    };
    private static BrightChestIndex: ChestIndex = {
        SignalChest: 5,
        MultiChest: 6,
        MinimumGuarantee: 2,
        qualityId: 201
    }
    private curChestIndex: ChestIndex;
    constructor() {
        super();
        ChestShop.CommonChestIndex["ChestItem"] = excel.Recruit_Constant[4].Value1[1][0];
        ChestShop.CommonChestIndex["currencyID"] = excel.Recruit_Constant[4].Value1[0][0];
        ChestShop.BrightChestIndex["ChestItem"] = excel.Recruit_Constant[5].Value1[1][0];
        ChestShop.BrightChestIndex["currencyID"] = excel.Recruit_Constant[5].Value1[0][0];
    }
    // private curChestIndex: BrightChestIndex|CommonChestIndex;
    //设置商店商品的所有文字
    SetItemLabel(productItem: Node, excelId: number, index: number): void {
        if (excelId == 1) {//普通宝箱
            this.curChestIndex = ChestShop.CommonChestIndex;
        }
        else if (excelId == 2) {//璀璨宝箱
            this.curChestIndex = ChestShop.BrightChestIndex;
        }
        if (index == Indextype.No_Additional_Children) {
            this.SetAccumulatedCount(productItem, excelId, index);
            this.SetButtonLabel(productItem, index);
        }
        if (index == Indextype.No_Children_And_Exists) {
            this.SetAccumulatedCount(productItem, excelId, index);
            this.SetButtonLabel(productItem, index);
        }
    }
    SetAccumulatedCount(productItem: Node, excelId: number, index: number): void {
        let ChestAccumulated: number = 0
        if (excelId == 1) {//普通宝箱
            ChestAccumulated = GM.player.mallSystem.chest.normalTotal % 10;
        }
        else if (excelId == 2) {//璀璨宝箱
            ChestAccumulated = GM.player.mallSystem.chest.brightTotal % 10;
        }
        //累计抽数
        let accumulatedLabel: Label = productItem.getChildByPath("Box/limitbg/Label").getComponent(Label);
        if (!this.accumulatedString) {
            this.accumulatedString = accumulatedLabel.string;
        }
        let needAccumulate: number = excel.Recruit_Constant[this.curChestIndex["MinimumGuarantee"]].Value1[0][0] - ChestAccumulated;
        accumulatedLabel.string = this.accumulatedString.replace("%d", needAccumulate.toString());
    }
    //设置按钮文字
    SetButtonLabel(productItem: Node, index: number): void {
        let keyNumber: number = GM.player.bagMap[this.curChestIndex["ChestItem"]] ? GM.player.bagMap[this.curChestIndex["ChestItem"]].itemNum : 0;
        let needsignalKey: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.key][1];
        let needmultikey: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.key][1];
        if (keyNumber >= needsignalKey) {//判断是否有钥匙
            this.SetSignalButton(productItem, ChestCountIndex.key, index);
            if (keyNumber >= needmultikey) {
                this.SetMultiButton(productItem, ChestCountIndex.key, index);
            }
            else {
                this.SetMultiButton(productItem, ChestCountIndex.currency, index);
            }

            return;
        }
        this.SetSignalButton(productItem, ChestCountIndex.currency, index);
        this.SetMultiButton(productItem, ChestCountIndex.currency, index);
    }
    //单抽文字
    SetSignalButton(productItem: Node, currency: number, index: number): void {
        let chestConstantRow: excel.IRecruit_ConstantRow = excel.Recruit_Constant[this.curChestIndex["SignalChest"]];
        let buttongroup: Node = productItem.getChildByPath("buttongroup/Button-001");
        let signalButtonLabel: Node = buttongroup.getChildByPath("num");
        let currencyIcon: Node = buttongroup.getChildByPath("icon1");
        let keyIcon: Node = buttongroup.getChildByPath("icon2");
        if (!this.signalButtonString) {
            this.signalButtonString = signalButtonLabel.getComponent(Label).string;
        }
        signalButtonLabel.getComponent(Label).string = this.signalButtonString.replace("%d", chestConstantRow.Value1[currency][1].toString());
        if (currency == ChestCountIndex.key) {
            //设置抽奖图片
            keyIcon.active = true;
            currencyIcon.active = false;
            return;
        }
        keyIcon.active = false;
        currencyIcon.active = true;
    }
    //十连文字
    SetMultiButton(productItem: Node, currency: number, index: number): void {
        let chestConstantRow: excel.IRecruit_ConstantRow = excel.Recruit_Constant[this.curChestIndex["MultiChest"]];
        let buttongroup: Node = productItem.getChildByPath("buttongroup/Button");
        let MultiButtonLabel: Node = buttongroup.getChildByPath("num")
        let currencyIcon: Node = buttongroup.getChildByPath("icon1");
        let keyIcon: Node = buttongroup.getChildByPath("icon2");
        if (!this.multiButtonString) {
            this.multiButtonString = MultiButtonLabel.getComponent(Label).string;
        }
        MultiButtonLabel.getComponent(Label).string = this.multiButtonString.replace("%d", chestConstantRow.Value1[currency][1].toString());
        if (currency == ChestCountIndex.key) {
            //设置抽奖图片
            keyIcon.active = true;
            currencyIcon.active = false;
            return;
        }
        keyIcon.active = false;
        currencyIcon.active = true;
    }

    //设置商店商品的图片
    //abstract SetItemIcon(productItem: Node, excelId: number, index: number): void
    //设置商店商品的按钮
    SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number): void {
        // if (excelId == 1) {//普通宝箱
        //     this.curChestIndex = ChestShop.CommonChestIndex;
        // }
        // else if (excelId == 2) {//璀璨宝箱
        //     this.curChestIndex = ChestShop.BrightChestIndex;
        // }
        if (index == Indextype.No_Additional_Children) {
            this.SetPurchaseMulti(shopComponent, productItem, excelId);
            this.SetPurchaseSignal(shopComponent, productItem, excelId);
            this.SetPurchasefree(shopComponent, productItem, excelId);
            this.SetChestIntroduct(productItem);
        }
    }
    SetPurchaseMulti(shopComponent: UIMailShop, productItem: Node, excelId: number) {
        let signButton: Node = productItem.getChildByPath("buttongroup/Button-001");
        let curQuality: number = this.curChestIndex["qualityId"];
        //获取所需货币
        //获取需要的货币数
        let needSignalCurrency: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.currency][1];
        let needMultiCurrency: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.currency][1];
        let needsignalKey: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.key][1];
        let needmultikey: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.key][1];
        let needKeyId: number = this.curChestIndex["ChestItem"];
        let needCurrencyId: number = this.curChestIndex["currencyID"];
        signButton.on(Button.EventType.CLICK, () => {
            const doSignalTake = () => {
                GM.UIMgr.Open(UIEnum.UIRecruitgain, {
                    curQuality: curQuality,
                    CurrencySignalCost: needSignalCurrency,
                    CurrencyMultiCost: needMultiCurrency,
                    keySignalCost: needsignalKey,
                    keyMultiCost: needmultikey,
                    keyId: needKeyId,
                    currencyId: needCurrencyId,
                    takeNum: 1,
                    ChestCallback: () => {
                        shopComponent.ChestPurchaseCallback(productItem, excelId, Indextype.No_Children_And_Exists);
                    }
                } as UIChestUIArg);
            };
            let currency: number = GM.player.bagMap[this.curChestIndex["currencyID"]] ? GM.player.bagMap[this.curChestIndex["currencyID"]].itemNum : 0;
            let tmpkeyCount: number = GM.player.bagMap[needKeyId] ? GM.player.bagMap[needKeyId].itemNum : 0;
            // 钥匙充足直接执行
            if (tmpkeyCount >= needsignalKey) {
                doSignalTake();
                return;
            }

            // 钥匙不足时判断货币
            if (currency >= needSignalCurrency) {
                if (Utils.getLocalDataByUid('uiConfirmToggle', GM.player.playerInfo.uid.toString())) {
                    doSignalTake();
                } else {
                    Utils.showConfirm({
                        toggleTxt: "本次登录不再提示",
                        title: '消耗确认',
                        txt: `是否确认消耗${needSignalCurrency}${excel.Item_item[1001].Name}，进行一次抽奖`,
                        onConfirm: () => doSignalTake(),
                        showCancel: true,
                    });
                }
                return;
            }

            // 两种资源都不足时提示
            Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            //     }, shopComponent)
        })
    }
    SetPurchaseSignal(shopComponent: UIMailShop, productItem: Node, excelId: number) {
        let MultiButton: Node = productItem.getChildByPath("buttongroup/Button");
        let curQuality: number = this.curChestIndex["qualityId"];
        //获取需要的货币数
        let needSignalCurrency: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.currency][1];
        let needMultiCurrency: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.currency][1];
        let needsignalKey: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.key][1];
        let needmultikey: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.key][1];
        let needKeyId: number = this.curChestIndex["ChestItem"];
        let needCurrencyId: number = this.curChestIndex["currencyID"];
        MultiButton.on(Button.EventType.CLICK, () => {
            let currency: number = GM.player.bagMap[this.curChestIndex["currencyID"]] ? GM.player.bagMap[this.curChestIndex["currencyID"]].itemNum : 0;
            let tmpkeyCount: number = GM.player.bagMap[needKeyId] ? GM.player.bagMap[needKeyId].itemNum : 0;
            const doSignalTake = () => {
                GM.UIMgr.Open(UIEnum.UIRecruitgain, {
                    curQuality: curQuality,
                    CurrencySignalCost: needSignalCurrency,
                    CurrencyMultiCost: needMultiCurrency,
                    keySignalCost: needsignalKey,
                    keyMultiCost: needmultikey,
                    keyId: needKeyId,
                    currencyId: needCurrencyId,
                    takeNum: 10,
                    ChestCallback: () => {
                        shopComponent.ChestPurchaseCallback(productItem, excelId, Indextype.No_Children_And_Exists);
                    }
                } as UIChestUIArg);
            };
            // 钥匙充足直接执行
            if (tmpkeyCount >= needmultikey) {
                doSignalTake();
                return;
            }

            // 钥匙不足时判断货币
            if (currency >= needMultiCurrency) {
                if (Utils.getLocalDataByUid('uiConfirmToggle', GM.player.playerInfo.uid.toString())) {
                    doSignalTake();
                } else {
                    Utils.showConfirm({
                        toggleTxt: "本次登录不再提示",
                        title: '消耗确认',
                        txt: `是否确认消耗${needMultiCurrency}${excel.Item_item[1001].Name}，进行十次抽奖`,
                        onConfirm: () => doSignalTake(),
                        showCancel: true,
                    });
                }
                return;
            }

            // 两种资源都不足时提示
            Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
        }
            //  }, shopComponent)
        )
    }
    //视频免费抽
    SetPurchasefree(shopComponent: UIMailShop, productItem: Node, excelId: number) {
        let freeButton: Node = productItem.getChildByPath("buttongroup/Button-002");
        let curQuality: number = this.curChestIndex["qualityId"];
        //免费已经抽过了就不显示
        if (curQuality == ChestShop.CommonChestIndex.qualityId) {

            if (GM.player.mallSystem.chest.normalFree == 0) {
                freeButton.active = false;
                return;
            }
            GM.EventMgr.Listen(["player.mallSystem.chest.normalFree"], (proto, data: any) => {
                //之后再关闭
                if (data.new == 0) {
                    freeButton.active = false;
                }
            }, shopComponent)
        }
        if (curQuality == ChestShop.BrightChestIndex.qualityId) {
            if (GM.player.mallSystem.chest.brightFree == 0) {
                freeButton.active = false;
                return;
            }
            GM.EventMgr.Listen(["player.mallSystem.chest.brightFree"], (proto, data: any) => {
                //之后再关闭
                if (data.new == 0) {
                    freeButton.active = false;
                }
            }, shopComponent)
        }
        //获取需要的货币数
        let needSignalCurrency: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.currency][1];
        let needMultiCurrency: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.currency][1];
        let needsignalKey: number = excel.Recruit_Constant[this.curChestIndex["SignalChest"]].Value1[ChestCountIndex.key][1];
        let needmultikey: number = excel.Recruit_Constant[this.curChestIndex["MultiChest"]].Value1[ChestCountIndex.key][1];
        let needKeyId: number = this.curChestIndex["ChestItem"];
        let needCurrencyId: number = this.curChestIndex["currencyID"];
        freeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRecruitgain, {
                curQuality: curQuality,
                CurrencySignalCost: needSignalCurrency,
                CurrencyMultiCost: needMultiCurrency,
                keySignalCost: needsignalKey,
                keyMultiCost: needmultikey,
                keyId: needKeyId,
                currencyId: needCurrencyId,
                takeNum: 0,
                ChestCallback: (): void => {
                    shopComponent.ChestPurchaseCallback(productItem, excelId, Indextype.No_Children_And_Exists);
                }
            } as UIChestUIArg)
        }
        )
    }
    SetChestIntroduct(productItem: Node) {
        let introductNode: Node = productItem.getChildByPath("buttongroup/introduct");
        let introductId: number = this.curChestIndex.qualityId;
        introductNode.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIChestIntroduct, {
                ChestIndex: introductId
            } as UIChestIntroductUIArg)
        })
    }
    //获取商店商品所在的孩子节点
    GetIndexNode(productGather: Node, productItemprime: Node, index: number): Node {
        if (index = Indextype.No_Additional_Children) {
            return productGather;
        }
        return productGather;
    }
    update(): void {

    }
}


