import { _decorator } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

@ccclass('gotoBattleRed')
export class gotoBattleRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "gotoBattleRed";
        this.list = ['player.mercenarySystem.mercenaryInfo.*', 'player.mercenarySystem.mercenaryInfo.*.IsOn']
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo;
        if (!mercenaryInfo) {
            //没有佣兵信息
            return 0
        }
        let level: number = GM.player.playerInfo.level;
        let battleLimit: number = 1;
        if (level >= excel.Constant_constant[39].Value1) {
            battleLimit = 2;
        }
        let onBattle: number = 0;
        Object.values(mercenaryInfo).forEach(item => {
            if (item.IsOn != 0) {
                ++onBattle;
            }
        });
        if (onBattle < battleLimit) {
            return 1;
        }
        return 0;
    }
}
