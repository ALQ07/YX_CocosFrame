import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface UISpearSkinItemSuccess {
    spearSkinId: number
    lastSkinLevelId: number;
}

@ccclass('SpearSkinRiseSucess')
export class SpearSkinRiseSucess extends Component {
    private Icon: Sprite;
    private Rise: Node;
    private LastAttr: Label;
    private CurAttr: Label;
    private On: Node;
    private Name: Label;

    public Init(coreItemSuccuse: UISpearSkinItemSuccess) {
        this.Icon = this.node.getChildByPath('image').getComponent(Sprite);
        this.Rise = this.node.getChildByPath('rise');
        this.LastAttr = this.node.getChildByPath('rise/attr/attrup/attr_b').getComponent(Label);
        this.CurAttr = this.node.getChildByPath('rise/attr/attrup/attr_f').getComponent(Label);
        this.On = this.node.getChildByPath('on');
        this.Name = this.node.getChildByPath('on/name').getComponent(Label);

        let curConfig = excel.Spear_SpearSkin[coreItemSuccuse.spearSkinId];
        let lastConfig = excel.Spear_SpearSkin[coreItemSuccuse.lastSkinLevelId];
        let spearResCfg = Object.values(excel.Spear_SkinRes).find(it => it.ID == curConfig.Skin_id);   //武器配置表
        Utils.setSpriteFrame(this.Icon, spearResCfg.SkinRes);

        if (lastConfig) {//升星
            this.Rise.active = true;
            this.On.active = false;

            let attrConfig = excel.Attr_Attr[lastConfig.Attr[0][0]];
            if (attrConfig.valuetype == 1) {
                this.LastAttr.string = `${attrConfig.name}${lastConfig.Attr[0][1]}`;
                this.CurAttr.string = `${attrConfig.name}${curConfig.Attr[0][1]}`;
            } else {
                this.LastAttr.string = `${attrConfig.name}${lastConfig.Attr[0][1] / 100}%`;
                this.CurAttr.string = `${attrConfig.name}${curConfig.Attr[0][1] / 100}%`;
            }

        } else {
            this.Rise.active = false;
            this.On.active = true;
            this.Name.string = curConfig.Name;
        }
    }
}