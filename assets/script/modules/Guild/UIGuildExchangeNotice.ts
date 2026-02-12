import { _decorator, Button, Component, instantiate, Node } from 'cc';
import GM from '../../../GM/GM';
import { Goods } from '../Common/Item/Goods';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildExchangeNotice')
export class UIGuildExchangeNotice extends Component {
    private GetGoods: Node;
    private LoseGoods: Node;
    private CloseBtn: Node;

    private Info: {
        getId: number,
        getNum: number,
        lostIdAry: Array<number>,
        lostNum: number
    };

    protected onLoad(): void {
        this.GetGoods = this.node.getChildByPath('bg/get/Goods');
        this.LoseGoods = this.node.getChildByPath('bg/lost/Layout');
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');

        this.Info = this.node.getComponent(UIComponent).arg;
        this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);

    }

    protected start(): void {
        this.GetGoods.getComponent(Goods).init(this.Info.getId, { num: this.Info.getNum });
        this.Info.lostIdAry.forEach((id, index) => {
            let goods = this.LoseGoods.children[index];
            if (!goods) {
                goods = instantiate(this.LoseGoods.children[0]);
            }
            goods.getComponent(Goods).init(id, { num: this.Info.lostNum });
        })
    }
}   