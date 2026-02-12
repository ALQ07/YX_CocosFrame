import { _decorator, Button, Component, instantiate, Label, Node, Sprite, Toggle } from 'cc';
import { PB_t_ArrayAttr } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import { PB_t_EquipInfo } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EquipItemData } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipSystem';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
/**当前装备的详情界面 */
@ccclass('UIWearEquipDetails')
export class UIWearEquipDetails extends Component {
  private forgeNode: Node = null;

  private curEquipNameLab: Label = null;
  private curEquipLvLab: Label = null;
  private curEquipLv1Lab: Label = null;
  private curEquipQuailtyLab: Label = null;
  private curTopBgSpr: Sprite = null;
  private curEquipIconSpr: Sprite = null;
  private curEquipIconBgSpr: Sprite = null;
  private curAttrsNode: Node = null;
  private curSubAttrsNode: Node = null;   //附加属性
  private toggleGroup: Node = null;
  private toggle1: Node = null;
  private toggle2: Node = null;
  private gem: Node = null;
  private effect: Node = null;

  private _curPos: number;
  private _uniteIds: number[];
  private other: boolean = false;   //是否是其他角色的

  /**
   * 显示当前装备的详情界面
   * @param data  穿戴的装备
   */

  protected onLoad(): void {
    this.initNode();
    this.initEvent();
  }

  start() {
    let arg = this.node.getComponent(UIComponent).arg;
    if (arg.other) {
      this.other = true;
      this.showOtherUI(arg.info, arg.otherData);
    } else {
      this.other = false;
      this.showUI(arg.info);
    }
    this._uniteIds = arg.data;
    this._curPos = arg.info.position;
    this.showGem(arg.otherData);
  }

  initNode() {
    let utils = CocosUtils.getInstance();

    this.forgeNode = utils.getObj('equipment_details/forgeBtn', this.node);
    this.curEquipNameLab = utils.getObj('equipment_details/Top/Name/nameLab', this.node, Label);
    this.curEquipLvLab = utils.getObj('equipment_details/Top/icon/Lv', this.node, Label);
    this.curEquipLv1Lab = utils.getObj('equipment_details/Top/quailty/quailty_label', this.node, Label);
    this.curEquipQuailtyLab = utils.getObj('equipment_details/Top/quailty2/quailty', this.node, Sprite);
    this.curTopBgSpr = utils.getObj('equipment_details', this.node, Sprite);
    this.curEquipIconSpr = utils.getObj('equipment_details/Top/icon/Icon', this.node, Sprite);
    this.curEquipIconBgSpr = utils.getObj('equipment_details/Top/icon/Box', this.node, Sprite);
    this.curAttrsNode = utils.getObj('equipment_details/effect/effectLayout', this.node);
    this.curSubAttrsNode = utils.getObj('equipment_details/effect/effectSubLayout', this.node);

    //this.toggleGroup = utils.getObj('equipment_details/ToggleGroup', this.node);
    this.toggle1 = utils.getObj('equipment_details/ToggleGroup/Toggle1', this.node);
    this.toggle2 = utils.getObj('equipment_details/ToggleGroup/Toggle2', this.node);
    this.gem = utils.getObj('equipment_details/gem', this.node);
    this.effect = utils.getObj('equipment_details/effect', this.node);
  }

  initEvent() {
    this.forgeNode.on(Button.EventType.CLICK, this.onForge, this);
    this.toggle1.on(Toggle.EventType.CLICK, this.onToggle, this)
    this.toggle2.on(Toggle.EventType.CLICK, this.onToggle, this)
  }

  onToggle(e: Toggle) {
    let idnex = e.target == this.toggle1 ? 0 : 1;
    this.gem.active = idnex == 0;
    this.effect.active = !this.gem.active;
  }

