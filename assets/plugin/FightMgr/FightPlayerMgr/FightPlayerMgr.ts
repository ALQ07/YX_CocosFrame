import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import UnitFactory from "../../Fighting/UnitFactory";
import UnitCore from "../../Fighting/Units/UnitCore";
import UnitPlayer from "../../Fighting/Units/UnitPlayer";
import { FightType, PlayerAllAttrs, ShowType } from "../../FightUtils";
import { GASCLib } from "../../GAS/GASGen/GASCLib";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { GEffectLib } from "../../GAS/GASGen/GEffectLib";
import AttributeBase from "../../GAS/Runtime/Attribute/AttributeBase";
import AbilitySystemComponent from "../../GAS/Runtime/Component/AbilitySystemComponent";
import GasHost from "../../GAS/Runtime/Core/GasHost";
import GameplayEffectSpec from "../../GAS/Runtime/Effects/GameplayEffectSpec";
import { FightEventList } from "../FightEventMgr/FightEventList";
import FightEventMgr from "../FightEventMgr/FightEventMgr";

export class FightPlayer {
  public asc: AbilitySystemComponent;
  public playerUnit: UnitPlayer;
  public coreUnit: UnitCore;
  public allAttrs: PlayerAllAttrs;
  public damageCount: { [key: number]: number } = {};

  constructor(asc: AbilitySystemComponent, playerUnit: UnitPlayer, coreUnit: UnitCore, allAttrs: PlayerAllAttrs) {
    this.asc = asc;
    this.playerUnit = playerUnit;
    this.coreUnit = coreUnit;
    this.allAttrs = allAttrs;
    this.playerUnit.asc = asc;
    this.coreUnit.asc = asc;
    this.asc.unit = playerUnit;

    Fighting.Instance.asc.InitWithPreset(asc, 1, GASCLib.AbilitySystemComponentMap[1]);
    asc.ApplyGameplayEffectToSelf(GEffectLib.NormalBullet.SharedInstance);
    this.asc.Preset.attributeIDList.forEach((id) => {
      const attrInfo = GAttrLib.getAttributeById(id);
      let value = (allAttrs.playerAttrs[id] || 0);
      if (allAttrs.playerAttrs[id] === undefined) {
        value = attrInfo.defaultValue;
      }
      this.asc.AttributeAggregators.get(id).base.Init(value);
      const typeIndex = attrInfo.uses.findIndex(one => one === 1);
      if (attrInfo.maxValue[typeIndex] > 0) {
        this.asc.AttributeAggregators.get(id).base.SetMaxValue(attrInfo.maxValue[typeIndex]);
      } else if (attrInfo.maxValue[typeIndex] < 0) {
        this.asc.AttributeAggregators.get(id).base.SetMaxValue(value);
      }
    });
  }

  public applyGeffects(geIds: number[]) {
    geIds.forEach(geId => {
      this.asc.ApplyGameplayEffectToSelf(GEffectLib.GameplayEffectMap[geId].SharedInstance);
    });
  }
}

export class FightPlayerMgr {
  private static _instance: FightPlayerMgr;
  public player1: FightPlayer = null;
  public player2: FightPlayer = null;

  public static get Instance(): FightPlayerMgr {
    if (!this._instance) {
      this._instance = new FightPlayerMgr();
    }
    return this._instance;
  }

