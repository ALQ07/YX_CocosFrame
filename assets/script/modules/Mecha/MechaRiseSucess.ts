import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface UIMechaRiseSuccess {
    mechaId: number;
    nowMechaStarId: number;
    lastMechaStarId: number;
}
@ccclass('MechaRiseSucess')
export class MechaRiseSucess extends Component {
    private Icon: Node;
    private Rise: Node;
    private AttrContent: Node;
    private SkillName: Label;
    private SkillDesc: Label;
    private On: Node;
    private Nmae: Label;

    public Init(data: UIMechaRiseSuccess) {
        this.Icon = this.node.getChildByPath('image');
        this.Rise = this.node.getChildByPath('rise');
        this.AttrContent = this.node.getChildByPath('rise/attr/ScrollView/view/content');
        this.SkillName = this.node.getChildByPath('rise/skill/name').getComponent(Label);
        this.SkillDesc = this.node.getChildByPath('rise/skill/desc').getComponent(Label);
        this.On = this.node.getChildByPath('on')
        this.Nmae = this.node.getChildByPath('on/name').getComponent(Label);

        let mechaConfig = excel.Mecha_Mecha[data.mechaId];
        let nowStarConfig = excel.Mecha_MechaStarLevel[data.nowMechaStarId];
        let lastStarConfig = excel.Mecha_MechaStarLevel[data.lastMechaStarId];

        Utils.setSpriteFrame(this.Icon, mechaConfig.ResModel);

        if (data.lastMechaStarId) {
            this.Rise.active = true;
            this.On.active = false;

            this.AttrContent.children.forEach(item => item.active = false);
            lastStarConfig.MechaAttr.forEach((item, index) => {
                let temp = this.AttrContent.children[index];
                if (!temp) {
                    temp = instantiate(this.AttrContent.children[0]);
                    temp.parent = this.AttrContent;
                }
                temp.active = true;

                let attrConfig = excel.Attr_Attr[item[0]];
                temp.children[0].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
                temp.children[2].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
                if (index == 0) {
                    temp.children[0].getChildByPath('num').getComponent(Label).string = `+${item[1]}秒`;
                    temp.children[2].getChildByPath('num').getComponent(Label).string = `+${nowStarConfig?.MechaAttr[index][1] || 0}秒`;
                } else {
                    temp.children[0].getChildByPath('num').getComponent(Label).string = item[1] + '';
                    temp.children[2].getChildByPath('num').getComponent(Label).string = (nowStarConfig?.MechaAttr[index][1] || 0) + '';
                }
            })

            let skillConfig = excel.Mecha_MechaSkill[nowStarConfig.Skill[nowStarConfig.Skill.length - 1]];
            this.SkillName.string = skillConfig.Name;
            this.SkillDesc.string = skillConfig.SkillDesc;
        } else {
            this.Rise.active = false;
            this.On.active = true;
            this.Nmae.string = mechaConfig.Name;
        }
    }
}


