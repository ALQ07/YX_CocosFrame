import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { FirstRecharge3 } from '../RedPointList/FirstRecharge3';
const { ccclass, property } = _decorator;

@ccclass('UIFirstRecharge')
export class UIFirstRecharge extends Component {
    private CloseBtn: Node;
    private BtnGroup: Node;
    private Gift1Btn: Node;
    private Gift2Btn: Node;
    private Gift3Btn: Node;
    private EquipIcon: Sprite;
    private EquipName: Label;
    private Days: Node;
    private BuyBtn: Node;

    private NowType: number = 1; //当前选择礼包类型
    private DaysAry: Array<excel.IFirstRecharge_FirstRechargeRow> = []; //当前类型充值奖励数组

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('btn_close');
        this.BtnGroup = this.node.getChildByPath('bg/btnGroup');
        this.Gift1Btn = this.node.getChildByPath('bg/btnGroup/gift1');
        this.Gift2Btn = this.node.getChildByPath('bg/btnGroup/gift2');
        this.Gift3Btn = this.node.getChildByPath('bg/btnGroup/gift3');
        // this.EquipIcon = this.node.getChildByPath('bg/item').getComponent(Sprite);
        // this.EquipName = this.node.getChildByPath('bg/name').getComponent(Label);
        this.Days = this.node.getChildByPath('bg/rd_days');
        this.BuyBtn = this.node.getChildByPath('bg/btn_buy');

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.Gift1Btn.on(Button.EventType.CLICK, () => this.typeBtnClick(1), this);
        this.Gift2Btn.on(Button.EventType.CLICK, () => this.typeBtnClick(2), this);
        this.Gift3Btn.on(Button.EventType.CLICK, () => this.typeBtnClick(3), this);
        this.BuyBtn.on(Button.EventType.CLICK, this.buyBtnClick, this);

        GM.EventMgr.Listen(['player.firstCharge', 'player.firstCharge.*', 102], () => {
            this.updateUI();
        }, this)
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    typeBtnClick(type: number) {
        this.NowType = type;
        this.BtnGroup.children.forEach((item, index) => {
            item.getChildByPath('rd_check').active = index + 1 == this.NowType;
            let label = item.getChildByPath('rd_text').getComponent(Label);
            label.string = label.string.replace('%d', this.getPrice(index));
        })
        this.updateUI();
    }

    buyBtnClick() {
        GM.Network.SendMsg(11709, { op: this.DaysAry[0].Id }, (proto: number, data: any) => {
            if (data.code == 0) {
                this.updateUI();
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.updateType();
        this.DaysAry = [];
        Object.values(excel.FirstRecharge_FirstRecharge).forEach(item => {
            if (item.RewardType == this.NowType) {
                this.DaysAry.push(item);
            }
        })

        let equipConfig = excel.Item_item[this.DaysAry[0].Reward[0][0]];
        // this.EquipName.string = equipConfig.Name;
        // Utils.setSpriteFrame(this.EquipIcon, equipConfig.Icon, SpriteType.icon);

        let firstCharge = GM.player.firstCharge;
        let getLength = Object.values(firstCharge).length;
        this.Days.children.forEach((item, index) => {
            let config = this.DaysAry[index];
            let reward = item.getChildByPath('rd_reward');
            let getBtn = item.getChildByPath('btn_get');
            let red = item.getChildByPath('red');

            red.getComponent(FirstRecharge3).setId(config.Id);
            if (firstCharge && firstCharge[config.Id] == 1) {
                getBtn.active = true;
                getBtn.off(Button.EventType.CLICK)
                getBtn.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(11700, { function: 5, id: config.Id }, (proto: number, data: any) => {
                        if (data.code == 0) {
                            // const rewards: { [key: number]: number } = {};
                            // config.Reward.forEach((value) => {
                            //     if (!rewards[value[0]]) {
                            //         rewards[value[0]] = value[1];
                            //     } else {
                            //         rewards[value[0]] += value[1];
                            //     }
                            // })
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            this.updateUI();
                        }
                    }, this);
                }, this);
            } else {
                getBtn.active = false;
            }

            let isGet = (firstCharge && firstCharge[config.Id] == 2);
            reward.children.forEach(goods => goods.active = false);
            config.Reward.forEach((value, index) => {
                let goods = reward.children[index];
                goods.active = true;
                goods.getComponent(Goods).init(value[0], { num: value[1], showMask: isGet, showGeted: isGet, showEffect: getBtn.active });
            })
        })

        this.BuyBtn.active = firstCharge && firstCharge[this.DaysAry[0].Id] == undefined;
        this.BuyBtn.getChildByPath('Label').getComponent(Label).string = `￥${this.DaysAry[0].Price}`;
        //this.Gift2Btn.active = this.Gift3Btn.active = getLength != 0;
    }

    getPrice(index: number) {
        for (const value of Object.values(excel.FirstRecharge_FirstRecharge)) {
            if (value.RewardType == index + 1) {
                return value.Price.toString();
            }
        }
    }

    private updateType() {
        let firstCharge = GM.player.firstCharge;
        let getLength = Object.values(firstCharge).length;
        let getNum = 0;

        this.BtnGroup.children.forEach((item, index) => {
            item.getChildByPath('rd_check').active = index + 1 == this.NowType;
            let label = item.getChildByPath('rd_text').getComponent(Label);
            label.string = label.string.replace('%d', this.getPrice(index));
        })

        Object.values(firstCharge).forEach(item => {
            item == 2 ? getNum++ : getNum;
        })

        if (getNum == Object.values(excel.FirstRecharge_FirstRecharge).length) {
            return;
        }

        let getOneNum = 0, getTwoNum = 0, getThreeNum = 0;
        Object.values(excel.FirstRecharge_FirstRecharge).forEach(item => {
            if (firstCharge[item.Id] && firstCharge[item.Id] == 2 && item.RewardType == 1) {
                getOneNum++;
            } else if (firstCharge[item.Id] && firstCharge[item.Id] == 2 && item.RewardType == 2) {
                getTwoNum++;
            } else if (firstCharge[item.Id] && firstCharge[item.Id] == 2 && item.RewardType == 3) {
                getThreeNum++;
            }
        })

        this.Gift1Btn.active = getOneNum != 3;
        this.Gift2Btn.active = getTwoNum != 3 ? getLength != 0 : false;
        this.Gift3Btn.active = getThreeNum != 3 ? getLength != 0 : false;

        let ary = {
            1: getOneNum,
            2: getTwoNum,
            3: getThreeNum
        };

        if (ary[this.NowType] == 3) {
            Object.keys(ary).forEach(key => {
                if (ary[key] != 3 && ary[this.NowType] == 3) {
                    this.NowType = parseInt(key);
                    return false;
                }
            })
        }
    }
}