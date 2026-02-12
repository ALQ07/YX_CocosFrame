import { AutoActiveAbilityMgr } from "../FightMgr/AutoActiveAbilityMgr/AutoActiveAbilityMgr";
import { ColliderMgr } from "../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../FightMgr/FightPlayerMgr/FightPlayerMgr";
import FrameUpdateMgr from "../FightMgr/FrameUpdateMgr/FrameUpdateMgr";
import { MonsterMgr } from "../FightMgr/MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../FightMgr/SoldierMgr/SoldierMgr";
import UnitMgr from "../FightMgr/UnitMgr/UnitMgr";
import { FightState, FightType, GeInfo, LevelType, ShowType, UnitType, WaveInfo } from "../FightUtils";
import { GAttrLib } from "../GAS/GASGen/GAttrLib";
import { ConstantList } from "../GAS/GASGen/GConstantLib";
import { GEffectLib } from "../GAS/GASGen/GEffectLib";
import { SkillList } from "../GAS/GASGen/GSkillLib";
import { AbilitySystemComponentExtension } from "../GAS/Runtime/Component/AbilitySystemComponentExtension.gen";
import GasHost from "../GAS/Runtime/Core/GasHost";
import { FireLineMgr } from './../FightMgr/FireLineMgr/FireLineMgr';
import FightController from "./FightController";
import { Random } from "./Math";
import UnitFactory from "./UnitFactory";

export default class Fighting {
  private static _instance: Fighting = null;
  private _totalTime: number = 0; //总时间
  private _localFrameIndex: number = 1;
  public appearedMonsters: Set<number> = new Set();
  public deathMonsters: Set<number> = new Set();
  public levelId: number = 0;
  public levelType: LevelType = LevelType.Normal;
  public expConfig: number[] = [];
  public playerId: number = 0;
  public ownerId: number = 0;
  public seed: number = 0;
  public fightType: FightType = FightType.Local;
  public startEffects: GeInfo[] = [];
  public staticEffects: GeInfo[] = [];
  public startMonsters: number[][] = [];
  public waves: WaveInfo[] = [];
  public allAttrs: { playerAttrs: { [key: number]: number }, soldierAttrs: { [key: number]: { [key: number]: number } } } = { playerAttrs: {}, soldierAttrs: {} };
  public onlineParams: { ownerId: number, roomId: string, ip: string, fightServer: string } = null;
  public asc: AbilitySystemComponentExtension;
  public fightUI: any = null;
  public skillStayProgress: { [key: number]: number } = {};    //技能持续进度
  private _lv: number = 1;
  private _exp: number = 0;
  private _state: FightState = FightState.Stop;
  private _effects: { [key: number]: number } = { 99999: 1 };   //动态技能
  private _pusedNum: number = 0;
  private _bgMove: number = 0;
  private _tempExp: number = 0;
  private _saveExpTime: number = 0;
  private _killCount: number = 0;
  private _transLateNum: number = 0;
  public skillCardReflushNum: number = 1; //技能卡刷新次数
  public soldierCardReflushNum: number = 1; //士兵卡刷新次数
  public enterAbyss: boolean = false; //进入深渊

  public static get Instance(): Fighting {
    if (!this._instance) {
      this._instance = new Fighting();
    }
    return this._instance;
  }

  public get totalTime(): number {
    return this._totalTime;
  }

  public get localFrameIndex(): number {
    return this._localFrameIndex;
  }

  public get bgMove(): number {
    return this._bgMove;
  }

  public get killCount(): number {
    return this._killCount;
  }

  public get transLateNum(): number {
    return this._transLateNum;
  }

  public get lv(): number {
    return this._lv;
  }

  public set transLateNum(value: number) {
    this._transLateNum = value;
  }

  public get state(): FightState {
    return this._state;
  }

