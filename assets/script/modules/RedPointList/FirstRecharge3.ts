import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**首充单个奖励红点 */
@ccclass('RPL FirstRecharge3')
export class FirstRecharge3 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "FirstRecharge3";
        this.list = [
            'player.firstCharge',
            'player.firstCharge.*',
            102
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        if (GM.player.firstCharge && (GM.player.firstCharge[this.id] != null) && GM.player.firstCharge[this.id] == 1) {
            have = 1;
        }
        return have;
    }
}