  showGem(otherData?: any) {
    if (this.other) {
      this.gem.children.forEach((item, index) => {
        this.updateOtherSingleGem(item, this._uniteIds[index], index, otherData);
      });

    } else {
      this.gem.children.forEach((item, index) => {
        this.updateSingleGem(item, this._uniteIds[index], index);
      });
    }

  }
  showGemAttrUI(cfg: excel.IGem_GemRow, item: Node) {
    if (!cfg) return;
    const attrs = cfg.Gem_Attr;
    let desc = cfg.GemDesc;
    let index = 0;
    desc = desc.replace(/%d/g, () => {
      let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
      let replaceValue: string = "";
      if (attr.IsTime) {
        replaceValue = attr.valuetype == 1 ? (attrs[index][1] / attr.IsTime).toString() : (attrs[index][1] / attr.IsTime) / 100 + '%';
      } else {
        replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
      }
      index++;
      return replaceValue;
    })

    item.getChildByPath('show/Label').getComponent(Label).string = desc;
  }
  updateSingleGem(item: Node, id: number, index: number) {
    this.forgeNode.active = true;
    let noData = item.getChildByPath('Label-001');
    let show = item.getChildByPath('show');
    if (!id) {
      noData.active = true;
      show.active = !noData.active;
    } else {
      noData.active = false;
      show.active = !noData.active;
      let info = GM.player.equipSystem.gemInfo.Get(id);
      item.getChildByPath('show/Goods').getComponent(Goods).init(info.qualityId, { num: false, onClick: false });
      this.showGemAttrUI(excel.Gem_Gem[info.gemId], item);
      let lock = item.getChildByPath('show/lock');
      let lockSpr = lock.getChildByPath('Sprite');
      let unLockSpr = lock.getChildByPath('Sprite-001');
      let btn = item.getChildByPath('show/Button');
      lockSpr.active = info.lock ? true : false;
      unLockSpr.active = !lockSpr.active;
      lock.off(Button.EventType.CLICK);
      lock.on(Button.EventType.CLICK, () => {
        GM.Network.SendMsg(10707, { uniteId: id }, (proto, data: any) => {
          if (data.code == 0) {
            lockSpr.active = !lockSpr.active;
            unLockSpr.active = !lockSpr.active;
            // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_GEM);
          }
        }, this);
      }, this);
      btn.off(Button.EventType.CLICK);
      btn.on(Button.EventType.CLICK, () => {
        GM.Network.SendMsg(10709, { uniteId: id, pos: index }, (proto, data: any) => {
          if (data.code == 0) {
            this.updateSingleGem(item, 0, index);
            // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_WEAR_EQUIP, pos);
            // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_GEM);
          }
        }, this);
      }, this);
    }
  }

  updateOtherSingleGem(item: Node, id: number, index: number, data) {
    this.forgeNode.active = false;
    let noData = item.getChildByPath('Label-001');
    let show = item.getChildByPath('show');
    if (!id) {
      noData.active = true;
      show.active = !noData.active;
    } else {
      noData.active = false;
      show.active = !noData.active;
      let info = data.equipInfo.gemInfo[id];
      item.getChildByPath('show/Goods').getComponent(Goods).init(info.qualityId, { num: false, onClick: false });
      this.showGemAttrUI(excel.Gem_Gem[info.gemId], item);
      let lock = item.getChildByPath('show/lock');
      let lockSpr = lock.getChildByPath('Sprite');
      let unLockSpr = lock.getChildByPath('Sprite-001');
      let btn = item.getChildByPath('show/Button');
      btn.active = false;
      lock.active = false;
      lockSpr.active = info.lock ? true : false;
      unLockSpr.active = !lockSpr.active;
    }
  }

  showUI(info: EquipItemData) {
    const attrs = GM.player.equipSystem.getEquipAttr(info.uuid, true);
    this.showTopUI(info.uuid, info.lv, [this.curEquipNameLab, this.curEquipLvLab, this.curEquipLv1Lab, this.curEquipQuailtyLab, this.curTopBgSpr, this.curEquipIconBgSpr, this.curEquipIconSpr], info);
    this.showAttrUI(this.curAttrsNode, attrs.base_attrs);
    this.showAttrUI(this.curSubAttrsNode, attrs.attach_attrs);
  }

