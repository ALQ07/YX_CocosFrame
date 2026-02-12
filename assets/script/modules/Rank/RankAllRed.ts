import { _decorator, Component, Node } from 'cc';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
import { RankRed } from './RankRed';
const { ccclass, property } = _decorator;

@ccclass('RankAllRed')
export class RankAllRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.list = [[RankRed]];

    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


