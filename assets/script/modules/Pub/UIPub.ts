import { _decorator, Button, Component, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIHome } from '../Home/UIHome';
const { ccclass, property } = _decorator;

@ccclass('UIPub')
export class UIPub extends Component {
    private CloseBtn: Node;
    private OneBtn: Node;
    private TenBtn: Node;
    private IntroductBtn: Node;
    private NoticeBtn: Node;
    private NoiceName: Label;
    private NoiceNum: Label;
    private Coin1Label: Label;
    private Coin2Label: Label;
    private Coin3Label: Label;
    private Coin1AddBtn: Node;
    private Coin2AddBtn: Node;
    private Coin3AddBtn: Node;

    private name_format: string;
    private num_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/close');
        this.OneBtn = this.node.getChildByPath('bg/buttonGroup/Button1');
        this.TenBtn = this.node.getChildByPath('bg/buttonGroup/Button2');
        this.IntroductBtn = this.node.getChildByPath('bg/introduct');
        this.NoticeBtn = this.node.getChildByPath('bg/notice');
        this.NoiceName = this.node.getChildByPath('bg/di/LabelGroup/name').getComponent(Label);
        this.NoiceNum = this.node.getChildByPath('bg/di/LabelGroup/item').getComponent(Label);
        this.Coin1Label = this.node.getChildByPath('bg/CoinBox/coin1/num').getComponent(Label);
        this.Coin2Label = this.node.getChildByPath('bg/CoinBox/coin2/num').getComponent(Label);
        this.Coin3Label = this.node.getChildByPath('bg/CoinBox/coin3/num').getComponent(Label);
        this.Coin1AddBtn = this.node.getChildByPath('bg/CoinBox/coin1');
        this.Coin2AddBtn = this.node.getChildByPath('bg/CoinBox/coin2');
        this.Coin3AddBtn = this.node.getChildByPath('bg/CoinBox/coin3');
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        this.name_format = this.NoiceName.string;
        this.num_format = this.NoiceNum.string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.Coin1AddBtn.on(Button.EventType.CLICK, this.coin1AddBtnClick, this);
        this.Coin2AddBtn.on(Button.EventType.CLICK, this.coin2AddBtnClick, this);
        this.Coin3AddBtn.on(Button.EventType.CLICK, this.coin3AddBtnClick, this);
        this.OneBtn.on(Button.EventType.CLICK, this.oneBtnClick, this);
        this.TenBtn.on(Button.EventType.CLICK, this.tenBtnClick, this);
        this.NoticeBtn.on(Button.EventType.CLICK, this.noticeBtnClick, this);
        this.IntroductBtn.on(Button.EventType.CLICK, this.introductBtnClick, this);

        GM.EventMgr.Listen(['player.bagMap.*.itemNum', 'player.bagMap.*'], () => this.updateCoin(), this);
    }

    private closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private coin1AddBtnClick() {

        Utils.ShowTip('钻石商城');
    }

    private coin2AddBtnClick() {
        GM.UIMgr.CloseAllUI3();
        GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(0);
    }

    private coin3AddBtnClick() {
        GM.UIMgr.CloseAllUI3();
        GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(0);
    }

    private oneBtnClick() {
        let config = excel.Recruit_Constant[9];
        let have = GM.player.bagMap.Get(config.Value1[0][0])?.itemNum as number || 0;
        if (have < config.Value1[0][1]) {
            Utils.ShowTip(Utils.getText(100001));
            return;
        }

        GM.Network.SendMsg(11100, { quality: 3, extractNum: 1, isFree: 0 }, (proto: number, data: pb.SCExtractChest) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIPubGetRewards, { reward: data.prop, num: 1 } as any);
            }
        }, this);
    }

    private tenBtnClick() {
        let config = excel.Recruit_Constant[10];
        let have = GM.player.bagMap.Get(config.Value1[0][0])?.itemNum as number || 0;
        if (have < config.Value1[0][1]) {
            Utils.ShowTip(Utils.getText(100001));
            return;
        }

        GM.Network.SendMsg(11100, { quality: 3, extractNum: 10, isFree: 0 }, (proto: number, data: pb.SCExtractChest) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIPubGetRewards, { reward: data.prop, num: 10 } as any);
            }
        }, this);
    }

    private introductBtnClick() {
        GM.UIMgr.Open(UIEnum.UIPubIntroduct);
    }

    private noticeBtnClick() {
        GM.Network.SendMsg(11730, 11730, (proto: number, data: pb.SCRecruitReward) => {
            if (data.rewardInfo.length == 0) {
                this.NoiceName.node.active = false;
                this.NoiceNum.node.active = false;
            } else {
                this.NoiceName.string = this.name_format.replace('%s', data.rewardInfo[0].name);
                let item = excel.Item_item[data.rewardInfo[0].itemId];
                this.NoiceNum.string = this.num_format.replace('%s', item.Name).replace('%d', data.rewardInfo[0].num.toString());
            }
            GM.UIMgr.Open(UIEnum.UIPubNotice, data as any);
        }, this);

    }

    protected start(): void {
        GM.Network.SendMsg(11730, 11730, (proto: number, data: pb.SCRecruitReward) => {
            if (data.rewardInfo.length == 0) {
                this.NoiceName.node.active = false;
                this.NoiceNum.node.active = false;
            } else {
                this.NoiceName.node.active = true;
                this.NoiceNum.node.active = true;
                this.NoiceName.string = this.name_format.replace('%s', data.rewardInfo[0].name);
                let item = excel.Item_item[data.rewardInfo[0].itemId];
                this.NoiceNum.string = this.num_format.replace('%s', item.Name).replace('%d', data.rewardInfo[0].num.toString());
            }
        }, this);
        this.updateCoin();
    }

    updateCoin() {
        this.Coin1Label.string = GM.player.bagMap.Get(1001).itemNum.toString();
        this.Coin2Label.string = GM.player.bagMap.Get(1002).itemNum.toString();
        this.Coin3Label.string = GM.player.bagMap.Get(2008).itemNum.toString();
    }
}


