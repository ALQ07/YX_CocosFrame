import { _decorator, Component } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;
/**装备穿戴 */
@ccclass('EquipWear')
export class EquipWear extends Component {
    private readonly _posList = [2, 6, 4, 5, 3, 1];   //头盔 护臂 衣服 裤子 足具 手套    
    private readonly _childrenIndexList = { "2": 0, "6": 1, "4": 2, "5": 3, "3": 4, "1": 5 };

    protected onLoad(): void {
        this.updateAllWearEquip();

        // GM.EventMgr.Listen([EquipSystem.Ins().UPDATE_WEAR_EQUIP], (proto, data: any) => {
        //     this.updateWearEquipByPos(data);
        // }, this);
        GM.EventMgr.Listen([10700, 10702, 10703, 10704, 10705, 10709, 10710, 10713], (proto, data: any) => {
            this.updateAllWearEquip();
        }, this);
    }

    start() { }

    update(deltaTime: number) { }

    updateAllWearEquip() {
        this.node.children.forEach((item, index) => {
            let pos = this._posList[index];
            this.updateWearEquipByPos(pos);
        });
    }

    /**通过部位更新穿戴的装备 */
    updateWearEquipByPos(pos: number) {
        let childrenIndex = this._childrenIndexList[pos];
        let info = GM.player.equipSystem?.getEquipDataOnWear((a, b) => this._childrenIndexList[a.position] - this._childrenIndexList[b.position])[childrenIndex];
        if (info) {
            this.node.children[childrenIndex].getComponent(Goods).init(info.goodsData.id, {
                num: false,
                level: info.lv,
                stage: info.stage,
                gems: info.gems,
                type: SpriteType.equip,
                onClick: () => {
                    let data = GM.player.equipSystem.getCurSuitGems().getGemsByPos(pos).uniteId;
                    GM.UIMgr.Open(UIEnum.UIWearEquipDetails, { data, info } as any);
                }
            });
        }
    }
}