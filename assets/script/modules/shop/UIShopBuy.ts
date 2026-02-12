import { _decorator, Button, Component, EditBox, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIShopBuy')
export class UIShopBuy extends Component {
    private CloseBtn: Node;
    private Goods: Node;
    private Times: Label;
    private Name: Label;
    private DownBtn: Node;
    private UpBtn: Node;
    private BuyNum: EditBox;
    private BuyIcon: Node;
    private NeedNumber: Label;
    private BuyBtn: Node;
    private number_format: string;
    private maxBrn: Node;

    private nowNumber: number;
    private needNumber: number;

    private ItemDate: excel.IShop_shopRow;
    private callBack: () => void = null;
    private MaxNumber: number;
    private MinNumber: number = 1; //最小值默认是1
    private NowBuy: number = 1; //当前购买的数量,默认是1

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.maxBrn = this.node.getChildByPath('bg/bg/btn_max');
        this.Goods = this.node.getChildByPath('bg/bg/Goods');
        this.Times = this.node.getChildByPath('bg/bg/times').getComponent(Label);
        this.Name = this.node.getChildByPath('bg/bg/name').getComponent(Label);
        this.DownBtn = this.node.getChildByPath('bg/bg/lose');
        this.UpBtn = this.node.getChildByPath('bg/bg/add');
        this.BuyNum = this.node.getChildByPath('bg/bg/buyNums').getComponent(EditBox);
        this.BuyBtn = this.node.getChildByPath('bg/bg/btn_recall-001');
        this.BuyIcon = this.BuyBtn.getChildByPath('exp/ty_img_portrait');
        this.NeedNumber = this.BuyBtn.getChildByPath('exp/ty_txt_dart').getComponent(Label);
        this.number_format = this.Times.string;

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);

        this.ItemDate = this.node.getComponent(UIComponent).arg.shopRow;
        this.callBack = this.node.getComponent(UIComponent).arg.callBack;
        this.BuyBtn.on(Button.EventType.CLICK, () => {
            if (this.needNumber > this.nowNumber) {
                // if (this.ItemDate.Currencyid == 10000002) {
                //     GM.UIMgr.Open(UIEnum.UIPackTopUp);
                //     return;
                // }
                let arg = {
                    itemId: this.ItemDate.CurrencyNum[0][1],
                    needNum: this.needNumber
                }
                //GM.UIMgr.Open(UIEnum.UILackOfProps, arg);
                Utils.ShowTip(Utils.getText(100001));
                return;
            }
            let mallSystem = GM.player.mallSystem;
            let buyTimes = mallSystem.mallInfo ? mallSystem.mallInfo[this.ItemDate.ID]?.Purchased || 0 : 0;
            if (this.ItemDate.Buytimes) {
                if (buyTimes >= this.ItemDate.Buytimes) {
                    Utils.ShowTip('购买次数不足');
                    return;
                }
            }

            GM.Network.SendMsg(11102, { productId: this.ItemDate.ID, num: this.NowBuy }, (proto: number, data: any) => {
                if (data.code == 0) {
                    // const rewards: { [key: number]: number } = {};
                    // rewards[this.ItemDate.item[0][0]] = this.NowBuy * this.ItemDate.item[0][1];
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    if (this.callBack) {
                        this.callBack();
                    }
                    GM.UIMgr.Close(this.node);
                }
            }, this);
        }, this);

        this.DownBtn.on(Button.EventType.CLICK, () => {
            if (this.NowBuy == 1) {
                Utils.ShowTip('购买数量最少为1');
                return
            }
            this.NowBuy--;
            this.updateUI();
        }, this);
        this.maxBrn.on(Button.EventType.CLICK, () => {
            let cfg = excel.Item_item[this.ItemDate.CurrencyNum[0][1]];
            if (this.needNumber > this.nowNumber) {
                Utils.ShowTip(Utils.getText(100012).replace('d%', cfg.Name));
                return;
            }
            let residue = this.ItemDate.Buytimes - (GM.player.mallSystem?.mallInfo.Get(this.ItemDate.ID)?.Purchased || 0);
            if (this.MaxNumber < residue && this.NowBuy == this.MaxNumber) {
                Utils.ShowTip(Utils.getText(100012).replace('d%', cfg.Name));
                return
            }
            if (this.ItemDate.CurrencyNum[0][2] * residue > this.nowNumber && this.NowBuy == this.MaxNumber) {
                Utils.ShowTip(Utils.getText(100012).replace('d%', cfg.Name));
                return;
            }
            if (this.NowBuy == this.MaxNumber) {
                Utils.ShowTip(Utils.getText(100013));
                return
            }
            this.NowBuy = this.MaxNumber;
            this.updateUI();
        }, this);

        this.UpBtn.on(Button.EventType.CLICK, () => {
            let cfg = excel.Item_item[this.ItemDate.CurrencyNum[0][1]];
            if (this.needNumber > this.nowNumber) {
                Utils.ShowTip(Utils.getText(100012).replace('d%', cfg.Name));
                return;
            }
            if (this.NowBuy != this.ItemDate.Buytimes && this.ItemDate.CurrencyNum[0][2] * (this.NowBuy + 1) > this.nowNumber) {
                Utils.ShowTip(Utils.getText(100012).replace('d%', cfg.Name));
                return
            }
            if (this.NowBuy == this.MaxNumber) {
                Utils.ShowTip(Utils.getText(100013));
                return
            }
            this.NowBuy++;
            this.updateUI();
        }, this);

        this.BuyNum.node.on('text-changed', this.onEditBoxChanged, this);

        let haveNum = GM.player.bagMap[this.ItemDate.CurrencyNum[0][1]]?.itemNum as number || 0;
        this.MaxNumber = Math.floor((haveNum) / this.ItemDate.CurrencyNum[0][2]);
        if (this.ItemDate.Buytimes > 0) {
            let residue = this.ItemDate.Buytimes - (GM.player.mallSystem?.mallInfo.Get(this.ItemDate.ID)?.Purchased || 0);
            this.MaxNumber = this.MaxNumber <= residue ? this.MaxNumber : residue;
            this.Times.string = this.number_format.replace('%d', residue.toString());
        }
        if (this.MaxNumber < 1) {
            this.MaxNumber = 1;
        }

        const itemImg = excel.Shop_shop[this.ItemDate.ID].CurrencyNum[0];
        const img = excel.Item_item[itemImg[1]].Icon;
        if (img) {
            Utils.setSpriteFrame(this.BuyIcon.getComponent(Sprite), img, SpriteType.icon);
        }

    }

    protected start(): void {
        this.updateGoods();
        this.updateUI();
    }

    private updateUI() {
        this.updatePrice();
        this.updateNumber();
        this.updateButtn();
    }

    //刷新道具信息
    private updateGoods() {
        this.Goods.getComponent(Goods).init(this.ItemDate.item[0][0], { num: this.ItemDate.item[0][1] });
        let config = excel.Item_item[this.ItemDate.item[0][0]];
        this.Name.string = config.Name;
    }

    //刷新道具数量
    private updateNumber() {
        this.BuyNum.string = this.NowBuy.toString();
    }

    //刷新消费数量
    private updatePrice() {
        this.nowNumber = GM.player.bagMap[this.ItemDate.CurrencyNum[0][1]]?.itemNum as number || 0;
        this.needNumber = this.ItemDate.CurrencyNum[0][2] * this.NowBuy;
        this.NeedNumber.string = Utils.GetBigNumTxt(this.needNumber);
    }

    //刷新按钮状态
    private updateButtn() {
        if (this.NowBuy == this.MaxNumber) {
            this.UpBtn.getComponent(Sprite).grayscale = true;
            // this.UpBtn.getComponent(Button).enabled = false;
        } else {
            this.UpBtn.getComponent(Sprite).grayscale = false;
            // this.UpBtn.getComponent(Button).enabled = true;
        }
        if (this.NowBuy == this.MinNumber) {
            this.DownBtn.getComponent(Sprite).grayscale = true;
            // this.DownBtn.getComponent(Button).enabled = false;
        } else {
            this.DownBtn.getComponent(Sprite).grayscale = false;
            // this.DownBtn.getComponent(Button).enabled = true;
        }
    }

    onEditBoxChanged(editbox: EditBox) {
        let num = parseInt(editbox.string);
        if (num > this.MaxNumber) {
            num = this.MaxNumber;
        }
        if (num < 1) {
            num = 1;
        }

        editbox.string = num.toString();
        this.NowBuy = num;
        this.updateUI();
    }
}


