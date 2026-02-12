import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { Sperar5 } from './Sperar5';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Sperar6 } from './Sperar6';
import { Sperar7 } from './Sperar7';
const { ccclass, property } = _decorator;

/**涂装库总红点 */
@ccclass('RPL Sperar4')
export class Sperar4 extends RedPointBase {
    Init() {
        this.redName = "Sperar4";
        this.list = [
            'player.bagMap.*',
            'player.bagMap.*.itemNum',
            'player.spearTrainingList.*',
            'player.spearTrainingList'
        ];
    }


    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let list = this.getListData();
        let have = 0;
        for (let i = 0; i < list.length; i++) {
            have = (this.unlock(list[i].id) || this.upLv(list[i].id) /*|| this.equip(list[i].id)*/);
            if (have) break;
        }
        return have;
    }

    private getListData() { //品质排序         
        let hasKeys = [];
        let hasName = [];
        let unlockData = [];
        Object.values(GM.player.spearTrainingList).forEach((value, index) => {
            if (index > 1) {
                hasKeys.push(+value);
                let cfg = excel.Spear_SpearSkin[value];
                hasName.push(cfg.Name);
                unlockData.push({ id: value, value: cfg });
            }

        });

        let lockData = [];
        Object.keys(excel.Spear_SpearSkin).forEach((key, index) => {
            let info = excel.Spear_SpearSkin[parseInt(key)];
            if (hasKeys.indexOf(parseInt(key)) == -1 && hasName.indexOf(info.Name) == -1) {
                hasName.push(info.Name);
                lockData.push({ id: parseInt(key), value: info });
            }
        })

        unlockData = unlockData.concat(lockData);
        return unlockData;
    }

    unlock(id) {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (GM.player.spearTrainingList && allSkin.includes(id)) return 0;
        let have = 1;
        let maxLv = 5;
        let config = excel.Spear_SpearSkin[id];
        if (config.Stage >= maxLv) return 0;
        config.Cost.forEach(item => {
            let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
            if (haveNum < item[1]) {
                have = 0;
            }
        })

        return have;
    }

    upLv(id) {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (!GM.player.spearTrainingList || !allSkin.includes(id)) return 0;

        let have = 1;
        let maxLv = 5;
        let config = excel.Spear_SpearSkin[id];
        if (config.Stage >= maxLv) return 0;
        config.Cost.forEach(item => {
            let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
            if (haveNum < item[1]) {
                have = 0;
            }
        })

        return have;
    }

    equip(id) {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index >= 2) {
                allSkin.push(id);
            }
        })
        if (!GM.player.spearTrainingList || allSkin.length == 0) return 0;
        if (GM.player.spearTrainingList[1] == 0 && allSkin.includes(id)) return 1;
        return 0;
    }
}


