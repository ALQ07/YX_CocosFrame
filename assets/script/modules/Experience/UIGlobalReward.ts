import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIGlobalReward')
export class UIGlobalReward extends Component {
    private closeBtn: Node;
    private listNode: Node;
    private itemNode: Node;
    private goodsNode: Node;


    protected onLoad(): void {
        this.closeBtn = this.node.getChildByPath('bg/btn_close');
        this.listNode = this.node.getChildByPath('bg/ScrollView/view/content');
        this.itemNode = this.node.getChildByPath('bg/ScrollView/view/content/obj');
        this.goodsNode = this.node.getChildByPath('bg/ScrollView/view/content/obj/goodPos/Goods');
    }
    start() {
        this.closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        });
        this.listNode.removeAllChildren();
        Object.values(excel.GlobalRescue_GlobalRescue).forEach((item, index) => {
            let node = instantiate(this.itemNode);
            node.getChildByPath("level").getComponent(Label).string = item.Level.toString() + "级";
            node.getChildByPath("chengjiudian/tips").getComponent(Label).string = item.NeedExp.toString();
            let goodsListNode = node.getChildByPath("goodPos");
            goodsListNode.removeAllChildren();
            item.Reward.forEach((item) => {
                let goods = instantiate(this.goodsNode);
                goods.getComponent(Goods).init(item[0], { num: item[1] });
                goodsListNode.addChild(goods);
            });
            this.listNode.addChild(node);
        });

    }

    update(deltaTime: number) {

    }
}


