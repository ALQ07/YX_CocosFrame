import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
export interface UICoreItemSuccess {
    coreId: number
    lastCoreLevelId: number;
    curCoreLevelId: number;

}
@ccclass('CoreItemSuccuss')
export class CoreItemSuccuss extends Component {
    private coreId: number;
    private lastCoreLevelRow: excel.ICore_CoreSkinLevelRow;
    private curCoreLevelRow: excel.ICore_CoreSkinLevelRow;

    //节点
    private skillSet: Node;
    private leftIcon: Node;
    private rightIcon: Node;
    private leftIconLevel: Label;
    private rightIconLevel: Label;
    private attrSet: Node;


    InitData(coreItemSuccuse: UICoreItemSuccess): void {
        this.coreId = coreItemSuccuse.coreId;
        this.lastCoreLevelRow = excel.Core_CoreSkinLevel[coreItemSuccuse.lastCoreLevelId];
        this.curCoreLevelRow = excel.Core_CoreSkinLevel[coreItemSuccuse.curCoreLevelId];
    }
    InitNode(): void {
        this.skillSet = this.node.getChildByPath("rise/skill");
        this.leftIcon = this.skillSet.getChildByPath("iconup/icon_b");
        this.rightIcon = this.skillSet.getChildByPath("iconup/icon_f");
        this.leftIconLevel = this.leftIcon.getChildByName("level").getComponent(Label);
        this.rightIconLevel = this.rightIcon.getChildByName("level").getComponent(Label);
        this.attrSet = this.node.getChildByPath("rise/attr")
    }
    Init(coreItemSuccuse: UICoreItemSuccess) {
        this.InitData(coreItemSuccuse);
        if (!coreItemSuccuse.lastCoreLevelId) {
            this.node.getChildByName("on").active = true;
            //激活
            this.InitCoreName();
            return;
        }
        //升级
        this.node.getChildByName("rise").active = true;
        this.InitNode();
        this.InitIcon();
        this.InitAttrChange();
    }
    InitCoreName(): void {
        this.node.getChildByPath("on/name").getComponent(Label).string = excel.Core_CoreSkin[this.coreId].CoreName;
    }
    //设置图片
    InitIcon(): void {
        this.SetItemIcon();
        this.SetSkillIcon();
    }
    //设置升级物品图片
    SetItemIcon(): void {

    }
    //设置技能图片以及等级
    SetSkillIcon(): void {
        this.leftIconLevel.string = this.lastCoreLevelRow.Stage.toString();
        this.rightIconLevel.string = this.curCoreLevelRow.Stage.toString();
        return;
    }
    //设置属性变化
    InitAttrChange(): void {
        let i: number = 0;
        let j: number = 0;
        for (; i < this.curCoreLevelRow.BaseAttr.length; ++i) {
            let attrNode: Node = this.attrSet.children[i];
            if (!attrNode) {
                attrNode = instantiate(this.attrSet.children[0]);
                this.attrSet.addChild(attrNode);
            }
            this.SetAttrChange(attrNode, this.lastCoreLevelRow.BaseAttr[i], this.curCoreLevelRow.BaseAttr[i]);
        }
        for (; j < this.curCoreLevelRow.SPAttr.length; ++j) {
            let attrNode: Node = this.attrSet.children[i + j];
            if (!attrNode) {
                attrNode = instantiate(this.attrSet.children[0]);
                this.attrSet.addChild(attrNode);
            }
            this.SetAttrChange(attrNode, this.lastCoreLevelRow.SPAttr[j], this.curCoreLevelRow.SPAttr[j]);
        }
    }
    //修改属性
    SetAttrChange(attrNode: Node, lastAttr: number[], afterAttr: number[]): void {
        let leftAttr: Label = attrNode.getChildByPath("attr_b").getComponent(Label);
        let rightAttr: Label = attrNode.getChildByPath("attr_f").getComponent(Label);
        //两边属性
        let leftAttrName: string = excel.Attr_Attr[lastAttr[0]].name;
        let leftAttrType: number = excel.Attr_Attr[lastAttr[0]].valuetype;
        if (leftAttrType == 1) {
            //数值类型
            leftAttr.string = leftAttrName + '+' + lastAttr[1].toString();
        } else {
            leftAttr.string = leftAttrName + '+' + (lastAttr[1] / 100).toString() + '%';
        }
        let rightAttrName: string = excel.Attr_Attr[afterAttr[0]].name;
        let rightAttrType: number = excel.Attr_Attr[afterAttr[0]].valuetype;
        if (rightAttrType == 1) {
            //数值类型
            rightAttr.string = rightAttrName + '+' + afterAttr[1].toString();
        } else {
            rightAttr.string = rightAttrName + '+' + (afterAttr[1] / 100).toString() + '%';
        }
    }
}


