import { _decorator } from 'cc';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { PB_t_GemInfo } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
const { ccclass, property } = _decorator;

// 单个宝石红点

@ccclass('RPL Gem1')
export class Gem1 extends RedPointBase {
    Init(id: number) {
        this.id = id;
        this.redName = "Gem1";
        this.list = [
            'player.equipSystem.gemInfo.*.ifUp',
            'player.equipSystem.equip.optionId',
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
        let curGem: PB_t_GemInfo = GM.player.equipSystem.gemInfo[this.id]
        if (curGem && curGem.ifUp == 0) {
            let upGems = GM.player.equipSystem.getCurSuitUpGems();
            if (upGems.length > 0) {
                console.log('upGems', upGems);
                let curGemCfg = excel.Gem_Gem[curGem.gemId];
                let upGemCfg = null
                for (let index = 0; index < upGems.length; index++) {
                    upGemCfg = excel.Gem_Gem[upGems[index].gemId];
                    if (upGems[index].position == curGem.position && curGemCfg.quality > upGemCfg.quality && curGemCfg.Gem_Type == upGemCfg.Gem_Type) {
                        return have = 1;
                    }
                }
            }
        }
        return have;
    }
}