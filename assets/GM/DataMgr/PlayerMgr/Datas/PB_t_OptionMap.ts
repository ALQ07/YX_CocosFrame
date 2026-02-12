import { PB_t_GemMap } from "./PB_t_GemMap";

import GM from "../../../GM";
import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_GemInfo } from "./PB_t_GemInfo";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_OptionMap extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly gemMap?: PB_BaseMap<PB_t_GemMap> = null;   //// key:装备位置 1-6  value:宝石数组 0-4

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    getGemsByPos(pos: number) {
        return this.gemMap.Get(pos);
    }

    canReplace(checkInfo: PB_t_GemInfo, gemInfo: PB_BaseMap<PB_t_GemInfo>) {
        let checkGemId = checkInfo.gemId,
            canReplace = true,
            data = this.gemMap.Get(checkInfo.position).uniteId;

        for (let key in data) {
            const curInfo = gemInfo.Get(data[key]);
            if (
                excel.Gem_Gem[curInfo.gemId]?.Gem_Attr?.length &&
                excel.Gem_Gem[checkGemId]?.Gem_Attr?.length &&
                excel.Gem_Gem[curInfo.gemId].Gem_Attr[0][0] === excel.Gem_Gem[checkGemId].Gem_Attr[0][0] &&
                excel.Gem_Gem[curInfo.gemId].quality > excel.Gem_Gem[checkGemId].quality
            ) {
                canReplace = false;
                break;
            }
            if (curInfo.gemId === checkGemId) {
                canReplace = false;
                break;
            }
        }
        return canReplace;
    }

    getGemsAllEntry(): excel.IGem_GemRow[] {
        let result = [];
        const gemInfo = GM.player.equipSystem.gemInfo;
        const cfgs = excel.Gem_Gem;

        this.gemMap.ForEach((key, value) => {
            for (let index in value.uniteId) {
                const id = value.uniteId[index];
                if (id) {
                    const info = gemInfo.Get(id);
                    result.push(cfgs[info.gemId]);
                }
            }

            return true;
        });
        return result;
    }
}




window["PBClassMap"]["PB_t_OptionMap"] = PB_t_OptionMap;