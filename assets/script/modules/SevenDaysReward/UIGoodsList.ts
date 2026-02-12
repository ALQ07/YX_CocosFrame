import { _decorator, Component, instantiate, Label, math, Node, Sprite, UITransform, v3 } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { pb } from '../../../GM/Protobuf/pb';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIGoodsList')
export class UIGoodsList extends Component {
    private Content: Node;
    private Layout: Node;
    private arg: any;

    private Data: excel.ISevenDaysReward_ActiveRow;


    protected onLoad(): void {
        this.Layout = this.node.getChildByPath('bg/Layout');
        this.Content = this.node.getChildByPath('bg');

        this.arg = this.node.getComponent(UIComponent).arg;
        this.Data = this.node.getComponent(UIComponent).arg.info;
    }

    start() {
        for (let i = 0; i < this.Data.reward.length; i++) {
            let temp2 = this.Layout.children[i];
            if (!temp2) {
                temp2 = instantiate(this.Layout.children[0]);
                temp2.parent = this.Layout;
            }
            temp2.getComponent(Goods).init(this.Data.reward[i][0], { num: this.Data.reward[i][1] });
        }
        const parent = this.node.getComponent(UITransform).contentSize;
        const size = this.Content.getComponent(UITransform).contentSize;
        const x = Math.min(Math.max(this.arg.pos.x, size.width / 2), parent.width - size.width / 2);
        let y = this.arg.pos.y + this.arg.size.height / 2 * this.arg.scale.y + size.height / 2;
        if (parent.height - this.arg.size.height / 2 * this.arg.scale.y - size.height / 2 < this.arg.pos.y + this.arg.size.height / 2 + size.height / 2) {
            y = this.arg.pos.y - this.arg.size.height / 2 - size.height / 2;
        }
        this.Content.position = this.node.getComponent(UITransform).convertToNodeSpaceAR(v3(x, y, 0));
    }
}

