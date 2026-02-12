import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface ISpearStarUpData {
    // 星级
    star: number;
    // 属性
    type: StarUpViewType;
}

export enum StarUpViewType {
    // 升星
    spear = 1,
}

@ccclass('UISpearStarUp')
export class UISpearStarUp extends Component {

    private attrParent: Node = null;
    private iconImage: Sprite = null;

    protected onLoad(): void {
        this.initNode()
    }

    private initNode() {
        this.attrParent = this.node.getChildByPath('bg/rd_upInfo/rd_layout');
        this.iconImage = this.node.getChildByPath('bg/rd_model').getComponent(Sprite);
    }

    start() {
        this.showInfo()
    }

    showInfo(){
        let data = this.node.getComponent(UIComponent).arg
        let lastChangeCfg =excel.Spear_SpearSkin[data.lastChangeId]
        let cfg = excel.Spear_SpearSkin[data.lastChangeId + 1]
        let attrCfg = excel.Attr_Attr[cfg.Attr[0][0]];
        let damageRate = (lastChangeCfg.Attr[0][1] / 100).toFixed(1)
        let damageRate1 = (cfg.Attr[0][1] / 100).toFixed(1)
        this.attrParent.children[0].getChildByPath('attrName').getComponent(Label).string = attrCfg.name;
        this.attrParent.children[0].getChildByPath('Before').getComponent(Label).string =`${damageRate}%`;
        this.attrParent.children[0].getChildByPath('After').getComponent(Label).string = `${damageRate1}%`;
        let spearResCfg = Object.values(excel.Spear_SkinRes).find(it => it.ID == cfg.Skin_id);   //武器配置表
        Utils.setSpriteFrame(this.iconImage, spearResCfg.SkinRes, SpriteType.spearAni);
    }

    update(deltaTime: number) {

    }
}


