import { _decorator, Button, Component, Label, macro, Node } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../../GM/Utils/Utils';
import Network from '../../../../GM/Network/Network';
const { ccclass, property } = _decorator;

@ccclass('UIPlayinfoCoinBox')
export class UIPlayinfoCoinBox extends Component {
    private coin1Lab: Label = null;
    private coin2Lab: Label = null;
    private coin3Lab: Label = null;
    private coin3TimeLab: Label = null;
    private coin3TimeLabNode: Node = null;
    private lastEndurance: number = 0;
    private timeStamp: number = 0;
    private alreadyInit: boolean = false;
    private coin1Node: Node = null;     //对标钻石
    private coin2Node: Node = null;     //对标金币
    private coin3Node: Node = null;     //对标鸡腿

    private coin1Icon: Node = null;
    private coin3Icon: Node = null;

    private energy_formate: string;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    start() {
        this.showUI();
        this.alreadyInit = true;
        this.updateTime();
        this.schedule(this.updateTime, 1, macro.REPEAT_FOREVER);
    }
    initNode() {
        let utils = CocosUtils.getInstance();
        this.coin1Lab = utils.getObj('coin1/num', this.node, Label);
        this.coin2Lab = utils.getObj('coin2/num', this.node, Label);
        this.coin3Lab = utils.getObj('coin3/num', this.node, Label);
        this.coin3TimeLab = utils.getObj('coin3/time/timenum', this.node, Label);
        this.coin3TimeLabNode = utils.getObj('coin3/time', this.node);
        this.coin1Node = utils.getObj('coin1', this.node);
        this.coin2Node = utils.getObj('coin2', this.node);
        this.coin3Node = utils.getObj('coin3', this.node);
        this.coin1Icon = utils.getObj('coin1/Sprite', this.node);
        this.coin3Icon = utils.getObj('coin3/Sprite', this.node);
        this.energy_formate = this.coin3Lab.string;
    }

    initEvent() {
        // this.coin1Node.on(Button.EventType.CLICK, () => {
        //     Utils.ShowTip('功能暂未开放');
        //     // GM.UIMgr.Open(UIEnum.UIDiamondShop);
        // }, this);
        // this.coin2Node.on(Button.EventType.CLICK, () => {
        //     GM.EventMgr.Emit('PurchaseGold');
        //     GM.EventMgr.Emit("Home_ChangeView", 0);
        // }, this);
        this.coin2Node.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIEnergy);
        }, this);

        GM.EventMgr.Listen(['player.bagMap.1007.itemNum', 'player.bagMap.1003.itemNum', 'player.bagMap.1015.itemNum', 101], () => {
            this.showUI();
        }, this)
        this.timeStamp = GM.player.playerInfo.energyTime;
        this.lastEndurance = GM.player.playerInfo.energy;
        this.coin2Lab.string = `${GM.player.playerInfo.energy}/${GM.player.playerInfo.energyLimit}`;
        GM.EventMgr.Listen(['player.playerInfo.energyTime', 'player.playerInfo.energyLimit', 'player.playerInfo.energy'], (proto, data: any) => {
            //使用体力到限制以下后会更新
            this.updateTime();
            this.timeStamp = GM.player.playerInfo.energyTime;
            this.lastEndurance = GM.player.playerInfo.energy;
            this.coin2Lab.string = `${GM.player.playerInfo.energy}/${GM.player.playerInfo.energyLimit}`;
        }, this)
    }
    public showUI() {
        const leveInfo = GM.player.rescueSystem.rescueInfo;
        this.coin1Lab.string = GM.player.bagMap.Get(1007).itemNum.toString();
        this.coin3Lab.string = leveInfo.points.toString();
        let icon1 = this.coin1Node.getChildByPath('icon')
        let icon2 = this.coin2Node.getChildByPath('icon')
        let icon3 = this.coin3Node.getChildByPath('icon')
        Utils.setSpriteFrame(icon1, excel.Item_item[1007].Icon, SpriteType.icon)
        Utils.setSpriteFrame(icon2, excel.Item_item[1003].Icon, SpriteType.icon)
        Utils.setSpriteFrame(icon3, excel.Item_item[1015].Icon, SpriteType.icon)
        this.coin1Icon.active = false;
        this.coin3Icon.active = false;
    }
    updateTime() {
        if (this.alreadyInit) {
            let energyLimit: number = GM.player.playerInfo.energyLimit;
            if (this.lastEndurance >= energyLimit) {
                //满体力则不显示
                this.coin3TimeLabNode.active = false;
                return;
            }
            this.coin3TimeLabNode.active = true;
            let nowTimeStamp = Network.getInstance().GetServerTime()
            if (nowTimeStamp < this.timeStamp) {
                let residueTime: number = this.timeStamp - nowTimeStamp;
                this.coin3TimeLab.string = Utils.convertToHHMMSS(residueTime, 1);
                return;
            }
            //时间到了
            this.timeStamp += excel.Constant_constant[34].Value1 * 60;
            ++this.lastEndurance;
            this.coin3Lab.string = `${this.lastEndurance}/${GM.player.playerInfo.energyLimit}`;
        }
    }
}