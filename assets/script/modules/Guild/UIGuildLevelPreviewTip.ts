import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
/**等级预览弹窗界面 */
@ccclass('UIGuildLevelPreviewTip')
export class UIGuildLevelPreviewTip extends Component {
    private contentNode: Node = null;

    protected onLoad(): void {
        this.contentNode = this.node.getChildByPath('bg/ScrollView/view/content');
    }


    start() {
        this.showUI();
    }

    update(deltaTime: number) { }

    showUI() {
        this.contentNode.children.forEach(item => item.active = false);
        Object.values(excel.Alliance_AllianceHall).forEach((info, index) => {
            if (index == 0) {
                return;
            }
            let item = this.contentNode.children[index];
            if (!item) {
                item = instantiate(this.contentNode.children[0]);
                item.parent = this.contentNode;
            }
            item.active = true;
            item.getChildByPath('level').getComponent(Label).string = '等级' + info.HallLV;
            item.getChildByPath('Layout/attr1').getComponent(Label).string = '军团人数上限+' + (info.MemberNums - excel.Alliance_AllianceHall[index].MemberNums);

            let Attr2 = item.getChildByPath('Layout/attr2').getComponent(Label);
            if (info.LevelDesc) {
                Attr2.node.active = true;
                Attr2.string = info.LevelDesc;
            } else {
                Attr2.node.active = false;
            }

            // let hasAttr2 = false;
            // if (hasAttr2) {
            //     item.getChildByPath('Layout/attr2').getComponent(Label).string = '解锁每日一刀';//表数据暂时没配
            // }
        });
    }
}


