import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
export interface UIPlayerSkinItemSuccess {
    PlayerSkinId: number
    lastPlayerSkinLevelId: number;
    curPlayerSkinLevelId: number;

}
@ccclass('PlayerSkinRiseSuccess')
export class PlayerSkinRiseSuccess extends Component {
    private PlayerSkinId: number;
    private lastPlayerSkinLevelRow: excel.ISkin_SkinLevelRow;
    private curPlayerSkinLevelRow: excel.ISkin_SkinLevelRow;

    //节点
    private skillSet: Node;
    private leftIcon: Node;
    private rightIcon: Node;
    private leftIconLevel: Label;
    private rightIconLevel: Label;
    private attrSet: Node;


    InitData(playerSkinItemSuccuse: UIPlayerSkinItemSuccess): void {
        this.PlayerSkinId = playerSkinItemSuccuse.PlayerSkinId;
        this.lastPlayerSkinLevelRow = excel.Skin_SkinLevel[playerSkinItemSuccuse.lastPlayerSkinLevelId];
        this.curPlayerSkinLevelRow = excel.Skin_SkinLevel[playerSkinItemSuccuse.curPlayerSkinLevelId];
    }
    InitNode(): void {
        this.skillSet = this.node.getChildByPath("rise/skill");
        this.leftIcon = this.skillSet.getChildByPath("iconup/icon_b");
        this.rightIcon = this.skillSet.getChildByPath("iconup/icon_f");
        this.leftIconLevel = this.leftIcon.getChildByName("level").getComponent(Label);
        this.rightIconLevel = this.rightIcon.getChildByName("level").getComponent(Label);
        this.attrSet = this.node.getChildByPath("rise/attr")
    }
    Init(coreItemSuccuse: UIPlayerSkinItemSuccess) {
        this.InitData(coreItemSuccuse);
        if (!coreItemSuccuse.lastPlayerSkinLevelId) {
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
        this.node.getChildByPath("on/name").getComponent(Label).string = excel.Skin_Skin[this.PlayerSkinId].SkinName;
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
        this.leftIconLevel.string = this.lastPlayerSkinLevelRow.Stage.toString();
        this.rightIconLevel.string = this.curPlayerSkinLevelRow.Stage.toString();
        return;
    }
    //设置属性变化
    InitAttrChange(): void {
        let i: number = 0;
        let j: number = 0;
        for (; i < this.lastPlayerSkinLevelRow.BaseAttr.length; ++i) {
            let attrNode: Node = this.attrSet.children[i];
            if (!attrNode) {
                attrNode = instantiate(this.attrSet.children[0]);
                this.attrSet.addChild(attrNode);
            }
            this.SetAttrChange(attrNode, this.lastPlayerSkinLevelRow.BaseAttr[i], this.curPlayerSkinLevelRow.BaseAttr[i]);
        }
        // for (; j < this.curCoreLevelRow.BaseAttr.length; ++j) {
        //     let attrNode: Node = this.attrSet.children[i + j];
        //     if (!attrNode) {
        //         attrNode = instantiate(this.attrSet.children[0]);
        //         this.attrSet.addChild(attrNode);
        //     }
        //     this.SetAttrChange(attrNode, this.lastCoreLevelRow.SPAttr[j], this.curCoreLevelRow.SPAttr[j]);
        // }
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


