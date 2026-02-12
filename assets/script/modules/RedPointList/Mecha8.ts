import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import Utils from '../../../GM/Utils/Utils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲芯片红点
@ccclass('RPL Mecha8')
export class Mecha8 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Mecha8";
        this.list = [
            'player.mechaSystem.mechaInfo.*.chip',
            'player.mechaSystem.chipInfo.*',
            'player.mechaSystem.chipInfo.*.isUp',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        //if(!Utils.FunctionOpen(18)) return 0;
        if (!GM.player.mechaSystem.mechaInfo) return 0;
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.id);
        if (!mechaInfo || mechaInfo.mechaId == 0) return 0;

        let idelPos: number[] = [];
        Object.keys(mechaInfo.chip).forEach(key => {
            if (mechaInfo.chip[key] == 0) {
                if (!idelPos.includes(Math.ceil(parseInt(key) / 2))) {
                    idelPos.push(Math.ceil(parseInt(key) / 2));
                }
            }
        })

        if (idelPos.length == 0) return 0;
        let have = 0;
        GM.player.mechaSystem.getIdelChipArray().forEach(item => {
            let chipConfig = excel.Item_item[item.goodsData.id];
            if (idelPos.includes(chipConfig.position)) {
                have = 1;
            }
        })

        return have;
    }
}