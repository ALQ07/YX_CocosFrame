import { _decorator, Button, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEquipmentDetails } from './UIEquipmentDetails';
const { ccclass, property } = _decorator;
//**分解奖励提示弹窗 */
@ccclass('UIEquipDecomposeTip')
export class UIEquipDecomposeTip extends Component {
    private decomposeBtn: Node = null;
    private closeBtn: Node = null;

    protected onLoad(): void {
        this.initNode();
        this._equipId = this.node.getComponent(UIComponent).arg;
        this.decomposeBtn.on(Button.EventType.CLICK, this.onDecompose, this);
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
    }
    start() { }

    update(deltaTime: number) { }

    initNode() {
        this.decomposeBtn = this.node.getChildByPath('');
        this.closeBtn = this.node.getChildByPath('');
    }

    onDecompose() {
        GM.Network.SendMsg(10701, { equipIds: [this._equipId] }, (proto, data: any) => {
            if (data.code == 0) {
                //奖励材料界面              

                //关掉  
                let detailsView = GM.UIMgr.FindByClass(UIEquipmentDetails);
                detailsView && (GM.UIMgr.Close(detailsView));
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    private _equipId: number;       //分解的装备实体id
}


