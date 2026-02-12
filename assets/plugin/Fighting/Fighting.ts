import { AutoActiveAbilityMgr } from "../FightMgr/AutoActiveAbilityMgr/AutoActiveAbilityMgr";
import { ColliderMgr } from "../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../FightMgr/FightPlayerMgr/FightPlayerMgr";
import FrameUpdateMgr from "../FightMgr/FrameUpdateMgr/FrameUpdateMgr";
import { MonsterMgr } from "../FightMgr/MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../FightMgr/SoldierMgr/SoldierMgr";
import UnitMgr from "../FightMgr/UnitMgr/UnitMgr";
import { FightState, FightType, GeInfo, LevelType, PlayerAllAttrs, UnitType, WaveInfo } from "../FightUtils";
import { GEffectLib } from "../GAS/GASGen/GEffectLib";
import { SkillList } from "../GAS/GASGen/GSkillLib";
import { AbilitySystemComponentExtension } from "../GAS/Runtime/Component/AbilitySystemComponentExtension.gen";
import GasHost from "../GAS/Runtime/Core/GasHost";
import { FireLineMgr } from './../FightMgr/FireLineMgr/FireLineMgr';
import FightController from "./FightController";
import { Random } from "./Math";

export default class Fighting {
  private static _instance: Fighting = null;
  private _localFrameIndex: number = 1;
  public asc: AbilitySystemComponentExtension;
  public seed: number = 0;
  public fightType: FightType = FightType.Local;
  public levelType: LevelType = LevelType.Normal;
  public fightUI: any = null;
  public ownerId: number = 0;
  public playerId: number = 0;
  public skillStayProgress: { [key: number]: number } = {};    //技能持续进度
  public pauseShow: boolean = false;
  private _expConfig: number[] = [];
  private _lv: number = 1;
  private _exp: number = 0;
  private _state: FightState = FightState.Stop;
  private _allAttrs: PlayerAllAttrs = null;
  private _staticEffects: GeInfo[] = []; //静态技能
  private _startEffects: GeInfo[] = []; //初始技能
  private _effects: { [key: number]: number } = { 99999: 1 };   //动态技能
  private _bgMove: number = 0;
  private _tempExp: number = 0;
  private _saveExpTime: number = 0;
  private _killCount: number = 0;
  private _transLateNum: number = 0;
  public skillCardReflushNum: number = 1; //技能卡刷新次数
  public soldierCardReflushNum: number = 1; //士兵卡刷新次数

