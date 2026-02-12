import { _decorator, Button, Component, EditBox, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIChangeSelfInfo')
export class UIChangeSelfInfo extends Component {

    @property(EditBox) private selfName: EditBox = null;
    @property(Node) private confirmBtn: Node = null;
    @property(Node) private freeBtn: Node = null;

    start() {
        const isFirstRename = GM.player.playerInfo.isRename === 0;
        this.freeBtn.active = isFirstRename;
        this.confirmBtn.active = !isFirstRename;
        this.node.getChildByPath('btn_change/Label').getComponent(Label).string = excel.Constant_constant[71].Value3[0][1].toString();
        Utils.setSpriteFrame(this.node.getChildByPath('btn_change/rd_img_cost').getComponent(Sprite), excel.Item_item[1001].Icon, SpriteType.icon);
        this.freeBtn.on(Button.EventType.CLICK, () => {
            if (!this.selfName.string.trim().length) return Utils.ShowTip('请输入昵称');
            let arr = this.selfName.string;
            if (arr.includes(' ')) {
                return Utils.ShowTip('不允许输入空格');
            }
            Utils.WordVerificationPassed(this.selfName.string, (code) => {
                if (code) {
                    this.freeBtn.active = false;
                    this.confirmBtn.active = true;
                    GM.Network.SendMsg(11901, { operator: 2, icon: '', name: this.selfName.string }, (proto: number, data2: any) => {
                        if (data2.code == 0) {
                            GM.UIMgr.Close(this.node);
                        } else {
                            this.freeBtn.active = true;
                            this.confirmBtn.active = false;
                        }
                    }, this)
                }
            })
        })
        this.confirmBtn.on(Button.EventType.CLICK, () => {
            if (!this.selfName.string.trim().length) return Utils.ShowTip('请输入昵称');
            let arr = this.selfName.string;
            if (arr.includes(' ')) {
                return Utils.ShowTip('不允许输入空格');
            }
            Utils.WordVerificationPassed(this.selfName.string, (code) => {
                if (code) {
                    GM.Network.SendMsg(11901, { operator: 2, icon: '', name: this.selfName.string }, (proto: number, data2: any) => {
                        if (data2.code == 0) {
                            GM.UIMgr.Close(this.node);
                        }
                    }, this)
                }
            })

        })
    }

    update(deltaTime: number) {

    }
}


