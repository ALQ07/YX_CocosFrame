import { _decorator, Component, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { IDataChange } from 'db://assets/GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from 'db://assets/GM/EventMgr/EventMgr';
import GM from 'db://assets/GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from 'db://assets/GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('RedWallUp')
export class RedWallUp extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedWallUp";
        this.list = ['player.bagMap.2010.itemNum', 'player.bagMap.2011.itemNum'];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.playerInfo.level < 30) {
            return 0;
        }
        let wallData = GM.player.wallSystem;
        let hasnum = GM.player.bagMap[excel.Wall_WallLevelUp[wallData.wallInfo.lv].cost[0][0]] ? GM.player.bagMap[excel.Wall_WallLevelUp[wallData.wallInfo.lv].cost[0][0]].itemNum : 0;
        let costnum = excel.Wall_WallLevelUp[wallData.wallInfo.lv].cost[0][1]
        if (hasnum >= costnum) {
            return 1
        }
        return 0;
    }
}


