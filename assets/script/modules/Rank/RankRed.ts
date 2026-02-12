import { _decorator, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import GM from 'db://assets/GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('RankRed')
export class RankRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.list = ['player.redPoint.rankRed', 'player.playerInfo.level'];

    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.playerInfo.level < excel.Fuction_function[8].condition_num[0]) {
            //开启才有红点
            return 0;
        }
        return GM.player.redPoint.rankRed ? 1 : 0;
    }
}


