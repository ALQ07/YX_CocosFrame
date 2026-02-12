import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../../GM/Utils/Utils';
import { Goods } from './Goods';
const { ccclass, property } = _decorator;

@ccclass('ShopItem')
export class ShopItem extends Component {
    private GoodsItem: Goods;
    private Name: Label;
    private PurchaseLimit: Label;
    private HaveNode: Node;
    private SoldOut: Node;
    private Icon: Sprite;
    private Num: Label;
    private LockNode: Node;
    private Mask: Node;
    private Tips: Label;
    private BuyNode: Node;
    private BuyBtn: Node;
    private Free: Node;
    private ADBtn: Node;
    private Loaded = false;
    private productId: number;

    private tips_formate: string;

    onLoad() {
        this.GoodsItem = this.node.getChildByPath('Goods').getComponent(Goods);
        this.Name = this.node.getChildByPath('name').getComponent(Label);
        this.PurchaseLimit = this.node.getChildByPath('have/have/buy/buyTimes').getComponent(Label);
        this.SoldOut = this.node.getChildByPath('have/no');
        this.HaveNode = this.node.getChildByPath('have/have');
        this.Icon = this.node.getChildByPath('have/have/buy/buyBtn/Layout/icon').getComponent(Sprite);
        this.Num = this.node.getChildByPath('have/have/buy/buyBtn/Layout/num').getComponent(Label);
        this.Mask = this.node.getChildByPath('no');
        this.LockNode = this.node.getChildByPath('have');
        this.Tips = this.node.getChildByPath('no/lock').getComponent(Label);
        this.BuyNode = this.node.getChildByPath('have/have/buy')
        this.BuyBtn = this.node.getChildByPath('have/have/buy/buyBtn');
        this.Free = this.node.getChildByPath('have/have/free');
        this.ADBtn = this.node.getChildByPath('have/have/AD');
        //this.node.on(Button.EventType.CLICK, this.open, this);
        this.BuyBtn.on(Button.EventType.CLICK, this.open, this);
        this.Loaded = true;
        this.tips_formate = this.Tips.string;
    }
    // id: 为shop_shop表ID
    // PurchaseCount: 销量
    public init(id: number, PurchaseCount: number) {
        if (this.Loaded) {
            this.productId = id;
            let config = excel.Shop_shop[id];
            this.GoodsItem.init(config.item[0][0], { num: config.item[0][1] });
            switch (config.Buytimestype[0][0]) {
                case 1:
                    this.PurchaseLimit.string = `每日限购: ${PurchaseCount}/${config.Buytimes}`;
                    break;
                case 2:
                    this.PurchaseLimit.string = `每周限购: ${PurchaseCount}/${config.Buytimes}`;
                    break;
                case 3:
                    this.PurchaseLimit.string = `每月限购: ${PurchaseCount}/${config.Buytimes}`;
                    break;
            }

            this.Name.string = excel.Item_item[config.item[0][0]].Name;

            switch (config.CurrencyNum[0][0]) {
                case 1:
                    this.BuyNode.active = true;
                    this.Free.active = false;
                    this.ADBtn.active = false;
                    this.Num.string = config.CurrencyNum[0][2].toString();
                    break;
                case 2:
                    this.BuyNode.active = false;
                    this.Free.active = false;
                    this.ADBtn.active = true;
                    break;
                case 3:
                    this.BuyNode.active = false;
                    this.Free.active = true;
                    this.ADBtn.active = false;
                    break;
            }

            this.Mask.active = false;
            this.LockNode.active = true;
            if (config.condition && config.condition[0]) {
                const value = config.condition[0][1];
                let result = false;
                switch (config.condition[0][0]) {
                    case 1:// 判断仙盟等级
                        result = GM.player.guildSystem?.guildBaseInfo?.lv >= value;
                        break;
                }

                if (!result) {// 未达到解锁条件
                    this.node.off(Button.EventType.CLICK);
                    this.Mask.active = true;
                    this.LockNode.active = false;
                    if (config.condition[0][0] == 1) {
                        this.Tips.string = `仙盟${value}级解锁`;
                    } else {
                        this.Tips.string = this.tips_formate.replace('%s', Utils.getText(10113).replace('%s', `${value}`));
                    }
                }
            }

            if (config.Buytimes && config.Buytimes == PurchaseCount) {
                this.SoldOut.active = true;
                this.HaveNode.active = false;
            } else {
                this.SoldOut.active = false;
                this.HaveNode.active = true;
            }

            if (this.Free.active) {
                //this.Free.getChildByPath('rd_red').getComponent(ShopGoods1).setId(this.productId);
                this.Free.off(Button.EventType.CLICK);
                this.Free.on(Button.EventType.CLICK, () => {
                    // GM.Network.SendMsg(11102, { goodsId: this.productId, num: 1 }, (proto: number, data: any) => {
                    //     if (data.code == 0) {
                    //         // let reward: { [key: string]: number } = {};
                    //         // let config = excel.Shop_shop[id];
                    //         // reward[config.item[0][0]] = config.item[0][1];
                    //         GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    //     }
                    // }, this);
                }, this);
            }

            const icon = excel.Item_item[config.CurrencyNum[0][1]].Icon;
            if (icon) {
                Utils.setSpriteFrame(this.Icon, icon, SpriteType.icon);
            } else {
                this.Icon.spriteFrame = null;
            }
        }
    }
    open() {
        const { CurrencyNum, } = excel.Shop_shop[this.productId]
        if (CurrencyNum[0][0] == 1) {
            GM.UIMgr.Open(UIEnum.UIShopBuy, { shopRow: excel.Shop_shop[this.productId] } as any);
        } else {

        }
    }
}