  initPlayer(arg: { playerId: number, playerAllAttrs: PlayerAllAttrs }) {
    if (Fighting.Instance.fightType === FightType.Online) {
      if (arg.playerId === Fighting.Instance.ownerId) {
        if (!this.player1) {
          this.initPlayer1(arg);
        }
      } else {
        if (!this.player2) {
          this.initPlayer2(arg);
        }
      }
      if (this.player1 && this.player2) {
        const hp1 = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP);
        const hp2 = this.player2.asc.AttributeAggregators.get(GAttrLib.WallHP);
        if (hp2.base.MaxValue > hp1.base.MaxValue) {
          hp1.base.SetMaxValue(hp2.base.MaxValue);
          hp1.base.SetCurrentValue(hp2.base.MaxValue);
        }
        this.initPlayer1Event();
        this.initPlayer2Event();
        this.updateHp();
        this.updateHuDun();
        this.updateJianShang();
        Fighting.Instance.start();
      }
    } else {
      this.initPlayer1(arg);
      this.initPlayer1Event();
      this.updateHp();
      this.updateHuDun();
      this.updateJianShang();
    }
  }

  initBulletNum(playerId: number) {
    const asc = this.getPlayerAscByPlayerId(playerId);
    const bulletNum = asc.GetAttributeCurrentValue(GAttrLib.GunCapacity);
    const finalBulletNum = Math.floor(bulletNum * (1 + asc.GetAttributeCurrentValue(GAttrLib.GunCapacity_addp)));
    asc.AttributeAggregators.get(GAttrLib.GunCapacity).ProcessedAttribute.SetMaxValue(finalBulletNum);
    asc.AttributeAggregators.get(GAttrLib.GunCapacity).ProcessedAttribute.SetBaseValue(finalBulletNum);
  }

  updateBulletNum(playerId: number) {
    if (playerId !== Fighting.Instance.playerId) return;
    const MaxBulletNum = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.MaxValue;
    const bulletNum = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.CurrentValue;
    Fighting.Instance.fightUI?.updateBulletNum(MaxBulletNum, bulletNum);
  }

  updateHp() {
    const maxhp = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
    const hp = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
    Fighting.Instance.fightUI?.updatePlayerHp(maxhp, hp);
    if (hp <= 0) {
      Fighting.Instance.gameOver(false, 0, false);
    }
  }

  updateHuDun() {
    const huDun = this.player1.asc.AttributeAggregators.get(GAttrLib.WallImmunityTimes).base.CurrentValue;
    Fighting.Instance.fightUI?.updateHudun(huDun);
  }

  updateJianShang() {
    const jianShang = this.player1.asc.AttributeAggregators.get(GAttrLib.ReduceNum).base.CurrentValue;
    Fighting.Instance.fightUI?.updateJianShang(jianShang);
  }

  showSkillSelect() {
    const num = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).GetAttributeCurrentValue(GAttrLib.SkillSelectNum);
    if (num === 0) return;
    if (!FightConfig.isTest) {
      Fighting.Instance.fightUI?.openSkillChoose();
    }
  }

  showUnitSelect() {
    if (!FightConfig.isTest) {
      Fighting.Instance.fightUI?.openUnitChoose();
    }
  }

  showSkillTurntable() {
    const num = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).GetAttributeCurrentValue(GAttrLib.SkillRandomNum);
    if (num === 0) return;
    if (!FightConfig.isTest) {
      Fighting.Instance.fightUI?.openUITurntable();
    }
  }

  skillSelectEnd(costType: number = 0) {
    if (costType == 1) {
      this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillSelectNumDown.SharedInstance);
      this.showSkillSelect();
    }
    if (costType == 2) {
      this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillRandomNumDown.SharedInstance);
    }
  }

  soldierSkillSelectEnd(isTransLate: boolean) {
    if (isTransLate) {
      this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillSelectNumDown.SharedInstance);
      this.showSkillSelect();
    }
  }

  initPlayer1(arg: { playerId: number, playerAllAttrs: PlayerAllAttrs }) {
    const asc = new AbilitySystemComponent();
    let pos = FightConfig.playerNormalPos;
    let corePos = { x: pos.x + FightConfig.corePos.x, y: pos.y + FightConfig.corePos.y };
    if (Fighting.Instance.fightType === FightType.Online) {
      pos = FightConfig.player1Pos;
      corePos = { x: pos.x - FightConfig.corePos.x, y: pos.y + FightConfig.corePos.y };
    }
    const playerUnit = UnitFactory.createPlayer({
      id: arg.playerId,
      name: '玩家1',
      position: pos,
      size: FightConfig.playerSize,
      velocity: { x: 0, y: 0 },
      speed: 0,
      scale: 1,
      rotation: 0,
    });
    const coreUnit = UnitFactory.createCore({
      id: arg.playerId,
      name: '玩家1核心',
      position: corePos,
      size: FightConfig.coreSize,
      velocity: { x: 0, y: 0 },
      speed: 0,
      scale: 1,
      rotation: 0,
    });
    this.player1 = new FightPlayer(asc, playerUnit, coreUnit, arg.playerAllAttrs);
    this.initBulletNum(arg.playerId);
    //各自初始化弹夹
    this.updateBulletNum(arg.playerId);
  }

  initPlayer1Event() {
    // 监听弹夹子弹数量
    this.player1.asc.AttributeAggregators.get(GAttrLib.GunCapacity).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
      if (!this.player1) return;
      if (newValue <= 0) {
        this.player1.asc.ApplyGameplayEffectToSelf(GEffectLib.AddShootBulletCD.SharedInstance)
      }
      this.updateBulletNum(this.player1.playerUnit.id);
    });

    // 监听血量
    this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      if (!this.player1) return;
      const maxHp = attribute.MaxValue;
      const hp = attribute.CurrentValue;
      const change = oldValue - newValue;
      const wallActive = Fighting.Instance.fightUI?.Wall.active;
      const hpNumPos = Fighting.Instance.fightUI?.HPNum.node.position;
      const pos = wallActive ? { x: (hp / maxHp - 0.5) * 1000, y: this.player1.playerUnit.position.y + 150 } : { x: hpNumPos.x + 60, y: hpNumPos.y };
      Fighting.Instance.addText((oldValue - newValue).toString(), ShowType.DAMAGE_WALL, pos, data);
      FightEventMgr.Instance.Emit(FightEventList.TRIGGER_WALLHP_CHANGE, { self: this.player1.playerUnit, target: data.geSpec.Source.unit, extra: newValue - oldValue });
      this.updateHp();
      //城墙掉血 播放受击动画
      if (change > 0) {
        Fighting.Instance.fightUI?.playHitShakeAnimation(0.2, 4);
      }
    });

    // 监听免疫次数
    this.player1.asc.AttributeAggregators.get(GAttrLib.WallImmunityTimes).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      if (!this.player1) return;
      const hpAttr = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base;
      const maxHp = hpAttr.MaxValue;
      const hp = hpAttr.CurrentValue;
      Fighting.Instance.addText('免疫', ShowType.TIP_WALL, { x: (hp / maxHp - 0.5) * 1000, y: this.player1.playerUnit.position.y + 150 }, data);
      this.updateHuDun();
      if (data.geSpec.Source.unit instanceof UnitPlayer) return;
      FightEventMgr.Instance.Emit(FightEventList.TRIGGER_IMMUNITY_CHANGE, { self: this.player1.playerUnit, target: data.geSpec.Source.unit, extra: newValue - oldValue });
    });

    // 监听减伤
    this.player1.asc.AttributeAggregators.get(GAttrLib.ReduceNum).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
      if (!this.player1) return;
      this.updateJianShang();
    });
  }

  initPlayer2(arg: { playerId: number, playerAllAttrs: PlayerAllAttrs }) {
    const asc = new AbilitySystemComponent();
    const pos = FightConfig.player2Pos;
    const corePos = { x: pos.x + FightConfig.corePos.x, y: pos.y + FightConfig.corePos.y };
    const playerUnit = UnitFactory.createPlayer({
      id: arg.playerId,
      name: '玩家2',
      position: pos,
      size: FightConfig.playerSize,
      velocity: { x: 0, y: 0 },
      speed: 0,
      scale: 1,
      rotation: 0,
    });
    const coreUnit = UnitFactory.createCore({
      id: arg.playerId,
      name: '玩家2核心',
      position: corePos,
      size: FightConfig.coreSize,
      velocity: { x: 0, y: 0 },
      speed: 0,
      scale: 1,
      rotation: 0,
    });
    this.player2 = new FightPlayer(asc, playerUnit, coreUnit, arg.playerAllAttrs);
    asc.AttributeAggregators.get(GAttrLib.GunCapacity).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
      if (!this.player2) return;
      if (newValue <= 0) {
        asc.ApplyGameplayEffectToSelf(GEffectLib.AddShootBullet.SharedInstance)
      }
    });
    this.initBulletNum(arg.playerId);
    //各自初始化弹夹
    this.updateBulletNum(arg.playerId);
  }

  initPlayer2Event() {
    // 监听弹夹子弹数量
    this.player2.asc.AttributeAggregators.get(GAttrLib.GunCapacity).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
      if (newValue <= 0) {
        this.player2.asc.ApplyGameplayEffectToSelf(GEffectLib.AddShootBulletCD.SharedInstance)
      }
      this.updateBulletNum(this.player2.playerUnit.id);
    });
  }

  getFightPlayerById(playerId: number) {
    if (playerId == this.player1.playerUnit.id) {
      return this.player1;
    } else {
      return this.player2;
    }
  }

  getCoreByPlayerId(playerId: number) {
    if (playerId == this.player1.playerUnit.id) {
      return this.player1.coreUnit;
    } else {
      return this.player2.coreUnit;
    }
  }

  getPlayerAscByPlayerId(playerId: number) {
    if (playerId == this.player1?.playerUnit?.id) {
      return this.player1.asc;
    } else {
      return this.player2.asc;
    }
  }

  destroy() {
    GasHost.Instance.onDestroy();
    this.player1 = null;
    this.player2 = null;
    FightPlayerMgr._instance = null;
  }

}