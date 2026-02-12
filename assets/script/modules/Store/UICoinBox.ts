import { _decorator, Button, Component, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UICoinBox')
export class UICoinBox extends Component {
    private currencyLabel: Label;
    private normalKeyLabel: Label;
    private rareKeyLabel: Label;
    protected onLoad(): void {
        this.currencyLabel = this.node.getChildByPath("coin1/icon/num").getComponent(Label);
        this.normalKeyLabel = this.node.getChildByPath("coin2/icon/num").getComponent(Label);
        this.rareKeyLabel = this.node.getChildByPath("coin3/icon/num").getComponent(Label);
    }
    start() {
        let currency: number = GM.player.bagMap[1001] ? GM.player.bagMap[1001].itemNum : 0;
        let normalKey: number = GM.player.bagMap[2020] ? GM.player.bagMap[2020].itemNum : 0;
        let rareKey: number = GM.player.bagMap[2021] ? GM.player.bagMap[2021].itemNum : 0;
        this.currencyLabel.string = currency.toString();
        this.normalKeyLabel.string = normalKey.toString();
        this.rareKeyLabel.string = rareKey.toString();
        this.ListenItemChange();
        this.InitButtonClick();
    }
    /**监听道具变化 */
    ListenItemChange(): void {
        GM.EventMgr.Listen(["player.bagMap.1001.itemNum"], () => {
            this.currencyLabel.string = GM.player.bagMap[1001].itemNum.toString();
        }, this)
        GM.EventMgr.Listen(["player.bagMap.2020.itemNum"], () => {
            this.normalKeyLabel.string = GM.player.bagMap[2020].itemNum.toString();
        }, this)
        GM.EventMgr.Listen(["player.bagMap.2021.itemNum"], () => {
            this.rareKeyLabel.string = GM.player.bagMap[2021].itemNum.toString();
        }, this)
    }
    InitButtonClick(): void {
        this.node.getChildByPath("coin1").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIDiamondShop);
        })
    }
    update(deltaTime: number) {

    }
}


