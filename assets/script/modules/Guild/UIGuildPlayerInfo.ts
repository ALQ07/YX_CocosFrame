import { _decorator, Button, Component, Node } from 'cc';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildPlayerInfo')
export class UIGuildPlayerInfo extends Component {
    private InfoBtn: Node = null;
    private Data: pb.t_GuildPlayerInfo;
    protected onLoad(): void {
        this.InfoBtn = this.node.getChildByPath('bg/btn');
        this.Data = this.node.getComponent(UIComponent).arg;

        this.InfoBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, this.Data as any);
            GM.UIMgr.Close(this.node);
        }, this);
    }
    start() {

    }

    update(deltaTime: number) {

    }
}


