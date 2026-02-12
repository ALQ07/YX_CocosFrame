import { _decorator, Button, Component, Label, Node, UITransform } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UIEnemyTip')
export class UIEnemyTip extends Component {
    private Name: Label;
    private Desc: Label;

    private EnemyId: number;
    private bg2: Node;

    protected onLoad(): void {
        this.Name = this.node.getChildByPath('bg/TitleBg/name').getComponent(Label);
        this.Desc = this.node.getChildByPath('bg/desc').getComponent(Label);
        this.bg2 = this.node.getChildByPath('bg2');

        this.EnemyId = this.node.getComponent(UIComponent).arg.EnemyId;
        let pos = this.node.getComponent(UIComponent).arg.pos;
        if (pos) {
            this.node.setPosition(this.node.getComponent(UITransform).convertToNodeSpaceAR(pos));
        }
        this.bg2.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })

    }

    protected start(): void {
        let enemyConfig = excel.Monster_Monster[this.EnemyId];
        this.Name.string = enemyConfig.MonsterName;
        this.Desc.string = enemyConfig.MonsterDescribe;
    }
}