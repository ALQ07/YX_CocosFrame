import { _decorator, Component, instantiate, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UILevelRewardShow')
export class UILevelRewardShow extends Component {
    private Bg: Node;
    private Content: Node;

    protected onLoad(): void {
        this.Bg = this.node.getChildByPath('detail');
        this.Content = this.node.getChildByPath('detail/itemGroup/Layout');
    }

    protected start(): void {
        let arg = this.node.getComponent(UIComponent).arg;
        arg.reward.forEach((item, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            temp.getComponent(Goods).init(item[0], { num: item[1] });
        })

        this.Bg.setWorldPosition(arg.pos);
    }
}