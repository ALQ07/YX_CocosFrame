import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**
 * 研究所分类红点
 */
@ccclass('RPL ResearchLaboratory2')
export class ResearchLaboratory2 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "ResearchLaboratory2";
        this.list = [
            'player.pictureBook.*',
            'player.pictureBook'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let NowEnemyAry = Object.values(excel.Monster_Monster).filter(item => item.MonsterType == this.id);
        let have = 0;
        NowEnemyAry.forEach(item => {
            if (GM.player.pictureBook[item.id] != undefined && GM.player.pictureBook[item.id] == 1) {
                have = 1;
            }
        })
        return have;
    }
}