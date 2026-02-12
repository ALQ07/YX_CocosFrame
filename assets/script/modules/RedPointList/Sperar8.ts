import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

/**枪械装备红点 */
@ccclass('RPL Sperar8')
export class Sperar8 extends RedPointBase {
    constructor(id) {
        super();
        this.id = id;
        this.redName = "Sperar8";
        this.list = [
            'player.spearTrainingList.*',
            'player.spearTrainingList'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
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


