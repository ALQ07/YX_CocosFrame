import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { ResearchLaboratory2 } from './ResearchLaboratory2';
const { ccclass, property } = _decorator;

/**
 * 研究所总红点
 */
@ccclass('RPL ResearchLaboratory1')
export class ResearchLaboratory1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "ResearchLaboratory1";
        this.list = [
            [ResearchLaboratory2, [1]],
            [ResearchLaboratory2, [2]],
            [ResearchLaboratory2, [3]],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}