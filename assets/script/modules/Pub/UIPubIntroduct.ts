import { _decorator, Button, Component, instantiate, Label, math, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UIPubIntroduct')
export class UIPubIntroduct extends Component {
    private CloseBtn: Node;
    private Content: Node;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/close');
        this.Content = this.node.getChildByPath('bg/scrollView/view/content');
        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        let arry = Object.values(excel.Recruit_Recruit).filter(item => item.LuckyType == 3);

        arry.forEach((item, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let name = temp.getChildByPath('label1').getComponent(Label);
            let num = temp.getChildByPath('label2').getComponent(Label);

            let itemConfig = excel.Item_item[item.Reward[0][0]];

            name.string = `${itemConfig.Name}*${item.Reward[0][1]}`;
            num.string = `${item.Rate / 100}%`;

            num.color = name.color = math.color(item.TextColor);
        })
    }
}


