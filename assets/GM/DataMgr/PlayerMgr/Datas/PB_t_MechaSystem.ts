import { PB_t_MechaInfo } from "./PB_t_MechaInfo";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
import { excel } from "../../ExcelData/excel";
import { PB_t_ChipInfo } from "./PB_t_ChipInfo";
import { ChipItemData } from "./PB_t_EquipSystem";


export class PB_t_MechaSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly mechaInfo?: PB_BaseMap<PB_t_MechaInfo> = null;   //// key 机甲id
    readonly chipInfo?: PB_BaseMap<PB_t_ChipInfo> = null;   //// key:芯片联合id value:info

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    /**
     * 返回当前机甲上阵阵容，按位置顺序排列
     * @returns 返回当前机甲上阵阵容
     */
    getNowArray(): Array<number> {
        let list: Array<number> = [];
        this.mechaInfo?.ForEach((key, value) => {
            if (value.isOn != 0) {
                list.push(parseInt(key));
            }
            return true;
        })

        list.sort((a, b) => {
            return this.mechaInfo.Get(a).isOn - this.mechaInfo.Get(b).isOn;
        })

        return list;
    }

    /**
     * 得到没有被穿戴的芯片集合
     */
    getIdelChipArray() {
        let array: Array<ChipItemData> = [];
        if (this.chipInfo) {
            this.chipInfo.ForEach((key, value) => {
                if (!value.isUp) {
                    let data: ChipItemData = {
                        id: value.uniteId,
                        level: value.lv,
                        goodsData: {
                            id: value.csvId,         //道具id
                            num: 1        //数量
                        },
                        isLock: value.lock == 1,
                    }
                    array.push(data);
                }
                return true;
            })
        }

        array.sort((a, b) => {
            let itemA = excel.Item_item[a.goodsData.id];
            let itemB = excel.Item_item[b.goodsData.id];
            if (itemA.Quality == itemB.Quality) {
                if (a.level == b.level) {
                    return itemA.position - itemB.position;
                } else {
                    return b.level - a.level;
                }
            } else {
                itemB.Quality - itemA.Quality;
            }
        })

        return array;
    }
}




window["PBClassMap"]["PB_t_MechaSystem"] = PB_t_MechaSystem;