  public static get Instance(): Fighting {
    if (!this._instance) {
      this._instance = new Fighting();
    }
    return this._instance;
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

  public set transLateNum(value: number) {
    this._transLateNum = value;
  }


  public init(fightUI: any, arg: {
    ownerId: number,
    playerId: number,
    fightType: FightType,
    levelType: LevelType,
    seed: number,
    expConfig: number[],
    staticEffects: GeInfo[],
    startEffects: GeInfo[],
    waves: WaveInfo[],
    allAttrs: PlayerAllAttrs,
    roomId: string,
    ip: string,
    fightServer: string,
  }) {
    this.ownerId = arg.ownerId;
    this.playerId = arg.playerId;
    this.fightType = arg.fightType;
    this.seed = arg.seed;
    this._allAttrs = arg.allAttrs;
    this._staticEffects = arg.staticEffects;
    this._startEffects = arg.startEffects;
    this._expConfig = arg.expConfig;
    this.fightUI = fightUI;
    this.asc = new AbilitySystemComponentExtension();
    Random.setSeed(this.seed);
    this.levelType = arg.levelType;
    if (arg.fightType == FightType.Online) {
      this.addControlListener();
      FightController.Instance.init(arg.fightServer, arg.roomId, arg.ip);
    } else {
      FightPlayerMgr.Instance.initPlayer({ playerId: arg.playerId, playerAllAttrs: arg.allAttrs });
    }

    MonsterMgr.Instance.init(arg.waves);

    this.fightUI.updateLevel(this._lv);
    this.fightUI.updateExp(this._exp, this._expConfig[this._lv - 1]);
    // if (arg.startEffects.length > 0) {
    //     this.chooseSkill(arg.startEffects);
    // }
    FrameUpdateMgr.Instance.register((dt) => {
      UnitMgr.Instance.update(dt);
      GasHost.Instance.update(dt);
      MonsterMgr.Instance.update(dt);
      SolidierMgr.Instance.update(dt);
      FireLineMgr.Instance.update(dt);
      AutoActiveAbilityMgr.Instance.update(dt);

    });

    switch (this.levelType) {
      case LevelType.Abyss:
        this.chooseSkill(arg.startEffects);
        this.fightUI?.openAbyssLevelDetail();
        break;
      case LevelType.GuildBoss:
        this.chooseSkill(arg.startEffects);
        this.fightUI?.openUIAbyssChooseOneOfThreeGuildBoss();
        break;
      default:
        if (FightType.Local == this.fightType) {
          this.chooseSkill(this._startEffects);
          this.start();
        }
    }
  }
  public start() {
    if (this.fightType == FightType.Online) {
      this.chooseSkill(this._startEffects);
    }
    this._state = FightState.Fighting;
    FightPlayerMgr.Instance.showSkillSelect();
  }

  public addUnit(unitbase: UnitType): UnitType {
    UnitMgr.Instance.addUnit(unitbase);
    return unitbase;
  }

  // 暂停战斗
  public pause() {
    this._state = FightState.Paused;
  }

  public resume() {
    if (this.pauseShow) return;
    this._state = FightState.Fighting;
  }

  public isFighting() {
    return this._state == FightState.Fighting;
  }

  public gameOver(result: boolean, jump: boolean = false) {
    this._state = FightState.Stop;
    this.fightUI?.gameOver(result, jump);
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

  public addText(txt: string, pos: { x: number, y: number }, data?: any) {
    this.fightUI?.addText(txt, pos, data);
  }

  public dropExp(exp: number, pos: { x: number, y: number }) {
    this.fightUI?.addExpNode(pos);
    this._tempExp += exp;
    this._killCount += 1;
    if (this._saveExpTime == 0) {
      this._saveExpTime = 11;
    }
    if (this._lv < this._expConfig.length) {
      if (this._tempExp + this._exp >= this._expConfig[this._lv]) {
        this.addExp(this._tempExp);
      }
    }
  }

  private addExp(exp: number) {
    this._exp += exp;
    if (this._exp >= this._expConfig[this._lv]) {
      FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillSelectNumUp.SharedInstance);
      if (this._lv < this._expConfig.length - 1) {
        this._exp -= this._expConfig[this._lv];
        this._lv++;
        Fighting.Instance.fightUI?.updateLevel(this._lv);
      } else {
        this._exp = this._expConfig[this._lv];
        this._lv++;
      }
      this.fightUI?.showLevelUp(this._exp, this._lv, this._expConfig[Math.min(this._lv, this._expConfig.length - 1)]);
      //FightPlayerMgr.Instance.showSkillSelect();
      FightEventMgr.Instance.Emit(FightEventList.TRIGGER_LEVEL_UP, { self: FightPlayerMgr.Instance.getFightPlayerById(this.ownerId), target: null, extra: { lv: this._lv } });
    } else {
      this.fightUI?.updateExp(this._exp, this._expConfig[Math.min(this._lv, this._expConfig.length - 1)]);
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
        FightController.Instance.sendFrameData('initPlayer', { playerId: this.playerId, playerAllAttrs: this._allAttrs });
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
          const { playerId, geIds } = data[1];
          FightPlayerMgr.Instance.getFightPlayerById(playerId).applyGeffects(geIds);
          // FightPlayerMgr.Instance.skillSelectEnd();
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

  public chooseSkill(effects: GeInfo[]) {
    let geIds = [];
    effects.forEach(effect => {
      geIds = [...geIds, ...effect.geIds];
      const skillInfo = SkillList[effect.skillId];
      if (skillInfo) {
        if (!this._effects[effect.skillId]) {
          this._effects[effect.skillId] = effect.count;
          FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_LEARN, { self: FightPlayerMgr.Instance.getFightPlayerById(this.playerId).playerUnit, target: null, extra: { skillId: effect.skillId } });
          this._staticEffects.forEach(one => {
            if (one.skillId == effect.skillId) {
              this._effects[effect.skillId] += effect.count;
              geIds = [...geIds, ...one.geIds];
            }
          });
        } else {
          this._effects[effect.skillId] += effect.count;
        }
      }
    });
    if (this.fightType == FightType.Online) {
      FightController.Instance.sendFrameData('add', { playerId: this.playerId, geIds });
    } else {
      FightPlayerMgr.Instance.getFightPlayerById(this.playerId).applyGeffects(geIds);
    }
    FightPlayerMgr.Instance.skillSelectEnd();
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
    FrameUpdateMgr.Instance.update(dt);
    if (Fighting.Instance.fightType === FightType.Local) {
      // if (this.fightUI) {
      //     this.fightUI.blockLayer.active = false;
      // }
      this.fightUI?.hideLoading();
      this._localFrameIndex++;
    } else {
      if (!!FightController.Instance.isRestore) {
        this.fightUI?.showLoading('战斗重连中...');
      } else {
        this.fightUI?.hideLoading();
      }
      // if (this.fightUI) {
      //     this.fightUI.blockLayer.active = !!FightController.Instance.isRestore;
      // }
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
    FightPlayerMgr.Instance.destroy();
    MonsterMgr.Instance.destroy();
    SolidierMgr.Instance.destroy();
    FireLineMgr.Instance.destroy();
    FightEventMgr.Instance.destory();
    ColliderMgr.Instance.destory();
    FrameUpdateMgr.Instance.destory();
    UnitMgr.Instance.destory();
    Fighting._instance = null;
  }
}