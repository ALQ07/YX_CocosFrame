import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';

import { FreeTicketRed } from './FreeTicketRed';
import { GlobalAchRed } from './GlobalAchRed';
const { ccclass, property } = _decorator;
/**
 * 位面探索总红点
 */
@ccclass('RPL AllGlobalRed')
export class AllGlobalRed extends RedPointBase {
    constructor() {
        super();
        this.redName = "AllGlobalRed";
        this.list = [
            [GlobalAchRed],
            [FreeTicketRed],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}