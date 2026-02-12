import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { ShopItem } from '../Common/Item/ShopItem';
const { ccclass, property } = _decorator;

@ccclass('UIZhongMoShop')
export class UIZhongMoShop extends Component {
    private closeBtn: Node = null;
    private CommonContent: Node = null;
    private Coin1Label: Label = null;
    private Coin2Label: Label = null;
    private Coin3Label: Label = null;

    private Select: number = 5;  //对应商店表5:终末商店
    protected onLoad(): void {
        this.initNode()
        this.initEvent()
    }

    initNode() {
        this.closeBtn = this.node.getChildByPath('bg/btn_close')
        this.CommonContent = this.node.getChildByPath('bg/Common/view/content')
        this.Coin1Label = this.node.getChildByPath('CoinBox/coin1/num').getComponent(Label);
        this.Coin2Label = this.node.getChildByPath('CoinBox/coin2/num').getComponent(Label);
        this.Coin3Label = this.node.getChildByPath('CoinBox/coin3/num').getComponent(Label);
        Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin1/icon'), excel.Item_item[1011].Icon, SpriteType.icon);
        // Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin2/icon'), excel.Item_item[1002].Icon, SpriteType.icon);
        // Utils.setSpriteFrame(this.node.getChildByPath('CoinBox/coin3/icon'), excel.Item_item[1005].Icon, SpriteType.icon);
    }

    initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this)
        GM.EventMgr.Listen(['player.bagMap.*.itemNum', 'player.bagMap.*'], () => this.updateCoin(), this);
        GM.EventMgr.Listen([11102], () => this.updateShopUI(), this);
    }

    updateCoin() {
        this.Coin1Label.string = GM.player.bagMap.Get(1011).itemNum.toString();
        // this.Coin2Label.string = GM.player.bagMap.Get(1002).itemNum.toString();
        // this.Coin3Label.string = GM.player.bagMap.Get(1005).itemNum.toString();
    }

    start() {
        this.updateShopUI();
    }

    private updateShopUI() {
        const mallSystem = GM.player.mallSystem;
        const { ListNode, ShopData } = this.getStateData();

        for (let i = 0; i < ShopData.length; i++) {
            let config = ShopData[i];
            let temp = ListNode.children[i];
            if (!temp) {
                temp = instantiate(ListNode.children[0]);
                temp.parent = ListNode;
            }
            let buyTimes = mallSystem?.mallInfo.Get(config.ID)?.Purchased || 0;
            temp.getComponent(ShopItem).init(config.ID, buyTimes);
        }

        this.updateCoin();
    }

    getStateData() {
        let ListNode: Node;
        let ShopData: excel.IShop_shopRow[];
        switch (this.Select) {
            case 5:
                ListNode = this.CommonContent
                ShopData = Utils.getShopArray(5);
                break;
        }
        return { ListNode, ShopData }
    }

    update(deltaTime: number) {

    }
}


