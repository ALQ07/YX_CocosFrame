import { _decorator, Component, Node } from 'cc';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
import { Guild4 } from '../RedPointList/Guild4';
import { Guild5 } from '../RedPointList/Guild5';
const { ccclass, property } = _decorator;

@ccclass('RedGuildBossReward')
export class RedGuildBossReward extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedGuildBossReward";
        this.list = [
            [Guild4],
            [Guild5]
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


