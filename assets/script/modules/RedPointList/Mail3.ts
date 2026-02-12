import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('RPL Mail3')
export class Mail3 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Mail3";
        this.list = [
            'player.mailSystem.*',
            'player.mailSystem.*.state',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let info = GM.player.mailSystem.Get(this.id);
        if ((info.lootInfoList.length == 0 && info.state == 0) || (info.lootInfoList.length > 0 && info.state != 2)) return 1;
        return 0;
    }
}


