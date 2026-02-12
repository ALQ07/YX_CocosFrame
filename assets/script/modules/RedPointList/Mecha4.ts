import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲升级红点
@ccclass('RPL Mecha4')
export class Mecha4 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Mecha4";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.mechaSystem.mechaInfo.*',
            'player.mechaSystem.mechaInfo.*.lv'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        //if(!Utils.FunctionOpen(18)) return 0;
        if (!GM.player.mechaSystem.mechaInfo) return 0;
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.id);
        if (!mechaInfo || mechaInfo.mechaId == 0) return 0;

        let mexLv = Object.values(excel.Mecha_MechaLevel).length;
        if (mechaInfo.lv >= mexLv) return 0;
        let lvConfig = excel.Mecha_MechaLevel[mechaInfo.lv];

        let have = 1;
        lvConfig.LevelCost.forEach(item => {
            if ((GM.player.bagMap.Get(item[0])?.itemNum || 0) < item[1]) {
                have = 0;
            }
        })

        return have;
    }
}


