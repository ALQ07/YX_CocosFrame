import { _decorator, Button, Component, Node } from 'cc';
import GM from 'db://assets/GM/GM';
const { ccclass, property } = _decorator;


@ccclass('UIFogMazeSafe')
export class UIFogMazeSafe extends Component {
    @property(Node)
    private choseBtn1: Node;
    @property(Node)
    private choseBtn2: Node;
    start() {
        this.choseBtn1.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(13902, { optionId: 101, itemId: 0 }, (proto: number, data) => {
                GM.UIMgr.Close(this.node);
            }, this)
        })
        this.choseBtn2.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(13902, { optionId: 102, itemId: 0 }, (proto: number, data) => {
                GM.UIMgr.Close(this.node);
            }, this)
        })
    }

    update(deltaTime: number) {

    }
}


