import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { GuaJi1 } from './GuaJi1';
const { ccclass, property } = _decorator;

/**首充总红点 */
@ccclass('RPL FreeGuajiNum')
export class FirstRecharge1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "FreeGuajiNum";
        this.list = [
            'player.offlineAwardSystem.offLineBaseInfo.rounds',
            [GuaJi1]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        const freeNum = excel.Constant_constant[10].Value1 - GM.player.offlineAwardSystem.offLineBaseInfo.rounds;
        if (freeNum > 0) {
            return 1;
        }
        return 0;
    }
}