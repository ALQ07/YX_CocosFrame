import { _decorator, Button, Component, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import Utils from '../../../../GM/Utils/Utils';
import { CLoopScroll } from '../../Common/CLoopScroll';
import { RewardItem } from './RewardItem';
const { ccclass, property } = _decorator;

@ccclass('Passport')
export class Passport extends Component {
    @property(Label)
    residueDayLab: Label = null;
    @property(Label)
    lvLab: Label = null;
    @property(Label)
    progressTxt: Label = null;
    @property(ProgressBar)
    progressBar: ProgressBar = null;
    @property(Node)
    allGainBtn: Node = null;
    @property(Node)
    lockOne: Node = null;
    @property(Node)
    lockTwo: Node = null;
    @property(Node)
    gradeOne: Node = null;
    @property(Node)
    gradeTwo: Node = null;
    @property(Node)
    scv: Node = null;

    private time_formate: string = '';
    private lv_formate: string = '';
    private progress_txt_formate: string = '';

    protected onLoad(): void {
        this.allGainBtn.on(Button.EventType.CLICK, () => this.onAllGain(), this);
        this.gradeOne.on(Button.EventType.CLICK, () => this.onGradeClick(102), this);
        this.gradeTwo.on(Button.EventType.CLICK, () => this.onGradeClick(103), this);
        this.time_formate = this.residueDayLab.string;
        this.lv_formate = this.lvLab.string;
        this.progress_txt_formate = this.progressTxt.string;
        GM.EventMgr.Listen([10900, 10901], () => this.updateUI(), this);
    }

    start() {
        this.updateUI();
    }

    updateUI() {
        const data = GM.player.battlePassMap.Get(3001);
        const info = excel.PassReward_PassLevel[3001 * 1000 + data.lv];
        const activitydata = GM.player.loopActivityMap.Get(3001);
        this.lvLab.string = this.lv_formate.replace('%d', data.lv.toString());
        this.residueDayLab.string = this.time_formate.replace('%d', Math.ceil((activitydata.closeTime - Utils.getNowTime() / 1000) / 3600 / 24).toString());
        this.progressBar.progress = data.exp / info.NeedExp;
        this.progressTxt.string = this.progress_txt_formate.replace('%d', data.exp.toString()).replace('%d', info.NeedExp.toString());
        const info1 = excel.PassReward_PassReward[102];
        const info2 = excel.PassReward_PassReward[103];
        const isPay1 = data.isPay === 1 || data.isPay === 3;
        const isPay2 = data.isPay === 2 || data.isPay === 3;
        this.lockOne.active = !isPay1;
        this.lockTwo.active = !isPay2;
        this.setBtnState(this.gradeOne, info1, isPay1);
        this.setBtnState(this.gradeTwo, info2, isPay2);
        const loopScr = this.scv.getComponent(CLoopScroll);
        const listdata: excel.IPassReward_PassLevelRow[] = [];
        Object.values(excel.PassReward_PassLevel).forEach(one => {
            if (one.PassType === 3001) {
                listdata.push(one);
            }
        });
        loopScr.setUpdateItem(this.updateItem);
        loopScr.updateData(listdata);
    }

    updateItem(itemData: excel.IPassReward_PassLevelRow, item: Node, index: number, total: number) {
        item.getComponent(RewardItem).updateUI(index, itemData, total);
    }

    setBtnState(btnNode: Node, info: excel.IPassReward_PassRewardRow, isPay: boolean) {
        let txt = btnNode.getChildByPath('Label').getComponent(Label);
        let icon = btnNode.getChildByPath('Label/icon');
        if (!isPay) {
            if (info.BuyType === 1) {
                const price = excel.Price_price[info.cost_id].Price / 100;
                txt.string = `￥${price}`;
                icon.active = false;
            } else {
                const item = excel.Item_item[info.Cost[0][0]];
                txt.string = info.Cost[0][1].toString();
                icon.active = true;
                Utils.setSpriteFrame(icon, item.Icon);
            }
        } else {
            btnNode.getComponent(Button).enabled = false;
            txt.string = '已购买';
            icon.active = false;
        }
    }

    onAllGain() {
        GM.Network.SendMsg(10900, { id: 3001, level: 0 }, (proto, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                Utils.ShowTip('一键领取成功');
            }
        }, this);
    }

    onGradeClick(id: number) {
        GM.Network.SendMsg(10901, { id }, (proto, data: any) => {
            if (data.code == 0) {
                Utils.ShowTip('购买成功');
            }
        }, this);
    }
}