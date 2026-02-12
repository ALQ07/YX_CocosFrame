import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('UIMechaUPDetail')
export class UIMechaUPDetail extends Component {
    private CloseBtn: Node;
    private Content: Node;

    private MeshaId: number;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');

        this.MeshaId = this.node.getComponent(UIComponent).arg;
        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    }

    protected start(): void {
        let starConfig = excel.Mecha_MechaStarLevel[this.MeshaId + 10];
        starConfig.Skill.forEach((id, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let starNum = temp.getChildByPath('level').getComponent(Label);
            let desc = temp.getChildByPath('detail').getComponent(Label);
            let stars = temp.getChildByPath('starGroup');

            let star = index + 1;
            starNum.string = `${star}阶`;
            let skillConfig = excel.Mecha_MechaSkill[id];
            if (skillConfig.SkillValue1.length > 0) {
                desc.string = skillConfig.SkillDesc.replace('%d', `${skillConfig.SkillValue1[1] / 100}%`);
            } else {
                desc.string = skillConfig.SkillDesc;
            }
            stars.children.forEach((item, index) => {
                let on = item.getChildByPath('on');
                let secOn = item.getChildByPath('secOn');

                on.active = star <= 5 && (index + 1) <= star;
                secOn.active = star > 5 && (index + 1) <= (star % 5 == 0 ? 5 : star % 5);
            })
        })
    }
}