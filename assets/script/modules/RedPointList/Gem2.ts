import { _decorator } from 'cc';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
const { ccclass, property } = _decorator;

// 一键合成红点

@ccclass('RPL Gem2')
export class Gem2 extends RedPointBase {
    constructor(id: number) {
        super();
        this.id = id;
        this.redName = "Gem2";
        this.list = [
            [10707],
            'player.equipSystem.gemInfo.*.ifUp',
            'player.equipSystem.gemInfo.*',
            'player.equipSystem.equip.optionId',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let gemDatas = GM.player.equipSystem.getGemsDataInBag(0, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
        let mixData = GM.player.equipSystem.getGemsMix(gemDatas);
        return Object.keys(mixData).length > 0 ? 1 : 0;
    }
}