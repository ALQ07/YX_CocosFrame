import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { Guild3 } from './Guild3';
import { Guild9 } from './Guild9';
const { ccclass, property } = _decorator;
/**
 * 军团挑战总红点
 */
@ccclass('RPL Guild2')
export class Guild2 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild2";
        this.list = [
            [Guild3],
            [Guild9]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}