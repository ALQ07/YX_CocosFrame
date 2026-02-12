import { PB_t_ArrayAttr } from "./PB_t_ArrayAttr";

import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_EquipInfo extends PB_Base {
  //不要删除下面一行注释
  //property begin
    readonly uniteId?: number = 0;   //// 装备联合id
    readonly posStage?: number = 0;   //// 装备id
    readonly qualityInitId?: number = 0;   //// 装备初始品质
    readonly qualityNowId?: number = 0;   //// 装备当前品质
    readonly baseAttr?: PB_BaseMap<PB_t_ArrayAttr> = null;   //// 装备基础属性
    readonly addAttr?: PB_BaseMap<PB_t_ArrayAttr> = null;   //// 装备附加属性
    readonly isUp?: number = 0;   //// 装备是否穿戴中 		// 0否 1是

    //property end
  //不要删除上面一行注释

  //method
  constructor(id: number, player: PB_t_Player) {
    super(id, player);
  }

  onDataChange(key: string, info: IDataChange) {
  }

  getBaseAttr() {
    const info = excel.Equip_Equip[this.posStage];
    const cfg = excel.Equip_Recast[this.qualityNowId];
    const scheme = excel.Equip_AddScheme[info.SchemeID];
    const fix = excel.Equip_EquipPrefix[cfg.Quality];
    return scheme.BasicAttr.map(attr => {
      const Attr = excel.Attr_Attr[attr[0]];
      return { id: attr[0], attr: Attr.name, valuetype: Attr.valuetype, value: Math.round(attr[1] * (1 + fix.BasicAttrRatio)) };
    });
  }

  getNextBaseAttr() {
    const info = excel.Equip_Equip[this.posStage];
    const cfg = excel.Equip_Recast[this.qualityNowId + 1];
    if (cfg) {
      const scheme = excel.Equip_AddScheme[info.SchemeID];
      const fix = excel.Equip_EquipPrefix[cfg.Quality];
      return scheme.BasicAttr.map(attr => {
        const Attr = excel.Attr_Attr[attr[0]];
        return { id: attr[0], attr: Attr.name, valuetype: Attr.valuetype, value: Math.round(attr[1] * (1 + fix.BasicAttrRatio)) };
      });
    }
    return [];
  }

  getForgeAttr(forgeId: number) {
    const forge = excel.Equip_Forge[forgeId];
    return forge.property.map(attr => {
      const Attr = excel.Attr_Attr[attr[0]];
      return { id: attr[0], attr: Attr.name, value: attr[1] };
    });
  }

  getQuality() {
    const cfg = excel.Equip_Recast[this.qualityNowId];
    return excel.Quality_quality[2 * 1000 + cfg.Quality];
  }

  getNextQuality() {
    const cfg = excel.Equip_Recast[this.qualityNowId];
    return excel.Quality_quality[2 * 1000 + cfg.Quality + 1];
  }

  getAddAttr() {
    const info = excel.Equip_Equip[this.posStage];
    const cfg = excel.Equip_Recast[this.qualityNowId];
    const scheme = excel.Equip_AddScheme[info.SchemeID];
    const fix = excel.Equip_EquipPrefix[cfg.Quality];
  }

  getNextAddAttr() {
    const info = excel.Equip_Equip[this.posStage];
    const cfg = excel.Equip_Recast[this.qualityNowId];
    const scheme = excel.Equip_AddScheme[info.SchemeID];
    const fix = excel.Equip_EquipPrefix[cfg.Quality];
  }
}




window["PBClassMap"]["PB_t_EquipInfo"] = PB_t_EquipInfo;