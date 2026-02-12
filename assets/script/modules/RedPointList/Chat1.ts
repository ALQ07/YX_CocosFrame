import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
@ccclass('RPL Chat1')
export class Chat1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Chat1";
        this.list = [
            'player.chatChannel.privateChatMap.*', 'player.chatChannel.privateChatMap.*.isNew',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        GM.player.chatChannel.privateChatMap.ForEach((key, value) => {
            if (value.isNew == 1 && value.targetUid != GM.player.playerInfo.uid) {
                have = 1;
                return false;
            }
            return true;
        })
        return have;
    }
}


