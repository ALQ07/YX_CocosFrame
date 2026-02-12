import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_ArrayAttr } from "./PB_t_ArrayAttr";
import { PB_t_Equip } from "./PB_t_Equip";
import { PB_t_EquipInfo } from "./PB_t_EquipInfo";
import { PB_t_GemInfo } from "./PB_t_GemInfo";
import { PB_t_OptionMap } from "./PB_t_OptionMap";
import { PB_t_Player } from "./PB_t_Player";

export class GemItemData {
    uuid: number;
    gemId: number;
    quality: number;
    position: number;
    used: boolean;
    canUse: boolean;
    locked: boolean;
    isNew: boolean;
    goodsData: {
        id: number;
        num: number;
    }
};

export class EquipItemData {
    uuid: number;
    quality: number;
    position: number;
    stage: number;
    lv: number;
    goodsData: {
        id: number;          //道具id
        num: number;             //数量
    };
    gems?: number[];
};

export class SkinItemData {
    id: number;
    qualityId: number;
    goodsData: {
        id: number;          //道具id
        num: number;             //数量
    };
    isLock: boolean;
};

export class ChipItemData {
    id: number;
    level: number;
    goodsData: {
        id: number;          //道具id
        num: number;         //数量
    };
    isLock: boolean;
};

export class PB_t_EquipSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly equip?: PB_t_Equip = null;   //
    readonly equipLvMap?: { [k: number]: number } = null;   //// key:部位 value:强化等级
    readonly equipIdMap?: { [k: number]: number } = null;   //// key:部位 value:穿戴的装备联合id
    readonly equipInfoMap?: PB_BaseMap<PB_t_EquipInfo> = null;   //// key:装备联合id value:info
    readonly optionMap?: PB_BaseMap<PB_t_OptionMap> = null;   //// key:方案 value:方案宝石
    readonly gemInfo?: PB_BaseMap<PB_t_GemInfo> = null;   //// key:宝石联合id value:info

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    /**获取当前佩戴方案的宝石附带的属性集合 */
    get attrSet() {
        const gemMap = this.getCurSuitGems().gemMap;
        const attrSet: { [k: number]: number } = {};
        Object.values(this.equipIdMap).forEach(id => {
            const equipAttrs = this.getEquipAttr(id, true);
            for (const attr of equipAttrs.base_attrs) {
                if (attrSet[attr.id] === undefined) {
                    attrSet[attr.id] = attr.value;
                } else {
                    attrSet[attr.id] += attr.value;
                }
            }
            for (const attr of equipAttrs.attach_attrs) {
                if (attrSet[attr.id] === undefined) {
                    attrSet[attr.id] = attr.value;
                } else {
                    attrSet[attr.id] += attr.value;
                }
            }
        })
        let suitId = this.getLeastSuit();
        if (suitId) {
            excel.Equip_Suit[suitId].effect.forEach(attr => {
                if (attrSet[attr[0]]) {
                    attrSet[attr[0]] += attr[1];
                } else {
                    attrSet[attr[0]] = attr[1];
                }
            })
        }
        Object.keys(gemMap).forEach(key => {
            const unites: number[] = gemMap[key].uniteId;
            for (const id of unites) {
                const gemId = this.getGemItemDataById(id).gemId;
                if (!excel.Gem_Gem[gemId]) continue;
                excel.Gem_Gem[gemId].Gem_Attr.forEach(attr => {
                    if (attrSet[attr[0]]) {
                        attrSet[attr[0]] += attr[1];
                    } else {
                        attrSet[attr[0]] = attr[1];
                    }
                })
            }
        });
        return attrSet;
    }

    /**获取可合成的宝石数据 */
    getGemsMix(data: GemItemData[]) {  //获取当前背包的所有宝石数据来筛选
        let result: { unite: { id: number, num: number }[] }[] = [];
        let temp: {
            [key: number]: {
                [key: number]: {
                    des: { [key: number]: number },
                    num: number,
                }
            }
        } = {};
        let len = data.length;
        let max_quality = 0;
        Object.values(excel.Quality_quality).forEach(one => {
            if (one.QualityType === 4 && one.Quality > max_quality) {
                max_quality = one.Quality;
            }
        });

        // if (len >= 5) {
        //根据品质和部位划分计数满5添加到合成列表
        data.forEach((element) => {
            if (!element.used && !element.locked && element.quality < max_quality) {
                if (!temp[element.quality]) {
                    temp[element.quality] = {};
                }
                if (!temp[element.quality][element.position]) {
                    temp[element.quality][element.position] = { num: 0, des: {} };
                }
                temp[element.quality][element.position].num += element.goodsData.num;
                temp[element.quality][element.position].des[element.uuid] = element.goodsData.num;
                while (temp[element.quality][element.position].num >= 5) {
                    const rem_num = temp[element.quality][element.position].num - 5;
                    let one = { unite: [] };
                    Object.keys(temp[element.quality][element.position].des).forEach((id: string) => {
                        if (parseInt(id) === element.uuid) {
                            one.unite.push({
                                id: id,
                                num: temp[element.quality][element.position].des[id] - rem_num,
                            });
                        } else {
                            one.unite.push({
                                id: id,
                                num: temp[element.quality][element.position].des[id]
                            });
                        }
                    });
                    result.push(one);
                    temp[element.quality][element.position].des = {};
                    if (rem_num > 0) {
                        temp[element.quality][element.position].des[element.uuid] = rem_num;
                    }
                    temp[element.quality][element.position].num = rem_num;
                }
            }
        })
        // }
        return result;
    }

    /***按照品质高低和部位来排序 */
    gemSort(a: GemItemData, b: GemItemData) {
        if (a.quality == b.quality) {
            return b.position - a.position;
        } else {
            return b.quality - a.quality;
        }
    }

    equipSort(a: EquipItemData, b: EquipItemData) {
        if (a.stage != b.stage) {
            return b.stage - a.stage;
        } else {
            return b.quality - a.quality;
        }
    }

    /**获取当前方案的背包宝石数据 */
    getGemsDataInBag(position: number, sort: (a: GemItemData, b: GemItemData) => number) {
        let allGems = this.gemInfo.GetAllIDs();
        let len = allGems.length;
        let result: GemItemData[] = [];
        let suitGems = this.optionMap.Get(this.equip.optionId);
        for (let i = 0; i < len; i++) {
            const id = +allGems[i];
            const curInfo = this.gemInfo.Get(id);
            let canUse = suitGems.canReplace(curInfo, this.gemInfo);
            const item = excel.Item_item[curInfo.qualityId];
            let num = 0;
            if (canUse) {
                num = curInfo.num;
            } else {
                if (curInfo.ifUp) {
                    num = curInfo.num - 1;
                } else {
                    num = curInfo.num;
                }
            }
            const filter = num > 0 && (position === 0 || curInfo.position === position);
            if (filter) {
                result.push({
                    uuid: curInfo.uniteId,
                    gemId: curInfo.gemId,
                    quality: item.Quality,
                    position: curInfo.position,
                    used: this.isUsedInOtherSuit(curInfo),
                    canUse: canUse,
                    locked: curInfo.lock ? true : false,
                    isNew: !!curInfo.ifNew,
                    goodsData: {
                        id: item.Item_id,
                        num,
                    },
                });
            }
        }
        return result.sort(sort);
    }

    /**获取当前方案的宝石数据 */
    getCurSuitGems() {
        return this.optionMap.Get(this.equip.optionId);
    }

    /**获取指定方案的宝石数据 */
    getSuitGems(optionId: number) {
        return this.optionMap.Get(optionId);
    }

    /**判断是否在别的方案中被使用 */
    isUsedInOtherSuit(info: PB_t_GemInfo) {
        let result = false;
        Object.keys(this.optionMap || {}).forEach(key => {
            if (parseInt(key) !== this.equip.optionId) {
                if (this.optionMap.Get(key).gemMap.Get(info.position).uniteId.includes(info.uniteId)) {
                    result = true;
                }
            }
        });
        return result;
    }

    /**获取单个宝石数据 */
    getGemItemDataById(id: number) {
        const curInfo = this.gemInfo.Get(id);
        let suitGems = this.optionMap.Get(this.equip.optionId);
        let canUse = suitGems.canReplace(curInfo, this.gemInfo);
        const item = excel.Item_item[curInfo.qualityId];
        const num = canUse ? curInfo.num : curInfo.num - 1;
        return {
            uuid: curInfo.uniteId,
            gemId: curInfo.gemId,
            quality: item?.Quality,
            position: curInfo.position,
            used: !!curInfo.ifUp,
            canUse: canUse,
            locked: curInfo.lock ? true : false,
            isNew: !!curInfo.ifNew,
            goodsData: {
                id: item?.Item_id,
                num,
            },
        }
    }

    /**获取背包装备数据 */
    getEquipDataInBag(sort: (a: EquipItemData, b: EquipItemData) => number) {
        let result: EquipItemData[] = [];
        let groups: {
            equip: PB_t_EquipInfo
            num: number
        }[] = [];
        Object.values(this.equipInfoMap).forEach((one: PB_t_EquipInfo) => {
            if (!one.isUp) {
                let haveIndex = groups.findIndex(item => this.isSameEquip(item.equip, one));
                groups.push({
                    equip: one,
                    num: 1
                });

            }
        });

        Object.values(groups).forEach((one) => {
            if (one.equip) {
                const item = excel.Item_item[one.equip.equipCsvId];
                result.push({
                    uuid: one.equip.equipId,
                    quality: item.Quality,
                    position: item.position,
                    stage: item.stage,
                    lv: excel.Equip_Forge[this.equipLvMap[item.position]].level,
                    goodsData: {
                        id: one.equip.equipCsvId,
                        num: one.num,
                    }
                });
            }
        });
        return result.sort(sort);
    }

    /**比较两个装备是否相同*/
    isSameEquip(equipA: PB_t_EquipInfo, equipB: PB_t_EquipInfo): boolean {
        if (!equipA || !equipB) return false;
        if (equipA.equipCsvId !== equipB.equipCsvId) return false;
        const keysA = Object.keys(equipA?.refine ?? {});
        const keysB = Object.keys(equipB?.refine ?? {});
        if (keysA.length !== keysB.length) return false;
        for (let key of keysA) {
            if (equipA.refine[key]?.AttrId !== equipB.refine[key]?.AttrId || equipA.refine[key]?.AttrNum !== equipB.refine[key]?.AttrNum) {
                return false;
            }
        }
        return true;
    }

    /**获取指定装备的属性
     * @param equipId // 装备唯一ID
     * @param addForge // 是否添加强化等级属性
     */
    getEquipAttr(equipId: number, addForge?: boolean) {
        let base_attrs: { id: number, attr: string, value: number }[] = [];
        let attach_attrs: { id: number, attr: string, value: number }[] = [];
        const equip = this.equipInfoMap.Get(equipId);
        // 基础属性
        const item = excel.Item_item[equip.equipCsvId];
        item.EquipAttr.forEach(attr => {
            base_attrs.push({ id: attr[0], attr: excel.Attr_Attr[attr[0]].name, value: attr[1] });
        });
        if (addForge) {
            // 强化等级属性
            const lvinfo = excel.Equip_Forge[this.equipLvMap[item.position]];
            lvinfo.property.forEach(attr => {
                if (attr[1]) {
                    //值存在
                    base_attrs.push({ id: attr[0], attr: attr[0] !== 102 ? excel.Attr_Attr[attr[0]].name : '强化', value: attr[1] });
                }
            });
        }
        // 附属属性
        if (equip && equip.refine) {
            Object.values(equip.refine).forEach((one: PB_t_ArrayAttr) => {
                let attr = excel.Attr_Attr[one.AttrId];
                if (attr) {
                    attach_attrs.push({
                        id: attr.ID,
                        attr: attr.name,
                        value: one.AttrNum
                    })
                }
            })
        }
        return {
            base_attrs,
            attach_attrs
        }
    }

    /**获取身上装备信息*/
    getEquipDataOnWear(sort: (a: EquipItemData, b: EquipItemData) => number) {
        let result: EquipItemData[] = [];
        let suitGems = this.optionMap.Get(this.equip.optionId);
        Object.values(this.equipInfoMap).forEach((one: PB_t_EquipInfo) => {
            if (one && one.isUp) {
                const item = excel.Item_item[one.equipCsvId];
                const gemids = suitGems.gemMap.Get(item.position, true)?.uniteId || [];
                const gems = gemids.map(id => excel.Item_item[this.gemInfo.Get(id).qualityId]?.Quality)
                result.push({
                    uuid: one.equipId,
                    quality: item.Quality,
                    position: item.position,
                    stage: item.stage,
                    lv: excel.Equip_Forge[this.equipLvMap[item.position]].level,
                    goodsData: {
                        id: one.equipCsvId,
                        num: 1,
                    },
                    gems,
                });
            }
        });
        return result.sort(sort);
    }

    getGemData(gemInfo: PB_t_GemInfo, isStar: boolean, canReplace: boolean) {
        const item = excel.Item_item[gemInfo.qualityId];
        return {
            uuid: gemInfo.uniteId,
            quality: item.Quality,
            position: gemInfo.position,
            used: isStar,
            canUse: canReplace,
            locked: gemInfo.lock ? true : false,
            goodsData: {
                goodId: item.Item_id, num: gemInfo.num
            },
        };
    }

    getLeastStage() {
        let stage = 0;
        Object.values(this.equipIdMap).forEach(id => {
            let value = this.equipInfoMap.Get(id);
            let itemConfig = excel.Item_item[value.equipCsvId];
            if (stage == 0) {
                stage = itemConfig.stage;
            } else {
                stage = itemConfig.stage < stage ? itemConfig.stage : stage;
            }
        })

        return stage;
    }

    getLeastQuality() {
        let quailty = 0;
        Object.values(this.equipIdMap).forEach(id => {
            let value = this.equipInfoMap.Get(id);
            let itemConfig = excel.Item_item[value.equipCsvId];
            if (quailty == 0) {
                quailty = itemConfig.Quality;
            } else {
                quailty = itemConfig.Quality < quailty ? itemConfig.stage : quailty;
            }
        })

        return quailty;
    }

    getLeastSuit() {
        let isFully = true;
        let suitId = 0;
        Object.values(this.equipIdMap).forEach(id => {
            if (!id) isFully = false;
        })
        for (const key in excel.Equip_Suit) {
            const condition = excel.Equip_Suit[key].condition;
            if (isFully && this.getLeastStage() >= condition[0][1] && this.getLeastQuality() >= condition[0][2]) {
                suitId = excel.Equip_Suit[key].id;
            }
        }
        return suitId;
    }
}

window["PBClassMap"]["PB_t_EquipSystem"] = PB_t_EquipSystem;