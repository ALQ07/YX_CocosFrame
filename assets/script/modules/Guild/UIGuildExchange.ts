import { _decorator, Button, Component, instantiate, Node } from 'cc';
import GM from '../../../GM/GM';
import { PB_t_GuildExchangeInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GuildExchangeInfo';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIGuildExchange')
export class UIGuildExchange extends Component {
    private CloseBtn: Node;
    private WantItem: Node;
    private SelectItems: Node;
    private CancelBtn: Node;
    private ExchangeBtn: Node;

    private GetId: number = 0;
    private NeedNum: number = 0;
    private SelectId: number = 0;
    private ExchangeUUID: number;
    private Info: PB_t_GuildExchangeInfo

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.WantItem = this.node.getChildByPath('bg/di/Goods');
        this.SelectItems = this.node.getChildByPath('bg/list');
        this.CancelBtn = this.node.getChildByPath('bg/btn_chanel');
        this.ExchangeBtn = this.node.getChildByPath('bg/btn_exchage');


        this.ExchangeUUID = this.node.getComponent(UIComponent).arg as number;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.CancelBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.ExchangeBtn.on(Button.EventType.CLICK, this.exchangeClick, this);
        //GM.EventMgr.Listen([11227], () => this.updateUI(), this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    exchangeClick() {
        if (this.SelectId == 0) {
            Utils.ShowTip('请选择交换手册')
            return;
        }

        let haveNum = GM.player.bagMap.Get(this.GetId)?.itemNum as number || 0;
        if (haveNum < this.NeedNum) {
            Utils.ShowTip('交换手册数量不足')
            return;
        }

        GM.Network.SendMsg(11227, { uuid: this.ExchangeUUID, itemId: this.SelectId }, (proto, data) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIGuildExchangeNotice, { getId: this.SelectId, lostIdAry: [this.GetId], getNum: this.NeedNum, lostNum: this.NeedNum } as any);
                this.closeBtnClick();
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.Info = GM.player.guildSystem.exchangeMap.Get(this.ExchangeUUID);
        this.Info.wantItemMap.ForEach((key, value) => {
            this.WantItem.getComponent(Goods).init(value.itemId, { num: value.itemNum });
            this.GetId = value.itemId;
            this.NeedNum = value.itemNum;
            return true;
        })

        let index = 0;
        this.Info.offerItemMap.ForEach((key, value) => {
            let temp = this.SelectItems.children[index++];
            if (!temp) {
                temp = instantiate(this.SelectItems.children[0]);
                temp.parent = this.SelectItems;
            }

            let goods = temp.getChildByPath('Goods');
            let select = temp.getChildByPath('select');

            select.active = false;
            goods.getComponent(Goods).init(value.itemId, { num: value.itemNum, showMask: value.status == 1 });

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                if (value.status == 1) {
                    Utils.ShowTip('该手册已进行交易');
                    return;
                }
                this.SelectId = value.itemId;
                this.SelectItems.children.forEach(item => item.getChildByPath('select').active = false);
                select.active = true;
            }, this);
            return true;
        })
    }
}