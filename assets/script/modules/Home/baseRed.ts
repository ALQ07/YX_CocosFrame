import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EnergyRed } from '../Energy/EnergyRed';
import { RandomEventRed } from './RandomEventRed';
import { RankAllRed } from '../Rank/RankAllRed';
import { ResearchLaboratory1 } from '../RedPointList/ResearchLaboratory1';
import { RedAbyssCount } from '../RedPointList/RedAbyssCount';
import { ThreeThousandRealmsRed } from '../Experience/ThreeThousandRealmsRed';
const { ccclass, property } = _decorator;

@ccclass('baseRed')
export class baseRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "baseRed";
        this.list = [
            [EnergyRed],
            //  [RandomEventRed],
            [ResearchLaboratory1],
            [RankAllRed],
            [RedAbyssCount],
            [ThreeThousandRealmsRed]
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


