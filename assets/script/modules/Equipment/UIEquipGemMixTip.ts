import { _decorator, Button, Component, instantiate, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { IGemTip } from './UIGemDetailsTip';
import { EventList } from 'db://assets/GM/EventMgr/EventList';
const { ccclass, property } = _decorator;
//**宝石一键合成弹窗界面 */
@ccclass('UIEquipGemMixTip')
export class UIEquipGemMixTip extends Component {   //可合成的宝石是无星标，无锁定 同品质 同部位
    private closeBtn: Node = null;
    private contentNode: Node = null;
    private cancelBtn: Node = null;
    private sureBtn: Node = null;
    private _data: { unite: { id: number, num: number }[] }[];

    protected onLoad(): void {
        this.closeBtn = this.node.getChildByPath('bg/btn_close');
        this.contentNode = this.node.getChildByPath('ScrollView/view/content');
        this.cancelBtn = this.node.getChildByPath('cancelBtn');
        this.sureBtn = this.node.getChildByPath('sureBtn');

        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.cancelBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.sureBtn.on(Button.EventType.CLICK, this.onSure, this);
        let arg = this.node.getComponent(UIComponent).arg;
        this._data = arg;
        this.showUI();
    }
    start() { }

    update(deltaTime: number) { }

    showUI() {
        let children = this.contentNode.children;
        children[0].active = false;
        let tag = 0;
        this._data.forEach((one: { unite: { id: number, num: number }[] }) => {
            one.unite.forEach(element => {
                const info = GM.player.equipSystem.gemInfo.Get(element.id);
                let item = children[tag++];
                if (!item) {
                    item = instantiate(children[0]);
                    item.parent = this.contentNode;
                }
                item.active = true;
                let goodId = info.qualityId;
                let num = element.num;
                let data: IGemTip = { goodId: goodId, num: num, gemId: info.gemId, position: info.position };
                item.getComponent(Goods).init(goodId, {
                    num,
                    gemPos: info.position,
                    onClick: () => {
                        GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
                    }
                });

            });
        });
    }

    onSure() {
        GM.Network.SendMsg(10708, { example: this._data }, (proto, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Close(this.node);
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                // Utils.ShowTip('获取新宝石');
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_GEM);
            }
        }, this);
    }
}


