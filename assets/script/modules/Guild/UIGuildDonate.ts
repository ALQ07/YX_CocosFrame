import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import GM from '../../../GM/GM';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
/**军团捐献 */
@ccclass('UIGuildDonate')
export class UIGuildDonate extends Component {
    // private closeBtn: Node = null;
    private watchTvBtn: Node = null;
    private donateBtn: Node = null;
    private One: Node;
    private Two: Node;

    private Times: Label = null;

    private times_format: string;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    start() {
        let item1 = excel.Item_item[excel.Alliance_constant[42].Value2[0][0]];
        let item2 = excel.Item_item[excel.Alliance_constant[42].Value2[1][0]];
        let coin = excel.Item_item[excel.Alliance_constant[40].Value2[0][0]];
        Utils.setSpriteFrame(this.donateBtn.getChildByPath('layout/icon').getComponent(Sprite), coin.Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.One.getComponent(Sprite), item1.Icon);
        Utils.setSpriteFrame(this.Two.getComponent(Sprite), item2.Icon);
        this.donateBtn.getChildByPath('layout/Label').getComponent(Label).string = excel.Alliance_constant[40].Value2[0][1].toString();
        this.showUI();
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        // this.closeBtn = utils.getObj('bg/btn_close', this.node);
        this.watchTvBtn = utils.getObj('Layout/btn_AD', this.node);
        this.donateBtn = utils.getObj('Layout/btn_confirm', this.node);
        this.One = utils.getObj('content/one', this.node);
        this.Two = utils.getObj('content/two', this.node);
        this.Times = utils.getObj('content/times', this.node, Label);
        this.times_format = this.Times.string;
    }

    initEvent() {
        // this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node); }, this);
        this.watchTvBtn.on(Button.EventType.CLICK, this.onWatchTv, this);
        this.donateBtn.on(Button.EventType.CLICK, this.sendDonate, this);
        this.One.on(Button.EventType.CLICK, () => {
            let data = {
                itemId: excel.Alliance_constant[42].Value2[0][0],
                num: excel.Alliance_constant[42].Value2[0][1]
            }
            GM.UIMgr.Open(UIEnum.UIItemtip, data as any);
        }, this);
        this.Two.on(Button.EventType.CLICK, () => {
            let data = {
                itemId: excel.Alliance_constant[42].Value2[1][0],
                num: excel.Alliance_constant[42].Value2[1][1]
            }
            GM.UIMgr.Open(UIEnum.UIItemtip, data as any);
        }, this);

        GM.EventMgr.Listen([11228], () => {
            this.showUI();
        }, this);
    }

    showUI() {
        let item1 = excel.Item_item[excel.Alliance_constant[42].Value2[0][0]];
        let item2 = excel.Item_item[excel.Alliance_constant[42].Value2[1][0]];

        this.One.getChildByPath('Label').getComponent(Label).string = item1.Name + '×' + excel.Alliance_constant[42].Value2[0][1];
        this.Two.getChildByPath('Label').getComponent(Label).string = item2.Name + '×' + excel.Alliance_constant[42].Value2[1][1];
        let times = GM.player.guildSystem?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.DonateTimes || 0;
        let haveNum = excel.Alliance_constant[41].Value1 - times;
        this.Times.string = this.times_format.replace('%d', haveNum.toString());

        let ad = GM.player.guildSystem?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.DonateAdTimes || 0;
        // this.watchTvBtn.active = ad == 0;
    }

    onWatchTv() {
        GM.Network.SendMsg(11228, { type: 1 }, (proto, data: any) => {
            if (data.code == 0) {
                this.showUI();
                Utils.ShowTip(Utils.getText(150008));
            }
        }, this);
    }

    sendDonate() {
        let times = GM.player.guildSystem?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.DonateTimes || 0;
        let haveNum = excel.Alliance_constant[41].Value1 - times;

        if (haveNum > 0) {
            let coinNum = GM.player.bagMap.Get(excel.Alliance_constant[40].Value2[0][0]).itemNum as number || 0;
            if (coinNum >= excel.Alliance_constant[40].Value2[0][1]) {
                GM.Network.SendMsg(11228, { type: 2 }, (proto, data: any) => {
                    if (data.code == 0) {
                        if (data.player?.reward) {
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data as any);
                        }
                        this.showUI();
                        Utils.ShowTip(Utils.getText(150008));
                    }
                }, this);
            } else {
                Utils.ShowTip(Utils.getText(100001));
            }

        } else {
            Utils.ShowTip(Utils.getText(150009));
        }
    }
}


