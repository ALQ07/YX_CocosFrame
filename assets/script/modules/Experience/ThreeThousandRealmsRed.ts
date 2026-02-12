import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';

import { AllGlobalRed } from './AllGlobalRed';
import { RedAbyssCount } from '../RedPointList/RedAbyssCount';
const { ccclass, property } = _decorator;
/**
 * 三千界总红点
 */
@ccclass('RPL ThreeThousandRealmsRed')
export class ThreeThousandRealmsRed extends RedPointBase {
    constructor() {
        super();
        this.redName = "ThreeThousandRealmsRed";
        this.list = [
            [AllGlobalRed],
            [RedAbyssCount],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}