import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

// 单个宝石红点

@ccclass('RPL Gem1')
export class Gem1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Gem1";
        this.list = [
            'GM.player.equipSystem.gemInfo.*.ifUp'
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let have = 0;
        let gemData = GM.player.equipSystem.getGemItemDataById(this.id);
        if (gemData.canUse) {
            GM.player.equipSystem.getCurSuitGems().gemMap.Get(gemData.position).uniteId.forEach(id => {
                if (id == 0) {
                    return have = 1;
                }
            })
        }
        return have;
    }
}