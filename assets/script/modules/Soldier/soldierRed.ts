import { _decorator, Component, Node } from 'cc';
import { eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import GM from '../../../GM/GM';
import { riseLevelRed } from './riseLevelRed';
import { riseStarRed } from './riseStarRed';
const { ccclass, property } = _decorator;

@ccclass('soldierRed')
export class soldierRed extends RedPointBase {
    private soldierId: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "soldierRed";
    }
    public Init(soldierId: number) {
        this.soldierId = soldierId;
        this.id = this.soldierId;
        this.list = [[riseLevelRed, [soldierId]],
        [riseStarRed, [soldierId]]];
    }
}


