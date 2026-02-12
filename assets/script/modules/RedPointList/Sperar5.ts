import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { Sperar6 } from './Sperar6';
import { Sperar7 } from './Sperar7';
import { Sperar8 } from './Sperar8';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

/**枪械单个红点 */
@ccclass('RPL Sperar5')
export class Sperar5 extends RedPointBase {
    Init(id) {
        this.id = id;
        this.redName = "Sperar5";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.spearTrainingList.*',
            'player.spearTrainingList'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return this.unlock() || this.upLv() //|| this.equip();
    }

    unlock() {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (GM.player.spearTrainingList && allSkin.includes(this.id)) return 0;
        let have = 1;
        let maxLv = 5;
        let config = excel.Spear_SpearSkin[this.id];
        if (config.Stage >= maxLv) return 0;
        config.Cost.forEach(item => {
            let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
            if (haveNum < item[1]) {
                have = 0;
            }
        })

        return have;
    }

    upLv() {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (!GM.player.spearTrainingList || !allSkin.includes(this.id)) return 0;

        let have = 1;
        let maxLv = 5;
        let config = excel.Spear_SpearSkin[this.id];
        if (config.Stage >= maxLv) return 0;
        config.Cost.forEach(item => {
            let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
            if (haveNum < item[1]) {
                have = 0;
            }
        })

        return have;
    }

    equip() {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (!GM.player.spearTrainingList || allSkin.length == 0) return 0;
        if (GM.player.spearTrainingList[1] == 0 && allSkin.includes(this.id)) return 1;
        return 0;
    }
}