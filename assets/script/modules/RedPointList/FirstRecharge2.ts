import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**首充三种类型红点 */
@ccclass('RPL FirstRecharge2')
export class FirstRecharge2 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "FirstRecharge2";
        this.list = [
            'player.firstCharge',
            'player.firstCharge.*',
            102
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        Object.values(excel.FirstRecharge_FirstRecharge).forEach(item => {
            if (GM.player.firstCharge && item.RewardType == this.id && (GM.player.firstCharge[item.Id] != null) && GM.player.firstCharge[item.Id] == 1) {
                have = 1;
            }
        })
        return have;
    }
}