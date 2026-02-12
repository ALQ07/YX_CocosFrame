import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISpearActivation')
export class UISpearActivation extends Component {

    private spearNameLbel: Label = null
    private spearImage: Sprite = null

    private spearId: number = null

    protected onLoad(): void {
        this.initNode()
    }

    private initNode(): void {
        this.spearNameLbel = this.node.getChildByPath('bg/title/rd_name').getComponent(Label);
        this.spearImage = this.node.getChildByPath('bg/img/rd_model').getComponent(Sprite);
        this.spearId = this.node.getComponent(UIComponent).arg.spearId
    }

    start() {
        let spearCfg = excel.Spear_SpearSkin[this.spearId]
        let spearResCfg = excel.Spear_SkinRes[spearCfg.Skin_id]
        this.spearNameLbel.string = spearCfg.Name
        Utils.setSpriteFrame(this.spearImage, spearResCfg.SkinRes, SpriteType.spearAni);
    }

    update(deltaTime: number) {

    }
}


