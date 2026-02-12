import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('RPL GuaJi1')
export class GuaJi1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "GuaJi1";
        this.list = [
            'player.offlineAwardSystem.offLineBaseInfo.startTime',
            'HangUpMaxTime'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let startTime = GM.player.offlineAwardSystem?.offLineBaseInfo?.startTime as number || 0;
        if (startTime == 0) return 0;
        let nowTime = Math.ceil(Utils.getNowTime() / 1000);
        if (nowTime - startTime >= 3600) return 1;
        return 0;
    }
}