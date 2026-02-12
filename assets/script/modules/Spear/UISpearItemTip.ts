import { _decorator, Component, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISpearItemTip')
export class UISpearItemTip extends Component {
    private Icon: Node;
    private Name: Label;
    private Desc: Label;
    private AttrName: Label;
    private AttrNum: Label;

    private itemId: number;

    protected onLoad(): void {
        this.Icon = this.node.getChildByPath('bg/sprite/rd_icon');
        this.Name = this.node.getChildByPath('bg/title/rd_name').getComponent(Label);
        this.Desc = this.node.getChildByPath('bg/desc/desc/desc').getComponent(Label);
        this.AttrName = this.node.getChildByPath('bg/desc/attr/rd_attr').getComponent(Label);
        this.AttrNum = this.node.getChildByPath('bg/desc/attr/rd_attr/rd_value').getComponent(Label);

        this.itemId = this.node.getComponent(UIComponent).arg;
    }

    protected start(): void {
        let itemConfig = excel.Item_item[this.itemId];
        let spearConfig = excel.Spear_SpearSkin[itemConfig.SearchID];
        let attrConfig = excel.Attr_Attr[spearConfig.Attr[0][0]];
        let spearResCfg = Object.values(excel.Spear_SkinRes).find(it => it.ID == spearConfig.Skin_id);   //武器配置表
        Utils.setSpriteFrame(this.Icon, spearResCfg.SkinRes, SpriteType.spearAni);
        this.Name.string = spearConfig.Name;
        this.Desc.string = itemConfig.Desc;

        this.AttrName.string = attrConfig.name;
        this.AttrNum.string = attrConfig.valuetype == 1 ? `${spearConfig.Attr[0][1]}` : `${spearConfig.Attr[0][1] / 100}%`;
    }
}