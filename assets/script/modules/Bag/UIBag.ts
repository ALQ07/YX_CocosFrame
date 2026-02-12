import { _decorator, Button, Component, Node, ScrollView } from 'cc';
import { EventList } from 'db://assets/GM/EventMgr/EventList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { ChipItemData, EquipItemData, GemItemData } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipSystem';
import { MaterialItemData } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Player';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { CLoopScroll, UpdateItem } from '../Common/CLoopScroll';
import { Dropdown } from '../Common/Item/Dropdown';
import { Goods } from '../Common/Item/Goods';
import { UIGreatItemDetailUIarg } from '../Common/Item/UIGreatItemDetail';
import { UIEquipGemSetting } from '../Equipment/UIEquipGemSetting';
import { equipRed } from '../RedPacket/equipRed';
import { ItemRed } from '../RedPacket/ItemRed';
import { Gem1 } from '../RedPointList/Gem1';
const { ccclass, property } = _decorator;

@ccclass('UIBag')
export class UIBag extends Component {
  private tabsNode: Node = null;
  private viewsNode: Node = null;
  private gemScv: ScrollView = null;
  private equipScv: ScrollView = null;
  private materialsScv: ScrollView = null;
  private chipScv: ScrollView = null;
  private gemSelect: Dropdown = null;
  private gemSynthesisNode: Node = null;
  private equipResolveNode: Node = null;
  private chipResolveNode: Node = null;

  private gemDatas: GemItemData[];
  private equipDatas: EquipItemData[];
  private materialsDatas: MaterialItemData[];
  private chipDatas: ChipItemData[];

  private filter_pos: number = 0;
  private currentTab: number = 0;
  private curGemUUID: number = 0;

  protected onLoad(): void {
    this.initNode();
    this.init();
  }

  start() { }

  update(deltaTime: number) { }

