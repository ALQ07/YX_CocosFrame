import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('addFriendRed')
export class addFriendRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "addFriendRed";
        this.list = [
            'player.friendSystem.friendApply.*'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.friendSystem.friendApply.GetLen() > 0) {
            return 1;
        }
        return 0

    }
}


