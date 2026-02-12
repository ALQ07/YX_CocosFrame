import { _decorator, Button, Component, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { BlockType } from './FogMazeMain';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

export interface fogChoseRandomArg extends UIArg {
    blockId: number;
    type: BlockType
}
@ccclass('fogChoseRandom')
export class fogChoseRandom extends Component {
    @property(Node)
    eventChoseBtn: Node;
    @property(Node)
    eventRefuseBtn: Node;
    @property(Node)
    event: Node;
    @property(Node)
    shopChoseBtn: Node;
    @property(Node)
    shopRefuseBtn: Node;
    @property(Node)
    shop: Node;
    @property(Node)
    safeChoseBtn: Node;
    @property(Node)
    safeRefuseBtn: Node;
    @property(Node)
    safe: Node;
    private fogArg: fogChoseRandomArg;
    start() {
        this.fogArg = this.getComponent(UIComponent).arg;
        switch (this.fogArg.type) {
            case BlockType.event:
                this.event.active = true;
                this.eventRefuseBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Close(this.node);
                })
                if (GM.player.fogMazeSystem.fogMazeInfo.selectedPosition == this.fogArg.blockId) {
                    GM.UIMgr.Close(this.node);
                    GM.UIMgr.Open(UIEnum.UIFogMazeEvent);
                    return;
                }
                this.eventChoseBtn.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(13900, { id: this.fogArg.blockId, optionId: 0 }, (proto: number, data: any) => {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIFogMazeEvent);
                    }, this)
                })
                break;
            case BlockType.shop:
                this.shop.active = true;
                this.shopRefuseBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Close(this.node);
                })
                if (GM.player.fogMazeSystem.fogMazeInfo.selectedPosition == this.fogArg.blockId) {
                    GM.UIMgr.Close(this.node);
                    GM.UIMgr.Open(UIEnum.UIFogMazeLaboratory);
                    return;
                }
                this.shopChoseBtn.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(13900, { id: this.fogArg.blockId, optionId: 0 }, (proto: number, data: any) => {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIFogMazeLaboratory);

                    }, this)
                })
                break;
            case BlockType.safe:
                this.safe.active = true;
                this.safeRefuseBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Close(this.node);
                })
                if (GM.player.fogMazeSystem.fogMazeInfo.selectedPosition == this.fogArg.blockId) {
                    GM.UIMgr.Close(this.node);
                    GM.UIMgr.Open(UIEnum.UIFogMazeSafePop);
                    return;
                }
                this.safeChoseBtn.on(Button.EventType.CLICK, () => {
                    GM.Network.SendMsg(13900, { id: this.fogArg.blockId, optionId: 0 }, (proto: number, data: any) => {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIFogMazeSafePop);

                    }, this)
                })
                break;

        }
    }

    update(deltaTime: number) {

    }
}


