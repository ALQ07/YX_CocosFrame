import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { Guild2 } from './Guild2';
import { Guild6 } from './Guild6';
import { Guild7 } from './Guild7';
import { Guild8 } from './Guild8';
const { ccclass, property } = _decorator;
/**
 * 军团总红点
 */
@ccclass('RPL Guild1')
export class Guild1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild1";
        this.list = [
            [Guild2],
            [Guild6],
            [Guild7],
            [Guild8]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}