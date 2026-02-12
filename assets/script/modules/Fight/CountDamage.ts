import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { eMessageType } from '../Chat/UIChatParticulars';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
const { ccclass, property } = _decorator;

@ccclass('CountDamage')
export class CountDamage extends Component {
    @property(Node)
    damageView: Node = null;
    private damageContent: Node;
    private primNode: Node;

    private damageNode: { damage: number, skillId: number }[] = [];
    start() {
        this.damageContent = this.damageView.getChildByPath('view/content');
        this.primNode = instantiate(this.damageContent.children[0]);
        this.damageContent.removeAllChildren();
        this.node.on(Button.EventType.CLICK, () => {
            this.damageView.active = !this.damageView.active;
        })
        this.node.parent.getChildByName("ChatBtn")?.on(Button.EventType.CLICK, () => {
            let data: ShowTabData = {
                titleNames: ['私聊'],
                tabNames: ['私聊'],
                views: [UIEnum.UIChatParticulars],
                defaultSelectTabIndex: 0,
                otherData: { messageType: eMessageType.Share }
            };
            GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
        })
    }

    update(deltaTime: number) {
        if (this.damageView.active) {
            //显示才更新
            let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
            let damage: { damage: number, skillId: number }[] = []
            let allDamage: number = 0;
            Object.entries(map).forEach(([key, value]) => {
                damage.push({ damage: value, skillId: Number(key) });
                allDamage += value;
            })
            damage.sort((a, b) => {
                return b.damage - a.damage;
            })
            for (let i = 0; i < damage.length; i++) {
                let damageNode: Node = this.damageContent.children[i];
                if (!damageNode) {
                    damageNode = instantiate(this.primNode);
                    this.damageContent.addChild(damageNode);
                }
                if (damage[i].skillId == 0) {
                    //其他伤害
                    damageNode.getChildByName('name').getComponent(Label).string = "其他伤害"
                    damageNode.getChildByName('baifengbi').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
                    damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = damage[i].damage / allDamage;
                    continue;
                }
                damageNode.getChildByName('name').getComponent(Label).string = excel.Core_Core[damage[i].skillId].Name;
                damageNode.getChildByName('baifengbi').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
                damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = damage[i].damage / allDamage;
            }
        }
    }
}


