import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { pb } from '../../../GM/Protobuf/pb';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIPubNotice')
export class UIPubNotice extends Component {
    private CloseBtn: Node;
    private Content: Node;
    private No: Node;

    private Data: pb.SCRecruitReward;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/close');
        this.Content = this.node.getChildByPath('bg/scrollView/view/content');
        this.No = this.node.getChildByPath('bg/NO');

        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
        this.Data = this.node.getComponent(UIComponent).arg;
    }

    protected start(): void {
        this.updateUI();
    }

    private updateUI() {
        if (this.Data.rewardInfo.length == 0) {
            this.No.active = true;
            this.Content.children.forEach(item => item.active = false);
        } else {
            this.No.active = false;
            this.Data.rewardInfo.forEach((item, index) => {
                let temp = this.Content.children[index];
                if (!temp) {
                    temp = instantiate(this.Content.children[0]);
                    temp.parent = this.Content;
                }

                let name = temp.getChildByPath('label1').getComponent(Label);
                let num = temp.getChildByPath('label2').getComponent(Label);

                let itemConfig = excel.Item_item[item.itemId];

                name.string = item.name;
                num.string = `${itemConfig.Name}X${item.num}`;
            })
        }
    }
}


