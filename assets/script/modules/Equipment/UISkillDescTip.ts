import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { UIArg } from 'db://assets/GM/UIMgr/UIMgr';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface UISkillDescTipUIArg extends UIArg {
    skillId: number,
    level: number;
}

@ccclass('UISkillDescTip')
export class UISkillDescTip extends Component {

    @property(Label) title: Label = null
    @property(Sprite) icon: Sprite = null
    @property(Label) desc: Label = null

    protected onLoad(): void {
        const { skillId, level, abyss } = this.node.getComponent(UIComponent).arg;
        let coreRow: excel.ICore_CoreRow = excel.Core_Core[skillId];
        if (level) {
            //选项卡表
            let skillRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[level + coreRow.ID - 1];
            let actionCard: excel.IActionCard_BuildRow = excel.ActionCard_Build[skillRow.UnlockEffect[0][1]];
            const title = actionCard.SkillName;
            const icon = coreRow.Res;
            const desc = actionCard.SkillDesc1;
            this.title.string = title;
            Utils.setSpriteFrame(this.icon, icon, SpriteType.coreIcon);
            this.desc.string = desc;
        } else if (abyss) {
            let attData = excel.Experience_AbyssLevelGE[abyss];
            this.title.string = attData.name;
            this.desc.string = attData.desc;
            Utils.setSpriteFrame(this.icon, "UI/BulletFrame/Settlement/" + attData.icon);
        } else {
            const title = coreRow.Name;
            const icon = coreRow.Res;
            const desc = coreRow.Detail;
            this.title.string = title;
            Utils.setSpriteFrame(this.icon, icon, SpriteType.coreIcon);
            this.desc.string = desc;
        }

    }

    update(deltaTime: number) {

    }
}


