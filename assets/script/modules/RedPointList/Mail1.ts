import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('RPL Mail1')
export class Mail1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Mail1";
        this.list = [
            'player.mailSystem.*',
            'player.mailSystem.*.state',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        GM.player.mailSystem.ForEach((key, value) => {
            if ((value.lootInfoList.length == 0 && value.state == 0) || (value.lootInfoList.length > 0 && value.state != 2)) {
                have = 1;
            }
            return true;
        });
        return have;
    }
}