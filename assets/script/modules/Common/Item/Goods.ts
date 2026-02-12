import { _decorator, Animation, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../../GM/Utils/Utils';
import { UIGreatItemDetailUIarg } from './UIGreatItemDetail';
const { ccclass, property } = _decorator;

export enum eGoodsType {
  Currency = 1,   // 1.货币资源，不占背包格子（虚拟物品）
  Material = 2,   // 2.材料
  Gem = 3,        // 3.宝石
  Equip = 4,      // 4.装备
  GunSkin = 5,    // 5.枪械皮肤
  CoreSkin = 6,   // 6.核心皮肤
  EquipBox = 7,   // 7.随机装备箱子
  GemBox = 8,     // 8.随即宝石袋子
  RoleSkin = 9,   // 9.角色皮肤
  MechaChip = 14, // 10.机甲芯片
  LvBox = 16,     //11.等级箱子
  OptionalBox = 17, //12.自选箱子
  ChipBox = 18,   //13.钥匙碎片箱子
  UpLvBox = 19,   //14.升级宝箱
}

export type showOptions = {
  num?: boolean | number;           // 显示数量 true显示背包数量，false不显示，num 显示指定数量
  name?: boolean;                   // 是否显示name
  showMask?: boolean;               // 是否显示遮罩
  showLock?: boolean;               // 是否显示锁定
  showGeted?: boolean;              // 是否显示已领取
  showNew?: boolean;                // 是否显示新标记
  selected?: boolean;               // 是否选中
  type?: number;                    // 宝石类型
  gemPos?: number;
  used?: boolean;                   // 宝石或皮肤是否在使用 
  stage?: number;                   // 装备阶级
  level?: number;                   // 装备等级
  gems?: number[];                  // 装备宝石品质列表
  stars?: number;                   // 皮肤星级
  showEffect?: boolean;             // 是否显示可领取特效
  showHaveNum?: boolean;              //是否显示已拥有的数量
  showInfoNum?: number;              // 点击道具详情显示的数量      
  showUseBtn?: boolean;              //点击道具详情页面是否显示使用按钮   
  showRewardAni?: boolean;           // 点击道具详情页面是否显示领取特效
  onClick?: ((...args: any) => void) | boolean; // 点击回调true 为默认回调 false 为不回调 否则为指定回调
}

@ccclass('Goods')
export class Goods extends Component {
  @property(Sprite)
  private quality: Sprite = null;           // 品质图
  @property(Sprite)
  private icon: Sprite = null;              // 图标
  @property(Node)
  private mask: Node = null;                // 遮罩
  @property(Node)
  private selected: Node = null;            //已选中
  @property(Node)
  private geted: Node = null;               //已获取
  @property(Node)
  private locked: Node = null;              //已上锁
  @property(Node)
  private isNew: Node = null;               //新获取
  @property(Node)
  private effect: Node = null;              //待领取特效
  @property(Label)
  private num: Label = null;                // 道具数量
  @property(Label)
  private itemName: Label = null;               // 道具名称

  @property(Node)
  private attach: Node = null;              // 附加节点,所有其他附加节点都需要放到该节点下

  @property(Node)
  private gem: Node = null;                 //宝石特有节点
  private gemType: Sprite = null;           //宝石类型
  private gemUsed: Node = null;             //宝石是否被使用

  @property(Node)
  private equip: Node = null;               //装备特有节点
  private equipStage: Label = null;         //装备阶级
  private equipLevel: Label = null;         //装备等级
  private equipGems: Node = null;           //装备宝石

  @property(Node)
  private skin: Node = null;                //皮肤特有节点

  @property(Node)
  private rewardAni1: Node = null;            //获得道具时的特效节点
  @property(Node)
  private rewardAni2: Node = null;            //获得道具时的特效节点

  @property(Node)
  private mechaChip: Node = null;            //机甲芯片特有节点
  private mechaChipLv: Label = null;         //机甲芯片等级

  private equip_stage_formate: string;
  private equip_level_formate: string;

  private _goods: excel.IItem_itemRow;
  private _equip: excel.IEquip_EquipRow;
  private _isInitNode: boolean = false;
  private _showOptions: showOptions;

  private initNode(isEquip: boolean = false) {
    if (this._isInitNode) return;
    this._isInitNode = true;
    let utils = CocosUtils.getInstance();
    if (isEquip) {
      this.equipStage = utils.getObj('stage_bg/stage', this.equip, Label);
      this.equipLevel = utils.getObj('lv_bg/lv', this.equip, Label);
      this.equipGems = utils.getObj('gems', this.equip);
      this.equip_stage_formate = this.equipStage.string;
      this.equip_level_formate = this.equipLevel.string;
    } else {
      if (this._goods.I_Type == eGoodsType.Gem) {
        this.gemType = utils.getObj('type', this.gem, Sprite);
        this.gemUsed = utils.getObj('used', this.gem);
      }
    }
  }

  /**
   * 初始化物品
   * @param goodId 物品id
   * @param showOptions 显示参数
   */
  public init(goodsId: number, showOptions: showOptions = {}) {
    const defaultShowOptions = {
      num: true,
      onClick: true,
    }
    this._goods = excel.Item_item[goodsId];
    this._showOptions = { ...defaultShowOptions, ...showOptions };
    this.initNode();
    Utils.setSpriteFrame(this.quality, Utils.getQualityInfo(goodsId).QualityFrame, SpriteType.quaility);
    Utils.setSpriteFrame(this.node.getChildByPath("num_bg").getComponent(Sprite), Utils.getQualityInfo(goodsId).QualityLogo, SpriteType.quaility);
    let itemSpriteType = showOptions.type ? showOptions.type : SpriteType.icon;
    Utils.setSpriteFrame(this.icon, Utils.getItemInfo(goodsId).Icon, itemSpriteType);
    // let numBg = this.node.getChildByPath("tydi");
    this.mask.active = this._showOptions.showMask;
    this.locked.active = this._showOptions.showLock;
    this.geted.active = this._showOptions.showGeted;
    this.selected.active = this._showOptions.selected;
    this.isNew.active = this._showOptions.showNew;
    this.effect.active = this._showOptions.showEffect;
    this.rewardAni1.active = this._showOptions.showRewardAni && this._goods.Quality >= 4;
    if (this._showOptions.showRewardAni && this._goods.Quality >= 4) {
      this.rewardAni1.getComponent(Animation).play();
    }
    this.rewardAni2.active = this._showOptions.showRewardAni && this._goods.Quality >= 5;
    if (this._showOptions.showRewardAni && this._goods.Quality >= 5) {
      this.rewardAni2.getComponent(Animation).play();
    }
    this.attach.children.forEach(item => item.active = false);
    if (typeof this._showOptions.num === 'boolean') {
      if (this._showOptions.num) {
        this.num.node.parent.active = true;
        // numBg.active = true
        this.num.string = GM.player.bagMap.Get(goodsId).itemNum.toString();
      } else {
        this.num.node.parent.active = false;
        // numBg.active = false
      }
    } else {
      this.num.node.parent.active = true;
      // numBg.active = true
      this.num.string = this._showOptions.num.toString();
    }
    if (this._showOptions.name) {
      this.itemName.node.active = true;
      this.itemName.string = this._goods.Name;
    }
    /**============================以上为通用节点逻辑请勿随意改动============================= */

    /**=========================以下为附加节点逻辑可根据需要进行扩充=========================== */

    // 更新宝石相关节点
    if (this._goods.I_Type == eGoodsType.Gem) {
      this.updateGem();
    }
    // 更新装备相关节点
    else if (this._goods.I_Type == eGoodsType.Equip) {
      this.updateEquip();
    }
    else if (this._goods.I_Type == eGoodsType.GunSkin || this._goods.I_Type == eGoodsType.CoreSkin || this._goods.I_Type == eGoodsType.RoleSkin) {
      this.updateSkin();
    } else if (this._goods.I_Type == eGoodsType.MechaChip) {
      this.updateMechaChip();
    } else if (this._goods.I_Type == eGoodsType.LvBox || this._goods.I_Type == eGoodsType.OptionalBox || this._goods.I_Type == eGoodsType.ChipBox || this._goods.I_Type == eGoodsType.UpLvBox) {
      this.updateBox();
    }
    // 更新材料相关节点
    else {
      this.updateItem();
    }

    return this;
  }
  /**
   * 初始化装备
   * @param equipId 装备id
   * @param showOptions 显示参数
   */
  public initEquip(equipId: number, showOptions: showOptions = {}) {
    const defaultShowOptions = {
      num: true,
      onClick: true,
    }
    const equip = GM.player.equipSystem.equipInfoMap.Get(equipId);
    this._equip = excel.Equip_Equip[equip.posStage];
    const cfg = excel.Equip_Recast[equip.qualityNowId];
    this._showOptions = { ...defaultShowOptions, ...showOptions };
    this.initNode(true);
    Utils.setSpriteFrame(this.quality, Utils.getEquipQualityInfo(cfg.Quality).QualityFrame, SpriteType.quaility);
    Utils.setSpriteFrame(this.node.getChildByPath("num_bg").getComponent(Sprite), Utils.getEquipQualityInfo(cfg.Quality).QualityLogo, SpriteType.quaility);
    let itemSpriteType = showOptions.type ? showOptions.type : SpriteType.icon;
    Utils.setSpriteFrame(this.icon, this._equip.Icon, itemSpriteType);
    // let numBg = this.node.getChildByPath("tydi");
    this.mask.active = this._showOptions.showMask;
    this.locked.active = this._showOptions.showLock;
    this.geted.active = this._showOptions.showGeted;
    this.selected.active = this._showOptions.selected;
    this.isNew.active = this._showOptions.showNew;
    this.effect.active = this._showOptions.showEffect;
    this.rewardAni1.active = this._showOptions.showRewardAni && cfg.Quality >= 4;
    if (this._showOptions.showRewardAni && cfg.Quality >= 4) {
      this.rewardAni1.getComponent(Animation).play();
    }
    this.rewardAni2.active = this._showOptions.showRewardAni && cfg.Quality >= 5;
    if (this._showOptions.showRewardAni && cfg.Quality >= 5) {
      this.rewardAni2.getComponent(Animation).play();
    }
    this.num.node.parent.active = false;
    if (this._showOptions.name) {
      this.itemName.node.active = true;
      this.itemName.string = this._equip.Name;
    }
    this.updateEquip();
    return this;
  }

  public get isSelected() {
    return this.selected.active;
  }

  public setSelected(state: boolean) {
    this.selected.active = state;
    return this;
  }

  public setisNew(state: boolean) {
    this.isNew.active = state;
    return this;
  }

  public setGeted(state: boolean) {
    this.geted.active = state;
    return this;
  }

  public getIiemId() {
    return this._goods?.Item_id ?? 0;
  }

  /**
   * 更新材料
   */
  private updateItem() {
    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {

          GM.UIMgr.Open(UIEnum.UIItemtip, {
            id: this._goods.Item_id,
            num: this.GetGoodsNum(),
          } as any);
        }, this);
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, this._showOptions.onClick, this);
      }
    }
  }

  /**
   * 更新宝石
   */
  private updateGem() {
    this.gem.active = true;
    this.gemUsed.active = this._showOptions.used;
    this.gemType.node.active = true;
    if (this._showOptions.gemPos) {
      //存在部位
      Utils.setSpriteFrame(this.gemType, Utils.getPositionInfo(this._showOptions.gemPos).path);
    } else {
      this.gem.active = false;
    }
    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {
          GM.UIMgr.Open(UIEnum.UIItemtip, {
            id: this._goods.Item_id,
            num: this.GetGoodsNum(),
            showUse: false,
          } as any);
        }, this);
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, this._showOptions.onClick, this);
      }
    }
  }
  //获取显示的道具数量
  private GetGoodsNum(): number {
    if (this._showOptions.showHaveNum) {
      //显示已经拥有的数量
      return GM.player.bagMap.Get(this._goods.Item_id).itemNum;
    }
    if (this._showOptions.showInfoNum) {
      // 传入数量了
      return this._showOptions.showInfoNum;
    }
    if (typeof this._showOptions.num === 'boolean') {
      //没指定时的数量
      return GM.player.bagMap.Get(this._goods.Item_id).itemNum
    }
    //默认指定的数量
    return this._showOptions.num;
  }
  /**
   * 更新皮肤
   */
  private updateSkin(): void {
    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {
          if (this._goods.I_Type === 5) {
            GM.UIMgr.Open(UIEnum.UISpearUse, { spearId: this._goods.Item_id, showBtn: false } as any);
          } else {
            GM.UIMgr.Open(UIEnum.UIGreatItemDetail, {
              itemId: this._goods.Item_id,
            } as UIGreatItemDetailUIarg);
          }
        }, this);
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, this._showOptions.onClick, this);
      }
    }
  }
  /**
   *  更新装备
   */
  private updateEquip() {
    this.equip.active = true;
    if (this._showOptions.stage !== undefined) {
      this.equipStage.node.parent.active = true;
      this.equipStage.string = this.equip_stage_formate.replace('%d', this._showOptions.stage.toString());
    } else {
      this.equipStage.node.parent.active = false;
    }
    if (this._showOptions.level !== undefined) {
      this.equipLevel.node.parent.active = true;
      this.equipLevel.string = this.equip_level_formate.replace('%d', this._showOptions.level.toString());
    } else {
      this.equipLevel.node.parent.active = false;
    }
    if (this._showOptions.gems !== undefined) {
      this.equipGems.active = true;
      this.equipGems.children.forEach((child, index) => {
        if (this._showOptions.gems[index]) {
          child.children[0].active = true;
          Utils.setSpriteFrame(child.children[0].getComponent(Sprite), this.getGemQualityMiniIcon(this._showOptions.gems[index]), SpriteType.role);
          child.getComponent(Sprite).enabled = false;
        } else {
          child.children[0].active = false;
          child.getComponent(Sprite).enabled = true;
        }
      });
    } else {
      this.equipGems.active = false;
    }
    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        // 暂无默认点击事件
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, this._showOptions.onClick, this);
      }
    }
  }

  /**
   * 更新宝箱详情
   */
  private updateBox(): void {
    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {
          GM.UIMgr.Open(UIEnum.UIBoxItemtip, {
            id: this._goods.Item_id,
            num: this._showOptions.num,
            showUseBtn: this._showOptions.showUseBtn
          } as any);
        }, this);
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {
          GM.UIMgr.Open(UIEnum.UIBoxItemtip, {
            id: this._goods.Item_id,
            num: this._showOptions.num,
            showUseBtn: this._showOptions.showUseBtn
          } as any);
        }, this);
      }
    }
  }

  updateMechaChip() {
    this.mechaChip.active = true;
    this.mechaChipLv = this.mechaChip.getChildByPath('lv_bg/lv').getComponent(Label);
    if (this._showOptions.level !== undefined) {
      this.mechaChipLv.node.parent.active = true;
      this.mechaChipLv.string = `${this._showOptions.level}级`;
    } else {
      this.mechaChipLv.node.parent.active = false;
    }

    // 重新绑定点击事件
    this.node.off(Button.EventType.CLICK);
    if (typeof this._showOptions.onClick === 'boolean') {
      // 默认点击事件
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, () => {
          GM.UIMgr.Open(UIEnum.UIMechaChipDetails, this._goods.Item_id as any);
        }, this);
      }
    } else {
      if (this._showOptions.onClick) {
        this.node.on(Button.EventType.CLICK, this._showOptions.onClick, this);
      }
    }
  }

  private getGemTypeIcon(type: number) {
    return `${type}`;
  }

  private getGemQualityMiniIcon(quality: number) {
    return `钻石显示_${quality}`;
  }
}