  public init(fightUI: any, initData: {
    levelId: number,
    levelType: LevelType,
    expConfig: number[],
    playerId: number,
    ownerId: number,
    seed: number,
    fightType: FightType,
    startEffects: GeInfo[],
    staticEffects: GeInfo[],
    startMonsters: number[][],
    waves: WaveInfo[],
    allAttrs: { playerAttrs: { [key: number]: number }, soldierAttrs: { [key: number]: { [key: number]: number } } },
    onlineParams: { ownerId: number, roomId: string, ip: string, fightServer: string }
  }) {
    this.fightUI = fightUI;
    this.levelId = initData.levelId;
    this.levelType = initData.levelType;
    this.expConfig = initData.expConfig;
    this.playerId = initData.playerId;
    this.ownerId = initData.ownerId;
    this.seed = initData.seed;
    this.fightType = initData.fightType;
    this.startEffects = initData.startEffects;
    this.staticEffects = initData.staticEffects;
    this.startMonsters = initData.startMonsters;
    this.waves = initData.waves.sort((a, b) => a.time !== b.time ? a.time - b.time : a.wave_id - b.wave_id);
    this.allAttrs = initData.allAttrs;
    this.onlineParams = initData.onlineParams;
    this.asc = new AbilitySystemComponentExtension();
    Random.setSeed(this.seed);
    if (this.fightType == FightType.Online) {
      this.addControlListener();
      FightController.Instance.init();
    } else {
      FightPlayerMgr.Instance.initPlayer({ playerId: this.playerId, playerAllAttrs: this.allAttrs });
    }
    MonsterMgr.Instance.init();
    this.fightUI.updateLevel(this._lv);
    this.fightUI.updateExp(this._exp, this.expConfig[this._lv - 1]);
    FrameUpdateMgr.Instance.register((dt) => {
      UnitMgr.Instance.update(dt);
      MonsterMgr.Instance.update(dt);
      SolidierMgr.Instance.update(dt);
      FireLineMgr.Instance.update(dt);
      GasHost.Instance.update(dt);
      AutoActiveAbilityMgr.Instance.update(dt);
    });
    if (FightType.Local == this.fightType) {
      this.start();
    }
    switch (this.levelType) {
      case LevelType.Abyss:
        this.fightUI?.openAbyssLevelDetail();
        break;
      case LevelType.GuildBoss:
        this.fightUI?.openUIChooseTwoOfFour();
        break;
      case LevelType.ZhongMo:
        this.fightUI?.openUIChooseTwoOfFour();
        break;
    }
  }
  public start() {
    this._state = FightState.Fighting;
    this.chooseSkill(this.startEffects);
    MonsterMgr.Instance.initStartMonsters();
  }

  public addUnit(unitbase: UnitType): UnitType {
    UnitMgr.Instance.addUnit(unitbase);
    return unitbase;
  }

  // 暂停战斗
  public pause() {
    if (this.fightType !== FightType.Local) return;
    this._pusedNum++;
    this._state = FightState.Paused;
    this.fightUI?.pauseAllUnitAnimate();
  }

  public resume() {
    if (this.fightType !== FightType.Local) return;
    this._pusedNum = Math.max(0, this._pusedNum - 1);
    if (this._pusedNum == 0) {
      this._state = FightState.Fighting;
      this.fightUI?.resumeAllUnitAnimate();
    }
  }

  public isFighting() {
    return this._state == FightState.Fighting;
  }

  public gameOver(result: boolean, hpProgress: number, isExit: boolean) {
    this._state = FightState.Stop;
    this.fightUI?.gameOver(result, hpProgress, isExit);
  }

  public bgMoveUp() {
    this._bgMove = 1;
  }

  public bgMoveDown() {
    this._bgMove = -1;
  }

  public bgMoveStop() {
    this._bgMove = 0;
  }

  public addText(txt: string, showType: ShowType, pos: { x: number, y: number }, data?: any) {
    this.fightUI?.addText(txt, showType, pos, data);
  }

  public dropExp(exp: number, pos: { x: number, y: number }) {
    this.fightUI?.addExpNode(pos);
    this._tempExp += exp;
    this._killCount += 1;
    if (this._saveExpTime == 0) {
      this._saveExpTime = 11;
    }
    if (this._lv < this.expConfig.length) {
      if (this._tempExp + this._exp >= this.expConfig[this._lv]) {
        this.addExp(this._tempExp);
      }
    }
  }

