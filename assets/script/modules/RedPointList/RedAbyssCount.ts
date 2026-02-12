import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('RedAbyssCount')
export class RedAbyssCount extends RedPointBase {
    constructor() {
        super();
        this.redName = "RedAbyssCount";
        this.list = [
            "player.abyss.times", "player.abyss.reward", "player.checkPoint.nowLv"
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (GM.player.checkPoint.nowLv <= excel.Fuction_function[16].condition_num[0]) {
            return 0;
        }


        return GM.player.abyss.times || GM.player.abyss.reward;
    }
}