  initNode() {
    let utils = CocosUtils.getInstance();
    this.tabsNode = utils.getObj('btnGroup', this.node);
    this.viewsNode = utils.getObj('views', this.node);

    this.tabsNode.children.forEach((tab, index) => {
      tab.on(Button.EventType.CLICK, () => {
        this.currentTab = index;
        this.initTab();
      });
    });

    this.equipScv = utils.getObj('views/bag1/ScrollView', this.node, ScrollView);
    this.gemScv = utils.getObj('views/bag2/ScrollView', this.node, ScrollView);
    this.materialsScv = utils.getObj('views/bag3/ScrollView', this.node, ScrollView);
    this.chipScv = utils.getObj('views/bag4/ScrollView', this.node, ScrollView);
    this.gemSelect = utils.getObj('views/bag2/Dropdown', this.node, Dropdown);
    this.gemSynthesisNode = utils.getObj('views/bag2/btn_synthesized', this.node);
    this.equipResolveNode = utils.getObj('views/bag1/btn_synthesized', this.node);
    this.chipResolveNode = utils.getObj('views/bag4/btn_synthesized', this.node);

  }
  DecideEquipOrder(uuid: number, alreadyEquipAttack: number[]) {
    let equipInfo: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap.Get(uuid);
    let itemRow: excel.IEquip_EquipRow = excel.Equip_Equip[equipInfo.posStage];
    let postion = itemRow.Position;
    //待装备属性
    let equipAttack: number = equipInfo.getBaseAttr()[0].value;
    Object.values(equipInfo.addAttr).forEach((item: PB_t_ArrayAttr) => {
      if (item.AttrId == 102)
        equipAttack += item.AttrNum;
    });
    // if (itemRow.Quality > itemRow2.Quality || itemRow.stage > itemRow2.stage) {
    //     return 1;
    // }
    if (equipAttack > alreadyEquipAttack[postion]) {
      return equipAttack;
    }
    return 0;
  }
  init() {
    let alreadyEquipAttack: number[] = []
    for (let pos = 1; pos <= 6; ++pos) {
      let equip2Info: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[pos]];
      //已装备属性
      let attack: number = equip2Info.getBaseAttr()[0].value;
      Object.values(equip2Info.addAttr).forEach((item: PB_t_ArrayAttr) => {
        if (item.AttrId == 102)
          attack += item.AttrNum;
      });
      alreadyEquipAttack[pos] = attack;
    }
    this.gemDatas = GM.player.equipSystem.getGemsDataInBag(this.filter_pos, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
    this.equipDatas = GM.player.equipSystem.getEquipDataInBag((a, b) => {
      let orderA = this.DecideEquipOrder(a.uuid, alreadyEquipAttack)
      let orderB = this.DecideEquipOrder(b.uuid, alreadyEquipAttack)
      if (orderA != 0 || orderB != 0) {
        //有装备可以替换
        if (orderA != 0 && orderB != 0 && b.position != a.position) {
          //都可以替换
          return excel.Constant_constant[78].Value3[b.position][1] - excel.Constant_constant[78].Value3[a.position][1]
        }
        return orderB - orderA;
      }
      if (b.position != a.position) {
        return excel.Constant_constant[78].Value3[b.position][1] - excel.Constant_constant[78].Value3[a.position][1]
      } else {
        if (a.stage != b.stage) {
          return b.stage - a.stage;;
        } else {
          return b.quality - a.quality
        }
      }
    });
    this.materialsDatas = GM.player.getMaterialDataInBag();
    this.chipDatas = GM.player.mechaSystem.getIdelChipArray();
    let data = GM.player.equipSystem.getGemsMix(this.gemDatas);
    this.gemSynthesisNode.getChildByPath('redPoint').active = Object.keys(data).length > 0
    this.initTab();
    this.initEvent();
    this.initList(this.gemScv.getComponent(CLoopScroll), this.gemDatas, this.updateGemItem.bind(this));
    this.initList(this.equipScv.getComponent(CLoopScroll), this.equipDatas, this.updateEquipItem.bind(this));
    this.initList(this.materialsScv.getComponent(CLoopScroll), this.materialsDatas, this.updateMaterialItem.bind(this));
    this.initList(this.chipScv.getComponent(CLoopScroll), this.chipDatas, this.updateChipItem.bind(this));
    const options = [
      { label: '全部', value: 0 },
      { label: '手套', value: 1 }, //1.手套
      { label: '头盔', value: 2 }, //2.头盔
      { label: '足具', value: 3 }, //3.足具
      { label: '衣服', value: 4 }, //4.衣服
      { label: '裤子', value: 5 }, //5.裤子
      { label: '护臂', value: 6 }, //6.护臂
    ];
    this.gemSelect.Init('全部', options, (value: number) => {
      this.filter_pos = value;
      this.gemDatas = GM.player.equipSystem.getGemsDataInBag(this.filter_pos, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
      this.gemScv.getComponent(CLoopScroll).updateData(this.gemDatas);
    });
  }

  initTab() {
    for (let i = 0; i < this.viewsNode.children.length; i++) {
      this.viewsNode.children[i].active = i === this.currentTab;
      this.tabsNode.children[i].getChildByPath('check').active = i === this.currentTab;
    }
  }

  initEvent() {
    this.gemSynthesisNode.on(Button.EventType.CLICK, () => {
      GM.EventMgr.Emit(EventList.REDPOINT_LOGINKEY, {
        id: 1,
        redName: "Gem2"
      })
      //Utils.ShowTip('一键合成');
      let gemData = GM.player.equipSystem.getGemsDataInBag(0, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
      let data = GM.player.equipSystem.getGemsMix(gemData);
      if (Object.keys(data).length > 0) {
        GM.UIMgr.Open(UIEnum.UIEquipGemMixTip, data as any);
      } else {
        Utils.ShowTip('暂无宝石可用于合成');
      }
    }, this);
    this.equipResolveNode.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Open(UIEnum.Equipment_sell);
    }, this);
    this.chipResolveNode.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Open(UIEnum.UIMechaChipDecompose)
    }, this);

    GM.EventMgr.Listen([10700, 10701, 10702, 10703, 10704, 10705, 10706, 10709, 10710, 10713, 10798, 11401, 'player.equipSystem.equipInfoMap.*'], () => {
      let alreadyEquipAttack: number[] = []
      for (let pos = 1; pos <= 6; ++pos) {
        let equip2Info: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[pos]];
        //已装备属性
        let attack: number = equip2Info.getBaseAttr()[0].value;
        Object.values(equip2Info.addAttr).forEach((item: PB_t_ArrayAttr) => {
          if (item.AttrId == 102)
            attack += item.AttrNum;
        });
        alreadyEquipAttack[pos] = attack;
      }
      this.equipDatas = GM.player.equipSystem.getEquipDataInBag((a, b) => {
        let orderA = this.DecideEquipOrder(a.uuid, alreadyEquipAttack)
        let orderB = this.DecideEquipOrder(b.uuid, alreadyEquipAttack)
        if (orderA != 0 || orderB != 0) {
          //有装备可以替换
          if (orderA != 0 && orderB != 0 && b.position != a.position) {
            //都可以替换
            return excel.Constant_constant[78].Value3[b.position][1] - excel.Constant_constant[78].Value3[a.position][1]
          }
          return orderB - orderA;
        }
        if (b.position != a.position) {
          return excel.Constant_constant[78].Value3[b.position][1] - excel.Constant_constant[78].Value3[a.position][1]
        } else {
          if (a.stage != b.stage) {
            return b.stage - a.stage;
          } else {
            return b.quality - a.quality
          }
        }
      });
      this.equipScv.getComponent(CLoopScroll).updateData(this.equipDatas);
    }, this);

    GM.EventMgr.Listen([10705, 10706, 10707, 10708, 10709, 10710, 10798, 11100, 11401, 'player.equipSystem.gemInfo.*', 'player.equipSystem.gemInfo.*.num'], () => {
      this.gemDatas = GM.player.equipSystem.getGemsDataInBag(this.filter_pos, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
      this.gemScv.getComponent(CLoopScroll).updateData(this.gemDatas);
    }, this);

    GM.EventMgr.Listen(['player.bagMap.*', 'player.bagMap.*.itemNum'], () => {
      this.materialsDatas = GM.player.getMaterialDataInBag();
      this.materialsScv.getComponent(CLoopScroll).updateData(this.materialsDatas);
    }, this);

    GM.EventMgr.Listen([12905, 12906, 12907, 12908, 12909, 'player.mechaSystem.chipInfo.*'], () => {
      this.chipDatas = GM.player.mechaSystem.getIdelChipArray();
      this.chipScv.getComponent(CLoopScroll).updateData(this.chipDatas);
    }, this);
    GM.EventMgr.Listen([10708, 'player.equipSystem.gemInfo.*'], () => {
      let gemDatas = GM.player.equipSystem.getGemsDataInBag(0, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
      let mixData = GM.player.equipSystem.getGemsMix(gemDatas);
      // let data = GM.player.equipSystem.getGemsMix(this.gemDatas);
      this.gemSynthesisNode.getChildByPath('redPoint').active = Object.keys(mixData).length > 0
    }, this);
  }

  private initList(loopScr: CLoopScroll, data: any[], updateItem: UpdateItem) {
    loopScr.setUpdateItem(updateItem);
    loopScr.updateData(data);
  }

  private updateGemItem(itemData: GemItemData, itemNode: Node) {
    itemNode.getChildByName('redPoint').getComponent(Gem1).setId(itemData.uuid);
    let isShowNew = itemData.isNew && itemNode.getChildByName('redPoint').active == false;
    itemNode.getComponent(Goods).setisNew(isShowNew)
    itemNode.getComponent(Goods).init(itemData.goodsData.id, {
      num: itemData.goodsData.num,
      showLock: itemData.locked,
      showMask: !itemData.canUse,
      showNew: isShowNew,
      used: itemData.used,
      gemPos: itemData.position,
      onClick: () => {
        const gemSettingPage = GM.UIMgr.FindByClass(UIEquipGemSetting);
        if (this.curGemUUID == itemData.uuid) {
          this.curGemUUID = 0;
          return GM.UIMgr.Close(gemSettingPage);
        }
        this.curGemUUID = itemData.uuid;
        if (gemSettingPage) {
          gemSettingPage.getComponent(UIEquipGemSetting).setUniteId(itemData.uuid);
        } else {
          GM.UIMgr.Open(UIEnum.UIEquipGemSetting, itemData.uuid as any, () => { this.curGemUUID = 0 });
        }
        if (itemData.isNew) {
          GM.Network.SendMsg(10711, { uniteId: itemData.uuid }, (proto: number, data: pb.ISCResult) => {
            if (data.code === 0) {
              this.gemDatas = GM.player.equipSystem.getGemsDataInBag(this.filter_pos, ((a, b) => b.quality !== a.quality ? b.quality - a.quality : b.goodsData.id - a.goodsData.id));
              // this.gemScv.getComponent(CLoopScroll).updateData(this.gemDatas, false, true, false);
              itemNode.getComponent(Goods).setisNew(false);
            }
          }, this);
        }
      }
    });
  }
  private updateEquipItem(itemData: EquipItemData, itemNode: Node) {
    itemNode.getChildByName('redPoint').getComponent(equipRed).setId(itemData.uuid);
    itemNode.getComponent(Goods).initEquip(itemData.uuid, {
      num: itemData.goodsData.num,
      type: SpriteType.equip,
      stage: itemData.stage,
      onClick: () => {
        GM.UIMgr.Open(UIEnum.UIEquipmentDetails, { goodId: itemData.goodsData.id, uuid: itemData.uuid } as any);
      }
    });
  }
  private updateMaterialItem(itemData: MaterialItemData, itemNode: Node) {
    itemNode.getChildByName('redPoint').getComponent(ItemRed).setId(itemData.id);
    if (itemData.goodsData.type == 5) {
      itemNode.getComponent(Goods).init(itemData.goodsData.id, {
        num: itemData.goodsData.num,
        showUseBtn: true,
        onClick: () => {
          let spearId = excel.Item_item[itemData.goodsData.id].SearchID;
          let spearResCfg = excel.Spear_SkinRes[spearId];
          let config = excel.Spear_SpearSkin[spearResCfg.SkinID];
          GM.UIMgr.Open(UIEnum.UISpearUse, { spearId: config.Cost[0][0], showBtn: true } as any);
        }
      });
      return;
    }
    if (itemData.goodsData.type == 6 || itemData.goodsData.type == 9 || itemData.goodsData.type == 15) {
      //当材料是皮肤时
      itemNode.getComponent(Goods).init(itemData.goodsData.id, {
        num: itemData.goodsData.num,
        showUseBtn: true,
        onClick: () => {
          GM.UIMgr.Open(UIEnum.UIGreatItemDetail, {
            itemId: itemData.goodsData.id,
            showUse: true,
          } as UIGreatItemDetailUIarg);
        }
      });
      return;
    }
    itemNode.getComponent(Goods).init(itemData.goodsData.id, {
      num: itemData.goodsData.num,
      showHaveNum: true,
      showUseBtn: true,
      onClick: () => {
        GM.UIMgr.Open(UIEnum.UIItemtip, {
          id: itemData.goodsData.id,
          num: GM.player.bagMap.Get(itemData.goodsData.id).itemNum,
          showUse: false,
        } as any);
      }
    });
  }
  private updateChipItem(itemData: ChipItemData, itemNode: Node) {
    itemNode.getComponent(Goods).init(itemData.goodsData.id, {
      num: false,
      level: itemData.level,
      showLock: itemData.isLock,
      onClick: () => {
        GM.UIMgr.Open(UIEnum.UIMechaChipOne, { mechaId: 0, chipUid: itemData.id, type: 1 } as any);
      }
    });
  }
}