  showOtherUI(info: EquipItemData, otherData) {
    const attrs = this.getEquipAttrOther(info.uuid, true, otherData)
    this.showTopUI(info.uuid, info.lv, [this.curEquipNameLab, this.curEquipLvLab, this.curEquipLv1Lab, this.curEquipQuailtyLab, this.curTopBgSpr, this.curEquipIconBgSpr, this.curEquipIconSpr], info);
    this.showAttrUI(this.curAttrsNode, attrs.base_attrs);
    this.showAttrUI(this.curSubAttrsNode, attrs.attach_attrs);
  }

  showTopUI(equipUuid: number, lv: number, [EquipNameLab, EquipLvLab, EquipLv1Lab, EquipQuailtyLab, TopBgSpr, EquipIconBgSpr, EquipIconSpr], info) {
    this.node.getChildByPath('equipment_details/Top/Goods').getComponent(Goods).initEquip(equipUuid, {
      num: false,
      level: lv,
      stage: info.stage,
      type: SpriteType.equip,
      onClick: () => {

      }
    });
    let equip = GM.player.equipSystem.equipInfoMap.Get(equipUuid);
    let equipInfo = excel.Equip_Equip[equip.posStage];
    let cfg = excel.Equip_Recast[equip.qualityNowId];
    let qualityInfo = Utils.getEquipQualityInfo(cfg.Quality);
    EquipNameLab.string = equipInfo.Name;
    EquipLvLab.string = `${equipInfo.stage}阶`;
    EquipLv1Lab.string = lv.toString();
    // EquipQuailtyLab.color = color(qualityInfo.QualityColor);
    Utils.setSpriteFrame(EquipQuailtyLab, qualityInfo.QualityString, SpriteType.quaility);
    // EquipQuailtyLab.string = `${itemInfo.stage}阶`;
    // Utils.setSpriteFrame(EquipQuailtyLab, qualityInfo.QualityString, SpriteType.quaility);
    Utils.setSpriteFrame(TopBgSpr, qualityInfo.QualityDiFrame, SpriteType.quaility);
    Utils.setSpriteFrame(EquipIconBgSpr, qualityInfo.QualityFrame, SpriteType.quaility);
    Utils.setSpriteFrame(EquipIconSpr, equipInfo.Icon, SpriteType.equip);
  }

  showAttrUI(attrsNode: Node, data: { attr: string, value: number }[]) {
    attrsNode.children.forEach(one => one.active = false);
    data.forEach((value, index) => {
      let item = attrsNode.children[index];
      if (!item) {
        item = instantiate(attrsNode.children[0]);
        item.parent = attrsNode;
      }
      item.active = true;
      item.getChildByPath('label').getComponent(Label).string = value.attr;
      item.getChildByPath('Num').getComponent(Label).string = value.value.toString();
    });
  }

  onForge() {
    GM.UIMgr.Open(UIEnum.UIEquipmentForge, this._curPos as any)
    GM.UIMgr.Close(this.node);
  }


  getEquipAttrOther(equipId: number, addForge?: boolean, data?: any) {
    let base_attrs: { id: number, attr: string, value: number }[] = [];
    let attach_attrs: { id: number, attr: string, value: number }[] = [];
    const equip: PB_t_EquipInfo = data.equipInfo.equipInfoMap.Get(equipId);
    const item = excel.Equip_Equip[equip.posStage];
    // 基础属性
    base_attrs = equip.getBaseAttr();
    // 强化等级属性
    if (addForge) {
      const lvinfo = excel.Equip_Forge[data.equipInfo.equipLvMap[item.Position]];
      lvinfo.property.forEach(attr => {
        if (attr[1]) {
          //值存在
          base_attrs.push({ id: attr[0], attr: attr[0] !== 102 ? excel.Attr_Attr[attr[0]].name : '强化', value: attr[1] });
        }
      });
    }
    // 附属属性
    if (equip && equip.addAttr) {
      Object.values(equip.addAttr).forEach((one: PB_t_ArrayAttr) => {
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
}


