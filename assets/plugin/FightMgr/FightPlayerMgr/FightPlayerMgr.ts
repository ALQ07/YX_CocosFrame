import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import UnitFactory from "../../Fighting/UnitFactory";
import UnitCore from "../../Fighting/Units/UnitCore";
import UnitPlayer from "../../Fighting/Units/UnitPlayer";
import { FightType, PlayerAllAttrs } from "../../FightUtils";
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
    // asc.ApplyGameplayEffectToSelf(GEffectLib.NormalBullet.SharedInstance);
    // GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, 200001);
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
    for (let i = 0; i < geIds.length; i++) {
      this.asc.ApplyGameplayEffectToSelf(GEffectLib.GameplayEffectMap[geIds[i]].SharedInstance);
    }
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
    if (!Fighting.Instance.ownerId) {
      Fighting.Instance.ownerId = arg.playerId;
    }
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
        Fighting.Instance.start();
      }
    } else {
      this.initPlayer1(arg);
    }
  }

  initBulletNum() {
    const asc = this.getPlayerAscByPlayerId(Fighting.Instance.playerId);
    const bulletNum = asc.GetAttributeCurrentValue(GAttrLib.GunCapacity);
    const finalBulletNum = Math.ceil(bulletNum * (1 + asc.GetAttributeCurrentValue(GAttrLib.GunCapacity_addp)));
    asc.AttributeAggregators.get(GAttrLib.GunCapacity).ProcessedAttribute.SetMaxValue(finalBulletNum);
    asc.AttributeAggregators.get(GAttrLib.GunCapacity).ProcessedAttribute.SetBaseValue(finalBulletNum);
  }

  updateBulletNum() {
    const MaxBulletNum = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.MaxValue;
    const bulletNum = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.CurrentValue;
    Fighting.Instance.fightUI?.updateBulletNum(MaxBulletNum, bulletNum);
  }

  updateHp() {
    const maxhp = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
    const hp = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
    Fighting.Instance.fightUI?.updatePlayerHp(maxhp, hp);
    if (hp <= 0) {
      Fighting.Instance.gameOver(false);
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
    const selectNum = this.getPlayerAscByPlayerId(Fighting.Instance.playerId).GetAttributeCurrentValue(GAttrLib.SkillSelectNum);
    if (selectNum === 0) return;
    if (!FightConfig.isTest) {
      if (Fighting.Instance.fightType === FightType.Local) {
        Fighting.Instance.pause();
      }
      Fighting.Instance.fightUI?.openSkillChoose();
    }
  }

  skillSelectEnd() {
    this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillSelectNumDown.SharedInstance);
    this.showSkillSelect();
  }

  soldierSkillSelectEnd(isTransLate: boolean) {
    // if (Fighting.Instance.fightType === FightType.Local) {
    //     Fighting.Instance.resume();
    // }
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
    this.updateHp();
    this.updateHuDun();
    this.updateJianShang();
    if (arg.playerId == Fighting.Instance.playerId) {
      this.initBulletNum();
      //各自初始化弹夹
      this.updateBulletNum();
      // 监听弹夹子弹数量
      this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
        if (newValue <= 0) {
          this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.AddShootBulletCD.SharedInstance)
        }
        this.updateBulletNum();
      });
    }

    // 监听血量
    this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      const maxHp = attribute.MaxValue;
      const hp = attribute.CurrentValue;
      Fighting.Instance.addText((oldValue - newValue).toString(), { x: (hp / maxHp - 0.5) * 1000, y: this.player1.playerUnit.position.y + 150 }, data);
      this.updateHp();
      FightEventMgr.Instance.Emit(FightEventList.TRIGGER_WALLHP_CHANGE, { self: this.player1.playerUnit, target: null, extra: newValue - oldValue });
      //城墙掉血 播放受击动画
      if (oldValue > newValue) {
        Fighting.Instance.fightUI?.playHitShakeAnimation();
      }
    });

    // 监听免疫次数
    this.player1.asc.AttributeAggregators.get(GAttrLib.WallImmunityTimes).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      const hpAttr = this.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base;
      const maxHp = hpAttr.MaxValue;
      const hp = hpAttr.CurrentValue;
      Fighting.Instance.addText('免疫', { x: (hp / maxHp - 0.5) * 1000, y: this.player1.playerUnit.position.y + 150 }, data);
      this.updateHuDun();
      FightEventMgr.Instance.Emit(FightEventList.TRIGGER_IMMUNITY_CHANGE, { self: this.player1.playerUnit, target: data.geSpec.Source.unit, extra: newValue - oldValue });
    });

    // 监听减伤
    this.player1.asc.AttributeAggregators.get(GAttrLib.ReduceNum).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
      this.updateBulletNum();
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
      if (newValue <= 0) {
        asc.ApplyGameplayEffectToSelf(GEffectLib.AddShootBullet.SharedInstance)
      }
    });
    if (arg.playerId == Fighting.Instance.playerId) {
      this.initBulletNum();
      //各自初始化弹夹
      this.updateBulletNum();
      // 监听弹夹子弹数量
      this.getPlayerAscByPlayerId(Fighting.Instance.playerId).AttributeAggregators.get(GAttrLib.GunCapacity).base.RegisterPostCurrentValueChange((attribute: AttributeBase, oldValue: number, newValue: number) => {
        if (newValue <= 0) {
          this.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.AddShootBulletCD.SharedInstance)
        }
        this.updateBulletNum();
      });
    }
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
    FightPlayerMgr._instance = null;
  }

}