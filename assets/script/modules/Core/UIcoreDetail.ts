import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
export interface UISkillDetail extends UIArg {
    skillName: string;
    skillIcon: string;
    skillDetail: string;
}
@ccclass('UIcoreDetail')
export class UIcoreDetail extends Component {
    private skillName: string;
    private skillIcon: string;
    private skillDetail: string;

    private skillNameLabel: Label;
    private skillDetailLabel: Label

    protected onLoad(): void {
        this.skillName = this.node.getComponent(UIComponent).arg.skillName;
        this.skillIcon = this.node.getComponent(UIComponent).arg.skillIcon;
        this.skillDetail = this.node.getComponent(UIComponent).arg.skillDetail;

        this.skillNameLabel = this.node.getChildByPath("bg/name").getComponent(Label);
        this.skillDetailLabel = this.node.getChildByPath("bg/introduce").getComponent(Label);
    }
    start() {
        this.Show();
    }
    Show(): void {
        this.skillNameLabel.string = this.skillName;
        if (this.skillIcon) {
            Utils.setSpriteFrame(this.node.getChildByPath("bg/icon").getComponent(Sprite), this.skillIcon, SpriteType.coreIcon);
        }
        this.skillDetailLabel.string = this.skillDetail;
    }
}


