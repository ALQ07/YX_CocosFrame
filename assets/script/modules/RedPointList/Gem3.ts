import { _decorator } from 'cc';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { Gem1 } from './Gem1';
import { Gem2 } from './Gem2';
const { ccclass, property } = _decorator;

//宝石选项红点
@ccclass('RPL Gem3')
export class Gem3 extends RedPointBase {

  Init(id: number) {
    this.redName = "Gem3";
    this.list = [
      ...this.getList(),
      [Gem2],
      [Gem1],
    ];
  }

  getList() {
    const gemDatas = GM.player.equipSystem.gemInfo;
    return Object.values(gemDatas).map(one => [Gem1, [one.uniteId]]);
  }

  public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
    let have = 0;
    // const gemDatas = GM.player.equipSystem.gemInfo;
    // for (const key in gemDatas) {
    //   const one = gemDatas[key];
    //   let gemData = GM.player.equipSystem.getGemItemDataById(one.uniteId);
    //   if (gemData.canUse) {
    //     GM.player.equipSystem.getCurSuitGems().gemMap.Get(gemData.position).uniteId.forEach(id => {
    //       if (id == 0) {
    //         return have = 1;
    //       }
    //     });
    //   }
    // }
    return have;
  }
}
