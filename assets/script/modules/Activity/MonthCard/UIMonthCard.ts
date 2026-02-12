import { _decorator, Button, Component, instantiate, Label, Node, RichText } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../../GM/Utils/CocosUtils';
import Utils from '../../../../GM/Utils/Utils';
import { Goods } from '../../Common/Item/Goods';
const { ccclass, property } = _decorator;
export enum eMonthCardType {
    spreeCard = 1,
    welfareCard = 2
}

@ccclass('UIMonthCard')
export class UIMonthCard extends Component {
    @property(Node)
    private spreeCard: Node = null;
    @property(Node)
    private spreeStateOn: Node = null;
    @property(Node)
    private spreeStateOff: Node = null;
    @property(Node)
    private spreeRewards: Node = null;
    @property(Label)
    private spreePrice: Label = null;
    @property(Node)
    private spreeRights: Node = null;
    @property(Node)
    private spreeDalyRewards: Node = null;
    @property(Node)
    private spreeBuyOn: Node = null;
    @property(Node)
    private spreeBuyOff: Node = null;
    @property(RichText)
    private spreeTimeOn: RichText = null;
    @property(RichText)
    private spreeTimeOff: RichText = null;
    @property(Node)
    private welfareCard: Node = null;
    @property(Node)
    private welfareStateOn: Node = null;
    @property(Node)
    private welfareStateOff: Node = null;
    @property(Label)
    private welfarePrice: Label = null;
    @property(Node)
    private welfareRights: Node = null;
    @property(Node)
    private welfareBuyOn: Node = null;
    @property(Node)
    private welfareBuyOff: Node = null;
    @property(RichText)
    private welfareTimeOn: RichText = null;
    @property(RichText)
    private welfareTimeOff: RichText = null;

    private price_formate: string = '';
    private on_time_formate: string = '';
    private off_time_formate: string = '';

    protected onLoad(): void {
        this.price_formate = this.welfarePrice.string;
        this.on_time_formate = this.spreeTimeOn.string;
        this.off_time_formate = this.spreeTimeOff.string;
        this.spreeCard.on(Button.EventType.CLICK, () => this.buy(eMonthCardType.spreeCard), this);
        this.welfareCard.on(Button.EventType.CLICK, () => this.buy(eMonthCardType.welfareCard), this);
    }

    start() {
        this.updateSpreeCard();
        this.updateWelfareCard();
    }

    buy(type: number) {
        GM.Network.SendMsg(11000, { id: type }, (proto, data: any) => {
            if (data.code == 0) {
                const info = excel.MonthCard_MonthCard[type];
                // const rewards: { [key: number]: number } = {};
                // info.ImmediatelyAward.forEach(one => rewards[one[0]] = one[1]);
                if (info.ImmediatelyAward.length > 0) {
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                }
                if (type === eMonthCardType.spreeCard) {
                    Utils.ShowTip('购买超值月卡成功');
                    this.updateSpreeCard();
                } else {
                    Utils.ShowTip('购买福利月卡成功');
                    this.updateWelfareCard();
                }
            }
        }, this);
    }

    updateSpreeCard() {
        let utils = CocosUtils.getInstance();
        const data = GM.player.monthCardMap.Get(eMonthCardType.spreeCard);
        const spreeInfo = excel.MonthCard_MonthCard[eMonthCardType.spreeCard];
        const activity = excel.Activity_Activity[spreeInfo.ActivityID];
        const price = excel.Price_price[activity.cost_id];
        const state = data.id > 0 && data.day > 0;
        this.spreeStateOn.active = state;
        this.spreeStateOff.active = !state;
        this.spreeBuyOn.active = state;
        this.spreeBuyOff.active = !state;
        this.spreeTimeOn.node.active = state;
        this.spreeTimeOff.node.active = !state;
        this.spreePrice.string = this.price_formate.replace('%d', price.Price.toString());
        this.spreeRewards.children.forEach(item => item.active = false);
        this.spreeRights.children.forEach(item => item.active = false);
        this.spreeDalyRewards.children.forEach(item => item.active = false);
        spreeInfo.ImmediatelyAward.forEach((one, index) => {
            const item = excel.Item_item[one[0]];
            let temp = this.spreeRewards.children[index];
            temp.active = true;
            temp.getComponent(Goods).init(item.Item_id, { num: one[1] });
        });
        spreeInfo.PrivilegeCard.forEach((one, index) => {
            const right = excel.SpecialPower_SpecialPower[one[0]];
            let temp = this.spreeRights.children[index];
            if (!temp) {
                temp = instantiate(this.spreeRights.children[0]);
                temp.parent = this.spreeRights;
            }
            temp.active = true;
            const txt = utils.getObj('Label', temp, Label);
            txt.string = right.PrivilegeName.replace('%d', right.NumType === 1 ? one[1].toString() : (one[1] / 100).toFixed(0));
        });
        spreeInfo.DailyAward.forEach((one, index) => {
            const item = excel.Item_item[one[0]];
            let temp = this.spreeDalyRewards.children[index];
            if (!temp) {
                temp = instantiate(this.spreeDalyRewards.children[0]);
                temp.parent = this.spreeDalyRewards;
            }
            temp.active = true;
            temp.getComponent(Goods).init(item.Item_id, { num: one[1] });
        });
        if (data.id > 0) {
            this.spreeTimeOn.string = this.on_time_formate.replace('%d', data.day.toString());
        } else {
            this.spreeTimeOff.string = this.off_time_formate.replace('%d', spreeInfo.DuartionDays.toString());
        }
    }

    updateWelfareCard() {
        let utils = CocosUtils.getInstance();
        const data = GM.player.monthCardMap.Get(eMonthCardType.welfareCard);
        const welfareInfo = excel.MonthCard_MonthCard[eMonthCardType.welfareCard];
        const activity = excel.Activity_Activity[welfareInfo.ActivityID];
        const price = excel.Price_price[activity.cost_id];
        const state = data.id > 0 && data.day > 0;
        this.welfareStateOn.active = state;
        this.welfareStateOff.active = !state;
        this.welfareBuyOn.active = state;
        this.welfareBuyOff.active = !state;
        this.welfareTimeOn.node.active = state;
        this.welfareTimeOff.node.active = !state;
        this.welfarePrice.string = this.price_formate.replace('%d', price.Price.toString());
        this.welfareRights.children.forEach(item => item.active = false);
        welfareInfo.PrivilegeCard.forEach((one, index) => {
            const right = excel.SpecialPower_SpecialPower[one[0]];
            let temp = this.welfareRights.children[index];
            if (!temp) {
                temp = instantiate(this.welfareRights.children[0]);
                temp.parent = this.welfareRights;
            }
            temp.active = true;
            const txt = utils.getObj('Label', temp, Label);
            txt.string = right.PrivilegeName.replace('%d', one[1].toString());
        });
        if (data.id > 0) {
            this.welfareTimeOn.string = this.on_time_formate.replace('%d', data.day.toString());
        } else {
            this.welfareTimeOff.string = this.off_time_formate.replace('%d', welfareInfo.DuartionDays.toString());
        }
    }
}