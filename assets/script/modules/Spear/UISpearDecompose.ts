import { _decorator, Button, Component, Label, Node, RichText, Sprite } from 'cc';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISpearDecompose')
export class UISpearDecompose extends Component {

    private closeBtn: Node = null;
    private sureBtn: Node = null;
    private titleLabel: RichText = null;
    private leftGoods: Node = null;
    private rightGoods: Node = null;
    private spearSkinId: number = null;
    private spearSkinNum: number = null;

    protected onLoad(): void {
        this.initNode()
        this.initEvent()
    }

    private initNode() {
        this.closeBtn = this.node.getChildByPath('bg/btn_back')
        this.sureBtn = this.node.getChildByPath('bg/btn_sure')
        this.leftGoods = this.node.getChildByPath('bg/Get/Before/Goods')
        this.rightGoods = this.node.getChildByPath('bg/Get/GetItem/Goods')
        this.titleLabel = this.node.getChildByPath('bg/Label').getComponent(RichText)
        this.spearSkinId = this.node.getComponent(UIComponent).arg.spearId;
        this.spearSkinNum = this.node.getComponent(UIComponent).arg.spearSkinNum;
    }

    private initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) })
        this.sureBtn.on(Button.EventType.CLICK, () => { })
    }

    start() {
        this.showInfo()
    }

    private showInfo() {
        let spearSkinCfg = excel.Spear_SpearSkin[this.spearSkinId + 1]; // 涂鸦信息
        let item1Cfg = excel.Item_item[spearSkinCfg.Cost[0][0]]; // 物品1
        let item2Cfg = excel.Item_item[spearSkinCfg.CostReplace[0][0]]; // 物品2
        this.titleLabel.string = this.titleLabel.string.replace('Rich', `${item1Cfg.Name}`).replace('Text', `${item2Cfg.Name}`); // 标题
        let Quality1 = this.leftGoods.getComponent(Sprite)
        let Icon1 = this.leftGoods.getChildByPath('icon');
        let Lock1 = this.leftGoods.getChildByPath('locked');
        let num1 = this.leftGoods.getChildByPath('num_bg/num').getComponent(Label)
        Lock1.active = false
        let qualityConfig1 = excel.Quality_quality[spearSkinCfg.Quality]
        let Quality2 = this.rightGoods.getComponent(Sprite)
        let Icon2 = this.rightGoods.getChildByPath('icon');
        let Lock2 = this.rightGoods.getChildByPath('locked');
        let num2 = this.rightGoods.getChildByPath('num_bg/num').getComponent(Label)
        Lock2.active = false
        Utils.setSpriteFrame(Quality1, qualityConfig1.QualityFrame, SpriteType.quaility);
        Utils.setSpriteFrame(Quality2, Utils.getQualityInfo(item2Cfg.Item_id).QualityFrame, SpriteType.quaility);
        let spearResCfg = Object.values(excel.Spear_SkinRes).find(it => it.ID == spearSkinCfg.Skin_id);   //武器配置表
        Utils.setSpriteFrame(Icon1, spearResCfg.IconRes, SpriteType.equip);
        Utils.setSpriteFrame(Icon2, item2Cfg.Icon, SpriteType.icon);
        num1.string = this.spearSkinNum.toString()
        num2.string = this.spearSkinNum.toString()
    }

    update(deltaTime: number) {

    }
}


