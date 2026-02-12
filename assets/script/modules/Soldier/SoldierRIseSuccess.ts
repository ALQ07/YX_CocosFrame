import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UISkillDetail } from '../Core/UIcoreDetail';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UISkillDescTipUIArg } from '../Equipment/UISkillDescTip';
const { ccclass, property } = _decorator;
export interface UISoldierItemSuccess {
    soldierId: number
    lastSoldierLevelId: number;
    curSoldierLevelId: number;

}
@ccclass('SoldierRIseSuccess')
export class SoldierRIseSuccess extends Component {
    private soldierId: number;
    private lastSoldierRiseRow: excel.ISoldier_SoldierQuityRow;
    private curSoldierRiseRow: excel.ISoldier_SoldierQuityRow;

    private attrChangeNodeSet: Node;
    private attrChangeNode;
    private attrChangeStr: string;
    private attrInheritSet: Node;
    private attrInheritNode: Node;
    private attrInheritStr: string;
    Init(soldierItemSuccess: UISoldierItemSuccess): void {
        this.InitData(soldierItemSuccess);
        if (!soldierItemSuccess.lastSoldierLevelId) {
            //激活
            this.node.getChildByName("on").active = true;
            this.SetSoldierName();
            this.SetSkill(this.curSoldierRiseRow, "on/ScrollView/view/content");
            return;
        }
        //升级
        this.InitNode();
        this.node.getChildByName("rise").active = true;
        this.InitAttrChange();
        this.InitInheritChange();
        this.SetSkill(this.curSoldierRiseRow, "rise/skill/ScrollView/view/content");
    }
    //设置激活时的名称
    InitData(soldierItemSuccess: UISoldierItemSuccess): void {
        this.soldierId = soldierItemSuccess.soldierId;
        this.lastSoldierRiseRow = excel.Soldier_SoldierQuity[soldierItemSuccess.lastSoldierLevelId];
        this.curSoldierRiseRow = excel.Soldier_SoldierQuity[soldierItemSuccess.curSoldierLevelId];

    }
    InitNode(): void {
        this.attrChangeNodeSet = this.node.getChildByPath("rise/attr1");
        this.attrInheritSet = this.node.getChildByPath("rise/attr2/attrSet");
        this.attrChangeNode = this.attrChangeNodeSet.getChildByName("attrup");
        this.attrInheritNode = this.attrInheritSet.getChildByName("attrup");
        this.attrChangeStr = this.attrChangeNode.getChildByName("attr_b").getComponent(Label).string;
        this.attrInheritStr = this.attrInheritNode.getChildByName("attr_b").getComponent(Label).string;
    }
    SetSoldierName(): void {
        let nameLabel: Label = this.node.getChildByPath("on/name").getComponent(Label);
        nameLabel.string = excel.Soldier_Soldier[this.soldierId].Name;
    }
    //属性变化
    InitAttrChange(): void {
        for (let i = 0; i < this.curSoldierRiseRow.PlayerAttr.length; ++i) {
            let attrNode: Node = this.attrChangeNodeSet.children[i];
            if (!attrNode) {
                attrNode = instantiate(this.attrChangeNode);
                attrNode.setParent(this.attrChangeNodeSet);
            }
            this.SetAttr(attrNode, this.lastSoldierRiseRow.PlayerAttr[i], this.curSoldierRiseRow.PlayerAttr[i], this.attrChangeStr);
        }
    }
    //设置属性
    SetAttr(attrNode: Node, leftAttr: number[], rightAttr: number[], str: string, dispose: boolean = false): void {
        let leftAttrLabel: Label = attrNode.getChildByName("attr_b").getComponent(Label);
        let rightAttrLabel: Label = attrNode.getChildByName("attr_f").getComponent(Label);
        if (leftAttr == null) {
            leftAttr = [rightAttr[0], 0];
        }
        let leftAttrName: string = excel.Attr_Attr[leftAttr[0]].name;
        let leftAttrType: number = excel.Attr_Attr[leftAttr[0]].valuetype;
        if (leftAttrType == 1) {
            //数值类型
            leftAttrLabel.string = leftAttrName + '+' + leftAttr[1].toString();
        } else {
            leftAttrLabel.string = leftAttrName + '+' + (leftAttr[1] / 100).toString() + '%';
        }
        let rightAttrName: string = excel.Attr_Attr[rightAttr[0]].name;
        let rightAttrType: number = excel.Attr_Attr[rightAttr[0]].valuetype;
        if (rightAttrType == 1) {
            //数值类型
            rightAttrLabel.string = rightAttrName + '+' + rightAttr[1].toString();
        } else {
            rightAttrLabel.string = rightAttrName + '+' + (rightAttr[1] / 100).toString() + '%';
        }
    }
    //继承属性
    InitInheritChange(): void {
        for (let i = 0; i < this.curSoldierRiseRow.InheritAtk.length; ++i) {
            let attrNode: Node = this.attrInheritSet.children[i];
            if (!attrNode) {
                attrNode = instantiate(this.attrInheritNode);
                attrNode.setParent(this.attrInheritSet);
            }
            this.SetAttr(attrNode, this.lastSoldierRiseRow.InheritAtk[i], this.curSoldierRiseRow.InheritAtk[i], this.attrInheritStr, true);
        }
    }
    //设置技能
    SetSkill(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow, path: string): void {
        let skillSet: Node = this.node.getChildByPath(path);
        let skillId: number = curSoldierQuailityRow.Skill[0];
        for (let i = 0; i < skillSet.children.length; ++i) {
            let skillDetail: excel.ISoldier_SoldierSkillRow = excel.Soldier_SoldierSkill[skillId + i];
            let skill: Node = skillSet.children[i];
            if (curSoldierQuailityRow.Skill[i]) {
                //存在该技能
                skill.getChildByName("zhezhao").active = false;
            }
            skill.on(Button.EventType.CLICK, () => {
                // GM.UIMgr.Open(UIEnum.UICoreDetail, {
                //     skillName: skillDetail.SkillName,
                //     skillDetail: skillDetail.SkillDesc
                // } as UISkillDetail)
                GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: skillDetail.ID } as UISkillDescTipUIArg)

            })
        }
    }

}


