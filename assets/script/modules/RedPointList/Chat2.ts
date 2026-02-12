import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
@ccclass('RPL Chat2')
export class Chat2 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Chat2";
        this.list = [
            'player.chatChannel.privateChatMap.*', 'player.chatChannel.privateChatMap.*.isNew',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        have = (GM.player.chatChannel.privateChatMap.Get(this.id)?.isNew || 0) == 1 ? 1 : 0;
        return have;
    }
}