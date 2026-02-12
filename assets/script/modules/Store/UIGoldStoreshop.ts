import { _decorator, Component, Label, Node, ProgressBar, RichText } from 'cc';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UIGoldStoreshop')
export class UIGoldStoreshop extends Component {
    @property(Node) private closeBtn: Node = null;
    @property(Node) private itemGroup: Node = null;
    @property(Label) private vipNumLab: Label = null;
    @property(Label) private progressLab: Label = null;
    @property(RichText) private vipTipRichText: RichText = null;
    @property(Node) private privilegeNode: Node = null;
    @property(ProgressBar) private spendMoneyPro: ProgressBar = null;

    private _progressFormat: string = null;
    protected onLoad(): void {
        // if (excel.Fuction_function[27].Delivery == 0) {
        //     Utils.ShowTip('功能暂未开放');
        //     GM.UIMgr.Close(this.node);
        //     return
        // } 
        // this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this)
        this.initNode();
        this._progressFormat = this.vipTipRichText.string;
        this.showUI();
    }

    initNode() {
        //   this.privilegeNode.on(Node.EventType.TOUCH_END, () => {     //打开特权界面
        //GM.UIMgr.Open(UIEnum.UIGoldStorePrivilege);
        //  }, this);
    }

    showUI() {
        let keys //= Object.keys(excel.Recharge_Goldshop);
        this.itemGroup.children.forEach((item: Node, index: number) => {
            let buyNode: Node = item.getChildByPath('button');
            let buyStrLab: Label = item.getChildByPath('button/layout/rd_recharge').getComponent(Label);
            //let giveNumLab: Label = item.getChildByPath('icon_give/Label').getComponent(Label);
            let giveNumLab: Label = item.getChildByPath('bg-001/tab/Label').getComponent(Label);
            let rewardLab: Label = item.getChildByPath('bg-001/rd_amount').getComponent(Label);

            let goldData// = excel.Recharge_Goldshop[keys[index]];
            buyStrLab.string = `${goldData.num}元`;
            giveNumLab.string = `赠送${goldData.Gift}`;
            rewardLab.string = `${goldData.RewardNum}${goldData.Name}`;

            this.initBtnClickHandler(buyNode, () => {
                //去购买
                let goodId: number = +keys[index];
                GM.Network.SendMsg(13400, { id: goodId }, (proto: number, data: any) => {
                    if (data && data.code == 0) {
                        this.showUI();
                    }
                }, this);
            })
        });

        this.showVipUI(this.vipNumLab, this.vipTipRichText, this.spendMoneyPro);
    }

    showVipUI(vipNumLab: Label, vipTipLab: RichText, spendMoneyPro: ProgressBar) {
        let vipLevel = GM.player.playerInfo.vip;
        let nextVipData //= excel.Recharge_Vip[vipLevel + 1];
        let spendMoney //= GM.player.rechargeSystem.TotalRecharge;

        vipNumLab.string = `vip${vipLevel}`;
        if (nextVipData) {
            let needMoney = nextVipData.ChargeNum - spendMoney;
            vipTipLab.node.active = true;
            //vipTipLab.string = `再充值${needMoney}元，即可成为VIP${nextVipData.ID}`;
            vipTipLab.string = this._progressFormat.replace('%d', needMoney + '').replace('%s', 'VIP' + nextVipData.ID);
            spendMoneyPro.progress = spendMoney / nextVipData.ChargeNum;
            this.progressLab.string = `${spendMoney}/${nextVipData.ChargeNum}`;
        } else {
            vipTipLab.node.active = false;
            spendMoneyPro.progress = 1;
            let vipData //= excel.Recharge_Vip[vipLevel];
            this.progressLab.string = `${vipData.ChargeNum}/${vipData.ChargeNum}`;
        }


    }

    initBtnClickHandler(btnNode: Node, btnClickEvent: () => void) {
        let hasClickEvent = btnNode.hasEventListener(Node.EventType.TOUCH_END);
        if (!hasClickEvent) {
            btnNode.on(Node.EventType.TOUCH_END, btnClickEvent, this)
        }
    }

    start() {

    }

    update(deltaTime: number) {

    }
}


