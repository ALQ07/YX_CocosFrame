import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIAbyssSkillDescTip')
export class UIAbyssSkillDescTip extends Component {
    @property(Label) title: Label = null
    @property(Sprite) icon: Sprite = null
    @property(Label) desc: Label = null

    protected onLoad(): void {
        let attData = excel.Experience_AbyssLevelGE[this.node.getComponent(UIComponent).arg];
        this.title.string = attData.name;
        this.desc.string = attData.desc;
        Utils.setSpriteFrame(this.icon, "UI/BulletFrame/Settlement/" + attData.icon);
    }
    start() {

    }

    update(deltaTime: number) {

    }
}


