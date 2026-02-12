
import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_FightCore extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly coreAttr?: { [k: number]: number } = null;   //// 核心
    readonly coreSkin?: { [k: number]: number } = null;   //// key:关联id
    readonly coreSkill?: { [k: number]: number } = null;   //// key:套*100+位置*10+槽
    readonly coreTrans?: { [k: number]: number } = null;   //// key:关联id value:
    readonly soldiers?: { [k: number]: number } = null;   //

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {

    }

    /**获取核心和士兵附带的属性集合 */
    get attrSet() {
        let CoreAttrSet: { [k: number]: number } = {};
        let SoldierAttrSet: { [k: number]: { [k: number]: number } } = {};
        if (this.coreAttr) {
            for (const key in this.coreAttr) {
                const coreId = parseInt(key);
                if (!excel.Core_CoreLevel.hasOwnProperty(key)) continue;
                const lv = this.coreAttr[key];
                const attr = [...excel.Core_CoreLevel[coreId + lv - 1].Attr1, ...excel.Core_CoreLevel[coreId + lv - 1].Attr2, ...excel.Core_CoreLevel[coreId + lv - 1].Attr3];
                const isSoldier = excel.Core_Core[coreId].IsCore == 2;
                attr.forEach(v => {
                    if (isSoldier) {
                        if (!SoldierAttrSet[coreId]) {
                            SoldierAttrSet[coreId] = {};
                        }
                        SoldierAttrSet[coreId][v[0]] = (SoldierAttrSet[coreId][v[0]] || 0) + v[1];
                        if (excel.Attr_Attr[v[0]].SelectObject.includes(1)) {
                            if (CoreAttrSet[v[0]] == undefined) {
                                CoreAttrSet[v[0]] = v[1];
                            } else {
                                CoreAttrSet[v[0]] += v[1];
                            }
                        }
                    }
                    //核心属性从后端读取
                });
            }
        }
        return { CoreAttrSet, SoldierAttrSet };
    }

}




window["PBClassMap"]["PB_t_FightCore"] = PB_t_FightCore;