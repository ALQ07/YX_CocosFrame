import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('RPL Pub3')
export class Pub3 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Pub3";
        this.list = [
            'player.bagMap.*.itemNum',
            'player.bagMap.*',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return (GM.player.bagMap.Get(excel.Recruit_Constant[10].Value1[0][0])?.itemNum || 0) > excel.Recruit_Constant[10].Value1[0][1] ? 1 : 0;
    }
}


