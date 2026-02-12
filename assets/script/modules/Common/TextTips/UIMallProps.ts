import { _decorator, Button, Component, Label, macro, Node } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { CocosUtils } from '../../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

// 商城道具展示
@ccclass('UIMallProps')
export class UIMallProps extends Component {
    private coin1Lab: Label = null;
    private coin2Lab: Label = null;
    private coin3Lab: Label = null;
    private coin1Node: Node = null;     //对标钻石
    private coin2Node: Node = null;     //对标金币
    private coin3Node: Node = null;     //对标鸡腿

    private energy_formate: string;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    start() {
        this.showUI();
    }
    initNode() {
        let utils = CocosUtils.getInstance();
        this.coin1Lab = utils.getObj('coin1/num', this.node, Label);
        this.coin2Lab = utils.getObj('coin2/num', this.node, Label);
        this.coin3Lab = utils.getObj('coin3/num', this.node, Label);
        this.coin1Node = utils.getObj('coin1', this.node);
        this.coin2Node = utils.getObj('coin2', this.node);
        this.coin3Node = utils.getObj('coin3', this.node);
        this.energy_formate = this.coin3Lab.string;
    }

    initEvent() {
        this.coin1Node.on(Button.EventType.CLICK, () => {
            Utils.ShowTip('功能暂未开放');
            // GM.UIMgr.Open(UIEnum.UIDiamondShop);
        }, this);

        GM.EventMgr.Listen(['player.bagMap.1001.itemNum', 'player.bagMap.2020.itemNum', 'player.bagMap.2021.itemNum', 101], () => {
            this.showUI();
        }, this)
    }
    public showUI() {
        this.coin1Lab.string = GM.player.bagMap.Get(1001).itemNum.toString();
        this.coin2Lab.string = GM.player.bagMap.Get(2020).itemNum.toString();
        this.coin3Lab.string = GM.player.bagMap.Get(2021).itemNum.toString();
        let icon1 = this.coin1Node.getChildByPath('icon')
        let icon2 = this.coin2Node.getChildByPath('icon')
        let icon3 = this.coin3Node.getChildByPath('icon')
        Utils.setSpriteFrame(icon1, excel.Item_item[1001].Icon, SpriteType.icon)
        Utils.setSpriteFrame(icon2, excel.Item_item[2020].Icon, SpriteType.icon)
        Utils.setSpriteFrame(icon3, excel.Item_item[2021].Icon, SpriteType.icon)
    }
}