  private addExp(exp: number) {
    this._exp += exp;
    if (this._exp >= this.expConfig[this._lv]) {
      if (this._lv < this.expConfig.length - 1) {
        this._exp -= this.expConfig[this._lv];
        this._lv++;
        FightPlayerMgr.Instance.getPlayerAscByPlayerId(this.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillSelectNumUp.SharedInstance);
        Fighting.Instance.fightUI?.updateLevel(this._lv);
        this.fightUI?.showLevelUp(this._exp, this._lv, this.expConfig[Math.min(this._lv, this.expConfig.length - 1)]);
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_LEVEL_UP, { self: FightPlayerMgr.Instance.getFightPlayerById(this.ownerId), target: null, extra: { lv: this._lv } });
      } else {
        this._lv = this.expConfig.length - 1;
        this._exp = this.expConfig[this._lv];
        this.fightUI?.updateExp(this._exp, this.expConfig[Math.min(this._lv, this.expConfig.length - 1)]);
      }
    } else {
      this.fightUI?.updateExp(this._exp, this.expConfig[Math.min(this._lv, this.expConfig.length - 1)]);
    }

    this._tempExp = 0;
    this._saveExpTime = 0;
  }

  public addControlListener() {
    FightEventMgr.Instance.Listen([
      FightEventList.SOCKET_JOIN_ROOM,
      FightEventList.SOCKET_LEAVE_ROOM,
      FightEventList.SOCKET_CLOST,
      FightEventList.SOCKET_ERROR,
      FightEventList.FIGHT_EVENT,
    ], (key, data) => {
      // 加入房间
      if (key == FightEventList.SOCKET_JOIN_ROOM) {
        FightController.Instance.sendFrameData('initPlayer', { playerId: this.playerId, playerAllAttrs: this.allAttrs });
        return;
      }

      // 离开房间
      if (key == FightEventList.SOCKET_LEAVE_ROOM) {

        return;
      }

      // 断开
      if (key == FightEventList.SOCKET_CLOST) {

        return;
      }

      // 错误
      if (key == FightEventList.SOCKET_ERROR) {

        return;
      }

      // 战斗事件
      if (key == FightEventList.FIGHT_EVENT) {
        if (data[0] == 'initPlayer') {
          FightPlayerMgr.Instance.initPlayer(data[1]);
          return;
        }
        if (data[0] == 'add') {
          const { playerId, geIds, needCost } = data[1];
          console.log(`addGE playerId:${playerId} geIds:${geIds.join(',')}`);
          FightPlayerMgr.Instance.getFightPlayerById(playerId).applyGeffects(geIds);
          FightPlayerMgr.Instance.skillSelectEnd(needCost);
          return;
        }
        if (data[0] == 'focus') {
          const { playerId, ray } = data[1];
          const target = ColliderMgr.Instance.raycast(ray);
          FightEventMgr.Instance.Emit(FightEventList.BULLET_DIRCHANGED, { playerId, target: target?.collider?.unitBase });
          return;
        }
        if (data[0] == 'pong') {
          this.fightUI?.updatePing();
          return;
        }

        return;
      }
    });
  }

  /**
   * 技能选择
   * @param effects 技能效果
   * @param costType 消耗类型 0无效消耗，1抽卡次数，2转盘次数
   */
  public chooseSkill(effects: GeInfo[], costType: number = 0) {
    let geIds = [];
    effects.forEach(effect => {
      geIds = [...geIds, ...effect.geIds];
      const skillInfo = SkillList[effect.skillId];
      if (skillInfo) {
        if (!this._effects[effect.skillId]) {
          this._effects[effect.skillId] = effect.count;
          FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_LEARN, { self: FightPlayerMgr.Instance.getFightPlayerById(this.playerId).playerUnit, target: null, extra: { skillId: effect.skillId } });
          this.staticEffects.forEach(one => {
            if (one.skillId == effect.skillId) {
              this._effects[effect.skillId] += one.count;
              geIds = [...geIds, ...one.geIds];
            }
          });
        } else {
          this._effects[effect.skillId] += effect.count;
        }
      }
    });
    if (this.fightType == FightType.Online) {
      FightController.Instance.sendFrameData('add', { playerId: this.playerId, geIds, costType });
    } else {
      FightPlayerMgr.Instance.getFightPlayerById(this.playerId).applyGeffects(geIds);
      FightPlayerMgr.Instance.skillSelectEnd(costType);
    }
    this.updateSkills();
  }

  public chooseSoldierSkill(effects: GeInfo[], isTransLate: boolean) {
    let geIds = [];
    effects.forEach(effect => {
      geIds = [...geIds, ...effect.geIds];
      const skillInfo = SkillList[effect.skillId];
      if (skillInfo) {
        if (!this._effects[effect.skillId]) {
          this._effects[effect.skillId] = effect.count;
        } else {
          this._effects[effect.skillId] += effect.count;
        }
      }
    });
    if (this.fightType == FightType.Online) {
      FightController.Instance.sendFrameData('add', { playerId: this.playerId, geIds });
    } else {
      FightPlayerMgr.Instance.getFightPlayerById(this.playerId)?.applyGeffects(geIds);
      FightPlayerMgr.Instance.soldierSkillSelectEnd(isTransLate);
    }
  }

  public getTotalDamage() {
    if (this.fightType == FightType.Online) {
      return [FightPlayerMgr.Instance.player1?.damageCount ?? {}, FightPlayerMgr.Instance.player2?.damageCount ?? {}]
    } else {
      return [FightPlayerMgr.Instance.player1?.damageCount ?? {}]
    }
  }

  public updateSkills() {
    let effects = {};
    Object.keys(this._effects).forEach(id => {
      const skillInfo = SkillList[id];
      if (skillInfo && !!skillInfo.cdTag) {
        const effect = FightPlayerMgr.Instance.getPlayerAscByPlayerId(this.playerId).GameplayEffectContainer.getGameplayEffectByTag(SkillList[id].cdTag);
        effects[id] = {
          lv: this._effects[id],
          cdProgress: effect ? effect.RemainingTime / effect.Duration : 0,
          stayProgress: this.skillStayProgress[id] ? this.skillStayProgress[id] : 0,
        };
      }
    });
    this.fightUI?.updateSkill(effects);
  }

  /**
   * 帧更新
   * @param dt 帧间隔时间
   */
  public updateFrame(dt: number) {
    if (this._state !== FightState.Fighting) return;
    this._totalTime += dt;
    this.fightUI?.updateTotalTime(this._totalTime);
    if (this.levelType === LevelType.ZhongMo) {
      if (this._totalTime > ConstantList[94].Value1) {
        const maxhp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
        const hp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
        this.gameOver(true, hp / maxhp, false);
        return;
      }
    }
    FrameUpdateMgr.Instance.update(dt);
    if (this.fightType === FightType.Local) {
      this.fightUI?.hideLoading();
      this._localFrameIndex++;
    } else {
      if (!!FightController.Instance.isRestore) {
        this.fightUI?.showLoading('战斗重连中...');
      } else {
        this.fightUI?.hideLoading();
      }
    }
    this.updateSkills();
    this.fightUI?.bgUpdate(dt);
    // 定时回收经验
    if (this._saveExpTime > 0) {
      this._saveExpTime -= dt;
      if (this._saveExpTime <= 0) {
        this.addExp(this._tempExp);
      }
    }
  }

  public destroy() {
    if (this.fightType == FightType.Online) {
      FightController.Instance.destroy();
    }
    FrameUpdateMgr.Instance.destory();
    UnitMgr.Instance.destory();
    FightPlayerMgr.Instance.destroy();
    MonsterMgr.Instance.destroy();
    SolidierMgr.Instance.destroy();
    FireLineMgr.Instance.destroy();
    FightEventMgr.Instance.destory();
    ColliderMgr.Instance.destory();
    FrameUpdateMgr.Instance.destory();
    UnitFactory.reset();
    Fighting._instance = null;
  }
}