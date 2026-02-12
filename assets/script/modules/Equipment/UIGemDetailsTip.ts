import { _decorator, color, Component, Label, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface IGemTip extends UIArg {
    goodId: number,
    num: number,
    gemId: number,
    position: number
}

@ccclass('UIGemDetailsTip')
export class UIGemDetailsTip extends Component {
    private bgSpr: Sprite = null;
    private gemBgSpr: Sprite = null;
    private gemIconSpr: Sprite = null;
    private embedPosIconSpr: Sprite = null;

    private gemNameLab: Label = null;
    private embedPosName: Label = null;
    private numLab: Label = null;
    private quailtySprite: Sprite = null;  //可能替换成图片显示
    private gemSkillDesc: Label = null;

    protected onLoad(): void {
        this.initNode();
        let arg = this.node.getComponent(UIComponent).arg;
        this.showUI(arg.goodId, arg.num, arg.gemId, arg.position);
    }
    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();

        //  this.bgSpr = utils.getObj('Gem_details/Top/bg', this.node, Sprite);
        this.gemBgSpr = utils.getObj('Gem_details/Top/icon/Box', this.node, Sprite);
        this.gemIconSpr = utils.getObj('Gem_details/Top/icon/Icon', this.node, Sprite);
        this.embedPosIconSpr = utils.getObj('Gem_details/Top/type/Icon', this.node, Sprite);
        this.gemNameLab = utils.getObj('Gem_details/Top/Name/rd_label_type', this.node, Label);
        this.embedPosName = utils.getObj('Gem_details/Top/type/rd_label_type', this.node, Label);
        this.numLab = utils.getObj('Gem_details/Top/amount/numLab', this.node, Label);
        this.quailtySprite = utils.getObj('Gem_details/Top/quailty/quailty', this.node, Sprite);
        this.gemSkillDesc = utils.getObj('Gem_details/effect/effectLayout/Layout/label', this.node, Label);
    }

    showUI(goodId: number, num: number, gemId: number, postion: number) {
        let attrData = excel.Gem_GemSkill[gemId];
        this.showTopUI(goodId, num, postion);
        this.showAttrUI(excel.Gem_Gem[gemId]);
    }

    showTopUI(goodId: number, num: number, position: number) {
        let itemInfo = Utils.getItemInfo(goodId);
        let qualityInfo = Utils.getQualityInfo(itemInfo.Item_id);
        let positionInfo = Utils.getPositionInfo(position);
        this.gemNameLab.string = positionInfo.name + '·' + itemInfo.Name;
        this.embedPosName.string = positionInfo.name;
        // this.quailtyName.string = qualityInfo.Name;
        // this.quailtyName.color = color(qualityInfo.QualityColor);
        this.numLab.string = `${num}`;
        // Utils.setSpriteFrame(this.bgSpr, qualityInfo.QualityBg, SpriteType.quaility);
        Utils.setSpriteFrame(this.gemBgSpr, qualityInfo.QualityBg, SpriteType.quaility);
        Utils.setSpriteFrame(this.quailtySprite, qualityInfo.QualityString, SpriteType.quaility);
        Utils.setSpriteFrame(this.node.getChildByPath('Gem_details/Top/icon/Box').getComponent(Sprite), qualityInfo.QualityFrame, SpriteType.quaility);
        Utils.setSpriteFrame(this.node.getChildByPath('Gem_details').getComponent(Sprite), qualityInfo.QualityDiFrame, SpriteType.quaility);

        Utils.setSpriteFrame(this.gemIconSpr, itemInfo.Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.embedPosIconSpr, positionInfo.path);
    }

    showAttrUI(cfg: excel.IGem_GemRow) {
        if (!cfg) return;
        const attrs = cfg.Gem_Attr;
        let desc = cfg.GemDesc;
        let index = 0;
        desc = desc.replace(/%d/g, () => {
            let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
            let replaceValue: string = "";
            if (attr.IsTime) {
                replaceValue = (attrs[index][1] / attr.IsTime).toString();
            } else {
                replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
            }
            index++;
            return replaceValue;
        })

        this.gemSkillDesc.string = desc;
    }
}


