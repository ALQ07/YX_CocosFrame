import { _decorator, Button, Component, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UISpearMainUIArg } from './UISpearMain';
const { ccclass, property } = _decorator;

@ccclass('UISpearUse')
export class UISpearUse extends Component {
    private Icon: Node;
    private Name: Label;
    private Desc: Label;
    private AttrName: Label;
    private AttrNum: Label;
    private useBtn: Node;

    private itemId: number;

    protected onLoad(): void {
        this.Icon = this.node.getChildByPath('bg/sprite/rd_icon');
        this.Name = this.node.getChildByPath('bg/title/rd_name').getComponent(Label);
        this.Desc = this.node.getChildByPath('bg/shows/rd_desc').getComponent(Label);
        this.AttrName = this.node.getChildByPath('bg/shows/attr/rd_layout/attr-1').getComponent(Label);
        this.AttrNum = this.node.getChildByPath('bg/shows/attr/rd_layout/attr-1/rd_value').getComponent(Label);
        this.useBtn = this.node.getChildByPath('bg/btn_use');

        this.itemId = this.node.getComponent(UIComponent).arg.spearId;
        this.useBtn.active = this.node.getComponent(UIComponent).arg.showBtn
        this.useBtn.on(Button.EventType.CLICK, () => {
            let obj = this.getSpearIsMax()
            if (obj.isMax) {
                GM.UIMgr.Open(UIEnum.UISpearDecompose, {
                    spearId: obj.spearId,
                    spearSkinNum: obj.itemNum
                } as UISpearMainUIArg);
            } else {
                GM.UIMgr.Open(UIEnum.UISpearMain, {
                    changetoCoat: true
                } as UISpearMainUIArg);
            }
        }, this)
    }

    getSpearIsMax() {
        let obj = {
            isMax: null,
            spearId: null,
            itemNum: null
        }
        let itemCfg = excel.Item_item[this.itemId];
        let spearSkinResCfg = excel.Spear_SkinRes[itemCfg.SearchID];
        let spearSkinCfg = excel.Spear_SpearSkin[spearSkinResCfg.SkinID];
        let hasKeys = [];
        Object.values(GM.player.spearTrainingList).forEach((value, index) => {
            if (index > 1) {
                hasKeys.push(+value);
            }
        });
        obj.isMax = hasKeys.includes(spearSkinCfg.ID + 5);
        obj.spearId = spearSkinCfg.ID;
        obj.itemNum = GM.player.bagMap.Get(this.itemId).itemNum;
        return obj
    }

    protected start(): void {
        let itemConfig = excel.Item_item[this.itemId];
        let spearResCfg = excel.Spear_SkinRes[itemConfig.SearchID];
        let spearConfig = excel.Spear_SpearSkin[spearResCfg.SkinID + 1];
        let attrConfig = excel.Attr_Attr[spearConfig.Attr[0][0]];
        Utils.setSpriteFrame(this.Icon, spearResCfg.SkinRes, SpriteType.spearAni);
        this.Name.string = spearConfig.Name;
        this.Desc.string = itemConfig.Desc;

        this.AttrName.string = attrConfig.name;
        this.AttrNum.string = attrConfig.valuetype == 1 ? `${spearConfig.Attr[0][1]}` : `${spearConfig.Attr[0][1] / 100}%`;
    }
}