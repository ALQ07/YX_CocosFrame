import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UILimitPack')
export class UILimitPack extends Component {
    private CloseBtn: Node;
    private Reward: Node;
    private Time: Label;
    private PriceNum: Label;
    private BuyBtn: Node;
    private NowNum: Label;
    private BuyEnd: Node;
    private Content: Node;

    private time_format: string;
    private NowSelsectId: number;//当前选择的活动ID
    private NowDisTime: number;   //当前活动剩余时间
    private NowSelectItemId: number; //当前活动要购买的id
    private ActivityList: number[] = [];//开启的活动id
    private EndTimeList: number[] = [];  //距离结束的活动时间

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Reward = this.node.getChildByPath('bg/PackReward');
        this.Time = this.node.getChildByPath('bg/ActTime').getComponent(Label);
        this.PriceNum = this.node.getChildByPath('bg/Layout/num').getComponent(Label);
        this.BuyBtn = this.node.getChildByPath('bg/btn_buy');
        this.NowNum = this.node.getChildByPath('bg/btn_buy/Layout/num').getComponent(Label);
        this.BuyEnd = this.node.getChildByPath('bg/btn_buyEnd');
        this.Content = this.node.getChildByPath('ScrollView/view/content');

        this.time_format = this.Time.string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.BuyBtn.on(Button.EventType.CLICK, this.buyBtnClick, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    buyBtnClick() {
        if (this.NowDisTime <= 0) {
            Utils.ShowTip('活动已结束');
            return;
        }

        let itemConfig = excel.Activity_activityitem[this.NowSelectItemId];
        let have = GM.player.bagMap.Get(itemConfig.Price[0][0])?.itemNum as number || 0;
        if (have < itemConfig.Price[0][1]) {
            Utils.ShowTip('道具不足');
            return;
        }

        GM.Network.SendMsg(13100, { popupId: this.NowSelectItemId }, (proto, data) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                this.updateBtn();
            }
        }, this);
    }

    protected start(): void {
        this.initList();
        this.updateFirst();
        this.updateContent();
        this.updateBase();
    }

    /**刚进页面 默认选择最晚开启的活动 */
    updateFirst() {
        this.NowSelsectId = parseInt(Object.keys(GM.player.PopupSystem).sort((a, b) => {
            let infoA = GM.player.PopupSystem.Get(a);
            let infoB = GM.player.PopupSystem.Get(b);
            return infoB.startTime - infoA.startTime;
        })[0]);
    }

    initList() {
        Object.keys(GM.player.PopupSystem).forEach(key => {
            this.ActivityList.push(parseInt(key));
            let info = GM.player.PopupSystem.Get(key);
            let acConfig = excel.Activity_Activity[key];
            let endTime = (info.startTime + acConfig.act_hours * 3600) as number;
            let dis = endTime - Math.ceil(Utils.getNowTime() / 1000);
            this.EndTimeList.push(dis);
        });

    }

    updateContent() {

        this.ActivityList.sort((a, b) => a - b);
        this.Content.children.forEach(item => item.active = false);
        this.ActivityList.forEach((id, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            let name = temp.getChildByPath('Label').getComponent(Label);
            let select = temp.getChildByPath('select');

            let acConfig = excel.Activity_Activity[id];
            name.string = acConfig.act_name;
            select.active = this.NowSelsectId == id;

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                if (this.NowSelsectId == id) return;
                this.NowSelsectId = id;
                this.updateBase();
                this.Content.children.forEach(item => item.getChildByPath('select').active = false);
                select.active = true;
            }, this);
        })
    }

    updateBase() {
        let activityConfig = excel.Activity_Activity[this.NowSelsectId];
        let activityList = Object.values(excel.Activity_activityitem).filter(item => item.act_id == this.NowSelsectId);
        this.NowSelectItemId = activityList[0].act_item_id;
        let itemConfig = activityList[0];

        let info = GM.player.PopupSystem.Get(this.NowSelsectId);
        this.Reward.children.forEach((item, index) => {
            if (itemConfig.act_item[index]) {
                item.active = true;
                item.getComponent(Goods).init(itemConfig.act_item[index][0], { num: itemConfig.act_item[index][1] });
            } else {
                item.active = false;
            }
        })


        this.PriceNum.string = itemConfig.OldPrice[0][1].toString();
        this.NowNum.string = itemConfig.Price[0][1].toString();
        let endTime = (info.startTime + activityConfig.act_hours * 3600) as number;
        this.NowDisTime = endTime - Math.ceil(Utils.getNowTime() / 1000);
        this.updateBtn();
    }

    updateBtn() {
        let info = GM.player.PopupSystem.Get(this.NowSelsectId);
        this.BuyBtn.active = info.popupInfo && info.popupInfo[this.NowSelectItemId] > 0;
        this.BuyEnd.active = !info.popupInfo || info.popupInfo[this.NowSelectItemId] <= 0;
    }


    protected update(dt: number): void {
        if (this.NowDisTime > 0) {
            this.Time.string = this.time_format.replace('%d', Utils.convertToHHMMSS(this.NowDisTime));
            this.NowDisTime -= dt;
        } else {
            this.Time.string = '活动已结束';
        }

        this.Content.children.forEach((temp, index) => {
            let time = temp.getChildByPath('time').getComponent(Label);
            this.EndTimeList[index] = this.EndTimeList[index] - dt > 0 ? this.EndTimeList[index] - dt : 0;
            time.string = Utils.convertToHHMMSS(this.EndTimeList[index] -= dt);
        })
    }
}