import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIEquipRefine')
export class UIEquipRefine extends Component {
    @property(Node)
    private BtnClose: Node = null;
    @property(Node)
    private Attrs: Node = null;
    @property(Node)
    private BtnNo: Node = null;
    @property(Node)
    private BtnYes: Node = null;

    private attr_format: string;

    start() {
        const arg: {
            equipId: number,
            oldAttrs: { [key: number]: PB_t_ArrayAttr },
            newAttrs: { [key: number]: PB_t_ArrayAttr }
        } = this.node.getComponent(UIComponent).arg;
        // this.BtnClose.on(Button.EventType.CLICK, () => {
        //     GM.Network.SendMsg(10713, { equipId: arg.equipId, status: 0 }, (proto: number, data: pb.ISCResult) => {
        //         GM.UIMgr.Close(this.node);
        //     }, this);
        // });
        this.BtnNo.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(10713, { equipId: arg.equipId, status: 0 }, (proto: number, data: pb.ISCResult) => {
                GM.UIMgr.Close(this.node);
            }, this);
        });
        this.BtnYes.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(10713, { equipId: arg.equipId, status: 1 }, (proto: number, data: pb.ISCResult) => {
                GM.UIMgr.Close(this.node);
            }, this);
        });
        this.Attrs.children.forEach((item) => { item.active = false })
        const oldAttrs = Object.values(arg.oldAttrs);
        const newAttrs = Object.values(arg.newAttrs);
        oldAttrs.forEach((old: PB_t_ArrayAttr, index) => {
            const newkey = newAttrs[index].AttrId;
            const oldattr = excel.Attr_Attr[old.AttrId];
            const newattr = excel.Attr_Attr[newkey];
            let temp = this.Attrs.children[index];
            if (!temp) {
                temp = instantiate(this.Attrs.children[0]);
                this.Attrs.addChild(temp);
            }
            temp.active = true
            const oldAttr = temp.getChildByPath('old').getComponent(Label);
            const newAttr = temp.getChildByPath('new').getComponent(Label);
            if (!this.attr_format) {
                this.attr_format = oldAttr.string;
            }
            oldAttr.string = this.attr_format.replace('%s', oldattr.name).replace('%d', oldattr.valuetype == 1 ? oldAttrs[index].AttrNum.toString() : `${(oldAttrs[index].AttrNum / 100).toFixed(1)}%`);
            newAttr.string = this.attr_format.replace('%s', newattr.name).replace('%d', newattr.valuetype == 1 ? newAttrs[index].AttrNum.toString() : `${(newAttrs[index].AttrNum / 100).toFixed(1)}%`);
        });
    }
}
