import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲单个技能升级红点
@ccclass('RPL Mecha7')
export class Mecha7 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Mecha7";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.mechaSystem.mechaInfo.*',
            'player.mechaSystem.mechaInfo.*.kill'
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        //if(!Utils.FunctionOpen(18)) return 0;
        if (!GM.player.mechaSystem.mechaInfo) return 0;
        let skillLv = 0;
        let mechaInfo = null;
        GM.player.mechaSystem.mechaInfo.ForEach((key, value) => {
            if (value.kill[this.id] && value.kill[this.id] > 0) {
                skillLv = value.kill[this.id];
                mechaInfo = value;
                return false;
            }
            return true;
        })
        if (!mechaInfo || mechaInfo.mechaId == 0) return 0;
        let skillConfig = excel.Mecha_MechaSkill[this.id];
        if (skillLv >= skillConfig.SkillLevelLimit) return 0;
        if (skillConfig.UnlockLevel > mechaInfo.star) return 0;

        let haveNum = GM.player.bagMap.Get(skillConfig.LevelCost[skillLv][0])?.itemNum as number || 0;
        if (haveNum >= skillConfig.LevelCost[skillLv][1]) return 1;
        return 0;
    }
}


