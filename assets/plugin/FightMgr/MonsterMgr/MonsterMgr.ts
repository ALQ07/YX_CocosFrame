import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import { Random } from "../../Fighting/Math";
import UnitFactory from "../../Fighting/UnitFactory";
import UnitBullet from "../../Fighting/Units/UnitBullet";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import UnitSoldier from "../../Fighting/Units/UnitSoldier";
import { getAngle, getDistance, getSpeed, LevelType, ShowType, UnitParams, UnitType, WaveInfo } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GASCLib } from "../../GAS/GASGen/GASCLib";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { ConstantList } from "../../GAS/GASGen/GConstantLib";
import { GEffectLib } from "../../GAS/GASGen/GEffectLib";
import { GFindRuleLib } from "../../GAS/GASGen/GFindRuleLib";
import { MonsterInfo, MonsterList } from "../../GAS/GASGen/GMonsterLib";
import { SkillList } from "../../GAS/GASGen/GSkillLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import AttributeBase from "../../GAS/Runtime/Attribute/AttributeBase";
import AbilitySystemComponent from "../../GAS/Runtime/Component/AbilitySystemComponent";
import GameplayEffectSpec from "../../GAS/Runtime/Effects/GameplayEffectSpec";
import { FightEventList } from "../FightEventMgr/FightEventList";
import FightEventMgr from "../FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../FightPlayerMgr/FightPlayerMgr";
import { FireLineMgr } from "../FireLineMgr/FireLineMgr";
import { SolidierMgr } from "../SoldierMgr/SoldierMgr";

export class MonsterMgr {
  private static _instance: MonsterMgr;
  private _monsterList: UnitMonster[] = [];
  private _canCreate: boolean = true;
  private totalTime: number = 0;
  private activeWaves: { wave: WaveInfo, times: number, timer: number }[] = [];
  private wave: number = 0;
  private turntableWaves: number[] = [];

  public normalRandomIds: number[] = [];
  public hardRandomIds: number[] = [];
  public bossRandomIds: number[] = [];
  // private random: IRandom;

  public static get Instance(): MonsterMgr {
    if (this._instance == null) {
      this._instance = new MonsterMgr();
    }
    return this._instance;
  }

  public get monsterList() {
    return this._monsterList;
  }

  public set canCreate(value: boolean) {
    this._canCreate = value;
  }

  public get canCreate() {
    return this._canCreate;
  }

  public init() {
    // this.random = Random.clone().setSeed(Fighting.Instance.seed);
    this.setRandomIds();
    this.turntableWaves = [];
    Fighting.Instance.waves.forEach(wave => {
      if (!!wave.TriggerTurntable) {
        this.turntableWaves.push(wave.wave_id);
      }
    });
  }

  public initStartMonsters() {
    Fighting.Instance.startMonsters.forEach((one) => {
      const monsterId = one[0];
      const pos = { x: FightConfig.startMonsterPos.x + ((one[1] % 14) * (910 / 13)), y: FightConfig.startMonsterPos.y - Math.floor((one[1] + 1) / 14) * 30 };
      this.createMonster(monsterId, 0, pos);
    })
  }

  public setRandomIds() {
    if (Fighting.Instance.levelType == LevelType.Abyss || Fighting.Instance.levelType == LevelType.Global) {
      this.normalRandomIds = this.getNormalRandomIds();
      this.hardRandomIds = this.getHardRandomIds();
      this.bossRandomIds = this.getBossRandomIds();
    }
  }

  private getNormalRandomIds(num: number = 3): number[] {
    let normalMonsterTemplate = [];
    if (Fighting.Instance.levelType === LevelType.Abyss) {
      normalMonsterTemplate = ConstantList[62].Value3;
    }
    if (Fighting.Instance.levelType === LevelType.Global) {
      normalMonsterTemplate = ConstantList[83].Value3;
    }
    let newList = normalMonsterTemplate.flat();
    let result = [];
    for (let i = 0; i < num; i++) {
      let len = newList.length;
      // let index = this.random.getUniformInt(0, len - 1);
      let index = Random.getUniformInt(0, len - 1);
      result.push(newList.splice(index, 1)[0]);
    }
    return result;
  }

  private getHardRandomIds(num: number = 1): number[] {
    let hardMonsterTemplate = [];
    if (Fighting.Instance.levelType === LevelType.Abyss) {
      hardMonsterTemplate = ConstantList[63].Value3;
    }
    if (Fighting.Instance.levelType === LevelType.Global) {
      hardMonsterTemplate = ConstantList[84].Value3;
    }
    let newList = hardMonsterTemplate.flat();
    let result = [];
    for (let i = 0; i < num; i++) {
      let len = newList.length;
      // let index = this.random.getUniformInt(0, len - 1);
      let index = Random.getUniformInt(0, len - 1);
      result.push(newList.splice(index, 1)[0]);
    }
    return result;
  }

  private getBossRandomIds(num: number = 1): number[] {
    let bossMonsterTemplate = [];
    if (Fighting.Instance.levelType === LevelType.Abyss) {
      bossMonsterTemplate = ConstantList[64].Value3;
    }
    if (Fighting.Instance.levelType === LevelType.Global) {
      bossMonsterTemplate = ConstantList[85].Value3;
    }
    let newList = bossMonsterTemplate.flat();
    let result = [];
    for (let i = 0; i < num; i++) {
      let len = newList.length;
      // let index = this.random.getUniformInt(0, len - 1);
      let index = Random.getUniformInt(0, len - 1);
      result.push(newList.splice(index, 1)[0]);
    }
    return result;
  }

  public getWaveInfo(waveId: number) {
    return Fighting.Instance.waves.find(one => one.wave_id === waveId);
  }

  update(dt: number) {
    this.updateMonsterSpawing(dt);
  }

  InitMonsterAttr(asc: AbilitySystemComponent, monsterInfo: MonsterInfo, enemy_atk: number, enemy_hp: number, enemy_add: number = 0) {
    if (!asc.Preset.attributeIDList) {
      return;
    }
    asc.Preset.attributeIDList.forEach((id) => {
      const attrInfo = GAttrLib.getAttributeById(id);
      const index = monsterInfo.attrId.findIndex(one => one === id);
      let value = monsterInfo.attrValue[index];
      if (id === GAttrLib.HP) {
        value = monsterInfo.hp * enemy_hp;
      }
      if (id === GAttrLib.Attack) {
        value = monsterInfo.attack * enemy_atk;
      }
      if (id === GAttrLib.MonsterExp) {
        value = monsterInfo.exp;
      }
      value = value ?? attrInfo.defaultValue;
      if (id == GAttrLib.jiansuResist || id == GAttrLib.jiyunResist || id == GAttrLib.jituiResist || id == GAttrLib.ranshaoResist || id == GAttrLib.mabiResist || id == GAttrLib.bingdongResist) {
        value = value * enemy_add;
      }
      asc.AttributeAggregators.get(id).base.Init(value);
      const typeIndex = attrInfo.uses.findIndex(one => one === 2);
      if (attrInfo.maxValue[typeIndex] > 0) {
        asc.AttributeAggregators.get(id).base.SetMaxValue(attrInfo.maxValue[typeIndex]);
      } else if (attrInfo.maxValue[typeIndex] < 0) {
        asc.AttributeAggregators.get(id).base.SetMaxValue(value);
      }
    });
  }

  public updateMonsterSpawing(dt: number) {
    if (!this._canCreate) return;
    this.totalTime += dt;
    this.updateActiveWave();
    this.buildActiveWaveMonsters(dt);
  }

  public resetWaves(waves: WaveInfo[], startMonsters: number[][]) {
    this.totalTime = 0;
    this.activeWaves = [];
    this.wave = 0;
    Fighting.Instance.waves = waves.sort((a, b) => a.time !== b.time ? a.time - b.time : a.wave_id - b.wave_id);
    Fighting.Instance.startMonsters = startMonsters;
    this.init();
  }

  updateActiveWave() {
    const length = this.activeWaves.length;
    const wave = Fighting.Instance.waves[length];
    if (wave && this.totalTime >= wave.time) {
      if (this.wave < wave.wave) {
        this.wave = wave.wave;
        Fighting.Instance.fightUI?.updateWave(this.wave);
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_WAVE_UP, { self: FightPlayerMgr.Instance.player1.playerUnit, target: null, extra: { wave: this.wave } });
        if (FightPlayerMgr.Instance.player2) {
          FightEventMgr.Instance.Emit(FightEventList.TRIGGER_WAVE_UP, { self: FightPlayerMgr.Instance.player2.playerUnit, target: null, extra: { wave: this.wave } });
        }
      }
      if (!this.activeWaves[length]) {
        this.activeWaves[length] = { wave: wave, times: 0, timer: 0 };
      }
    }
  }

  buildActiveWaveMonsters(dt: number) {
    this.activeWaves.forEach((one) => {
      // 波次怪物数量未达到
      if (one.times < one.wave.enemy_qty) {
        // 出怪间隔时间达到
        if (one.timer <= 0) {
          // 间隔出怪数量
          let num = one.wave.enemy_num;
          one.times += num;
          if (one.times > one.wave.enemy_qty) {
            num = one.wave.enemy_qty - one.times;
            one.times = one.wave.enemy_qty;
          }
          one.timer += one.wave.time_lag;
          for (let i = 0; i < num; i++) {
            let id = one.wave.enemy_id;
            if (Fighting.Instance.levelType == LevelType.Abyss || Fighting.Instance.levelType == LevelType.Global) {
              if ([11, 12, 13].includes(one.wave.enemy_id)) {
                // const index = this.random.getUniformInt(0, this.normalRandomIds.length - 1);
                const index = Random.getUniformInt(0, this.normalRandomIds.length - 1);
                id = this.normalRandomIds[index];
              }
              if (one.wave.enemy_id == 2) {
                // const index = this.random.getUniformInt(0, this.hardRandomIds.length - 1);
                const index = Random.getUniformInt(0, this.hardRandomIds.length - 1);
                id = this.hardRandomIds[index];
              }
              if (one.wave.enemy_id == 3) {
                // const index = this.random.getUniformInt(0, this.bossRandomIds.length - 1);
                const index = Random.getUniformInt(0, this.bossRandomIds.length - 1);
                id = this.bossRandomIds[index];
              }
            }
            Fighting.Instance.fightUI?.bossAppear(id);
            const enemyPos = MonsterList[id]?.enemyPos;
            const pos = enemyPos ? { x: FightConfig.startMonsterPos.x + ((enemyPos % 14) * (910 / 13)), y: FightConfig.startMonsterPos.y - Math.floor((enemyPos + 1) / 14) * 30 } : null;
            this.createMonster(id, one.wave.wave_id, pos);
          }
        } else {
          one.timer -= dt;
        }
      }
    });
  }

  createMonster(id: number, waveId: number, pos?: { x: number, y: number }, withoutEvent?: boolean) {
    const monsterInfo = MonsterList[id];
    const waveInfo = this.getWaveInfo(waveId);
    let enemy_atk = 1 + ConstantList[92].Value1 / 100;
    let enemy_hp = 1 + ConstantList[93].Value1 / 100;
    let enemy_add = 0;
    if (waveInfo) {
      enemy_atk = waveInfo.enemy_atk;
      enemy_hp = waveInfo.enemy_hp;
      if (waveInfo.addType == 2) {
        if (monsterInfo.type != 3) {
          enemy_add = waveInfo.normal_add;
        } else {
          enemy_add = waveInfo.boss_add;
        }
      }
    }
    const asc = new AbilitySystemComponent();
    Fighting.Instance.asc.InitWithPreset(asc, 1, GASCLib.AbilitySystemComponentMap[monsterInfo.id]);
    this.InitMonsterAttr(asc, monsterInfo, enemy_atk, enemy_hp, enemy_add);
    const size = { width: monsterInfo.colliderParams[0], height: monsterInfo.colliderParams[1] };
    let position;
    if (!pos) {
      // const road = waveInfo.road[this.random.getUniformInt(0, waveInfo.road.length - 1)];
      const road = waveInfo.road[Random.getUniformInt(0, waveInfo.road.length - 1)];
      let roadPosRange = [-FightConfig.width / 2 + Math.floor(FightConfig.width / 14 * road), -FightConfig.width / 2 + Math.floor(FightConfig.width / 14 * (road + 1))];
      if (road == 0) {
        roadPosRange[0] = -FightConfig.width / 2 + size.width / 2;
      }
      if (road == 13) {
        roadPosRange[1] = FightConfig.width / 2 - size.width / 2;
      }
      // position = { x: monsterInfo.type === 3 ? 0 : this.random.getUniformInt(roadPosRange[0], roadPosRange[1]), y: FightConfig.height / 2 };
      position = { x: monsterInfo.type === 3 ? 0 : Random.getUniformInt(roadPosRange[0], roadPosRange[1]), y: FightConfig.height / 2 };
    } else {
      position = pos;
    }
    const angle = getAngle({ x: 0, y: 0 }, { x: monsterInfo.moveParams[0], y: monsterInfo.moveParams[1] });
    const velocity = getSpeed(angle);
    let hatred = ConstantList[99].Value3[0][0];
    let hatredFactor = ConstantList[100].Value4[0];
    if (monsterInfo.type === 2) {
      hatred = ConstantList[99].Value3[1][0];
      hatredFactor = ConstantList[100].Value4[1];
    }
    if (monsterInfo.type === 3) {
      hatred = ConstantList[99].Value3[2][0];
      hatredFactor = ConstantList[100].Value4[2];
    }
    const params: UnitParams = {
      id,
      waveId: waveInfo ? waveInfo.wave_id : 0,
      wave: waveInfo ? waveInfo.wave : 0,
      name: monsterInfo.name,
      position: position,
      velocity: velocity,
      speed: asc.GetAttributeCurrentValue(GAttrLib.Speed),
      size: size,
      scale: 1,
      rotation: 0,
      hatred,
      hatredFactor,
    }
    const monster = UnitFactory.createMonster(asc, params);
    const hp = asc.AttributeAggregators.get(GAttrLib.HP).base.CurrentValue;
    const maxHp = asc.AttributeAggregators.get(GAttrLib.HP).base.MaxValue;
    Fighting.Instance.fightUI?.updateUnitHp(monster, hp, maxHp);

    if (!withoutEvent) {
      FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_CREATED}`, { self: FightPlayerMgr.Instance.getFightPlayerById(Fighting.Instance.playerId), target: monster });
    }

    const speedLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      monster.speed = newValue;
    }

    const hpLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, isDeadly: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      if (oldValue <= 0) return;
      const change = oldValue - newValue;
      const unit: UnitType = data.geSpec?.GetMapValueByName('unit');
      if (change < 0 || !(unit?.asc?.unit instanceof UnitSoldier) || data.isDeadly) {
        Fighting.Instance.addText(change.toString(), ShowType.DAMAGE_MONSTER, { ...monster.position, y: monster.position.y + monster.size.height }, data);
      }
      const hp = attribute.CurrentValue;
      const maxHp = attribute.MaxValue;
      Fighting.Instance.fightUI?.updateUnitHp(monster, hp, maxHp);
      let skillId = 0;
      if (unit instanceof UnitBullet) {
        skillId = UnitLists[unit.id]?.skillId ?? 0;
      }
      if (unit instanceof UnitSoldier) {
        skillId = unit?.id ?? 0;
      }
      if (change > 0) {
        if (newValue > 0) {
          Fighting.Instance.fightUI?.playAttackedAnimation(monster);
        }
        if (data.geSpec && data.geSpec.Source == FightPlayerMgr.Instance.player1.asc) {
          if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
            FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
          } else {
            FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
          }
        } else if (data.geSpec && data.geSpec.Source == FightPlayerMgr.Instance.player2?.asc) {
          if (FightPlayerMgr.Instance.player2.damageCount[skillId]) {
            FightPlayerMgr.Instance.player2.damageCount[skillId] += change;
          } else {
            FightPlayerMgr.Instance.player2.damageCount[skillId] = change;
          }
        } else {
          if (unit instanceof UnitSoldier) {
            if (skillId === 1010001) {
              skillId = 21001;
            }
            if (skillId === 1010002) {
              skillId = 22001;
            }
            if (skillId === 1010003) {
              skillId = 23001;
            }
            if (skillId === 1010004) {
              skillId = 24001;
            }
            if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
              FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
            } else {
              FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
            }
          } else if (unit instanceof UnitBullet) {
            if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
              FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
            } else {
              FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
            }
          }
        }
        // 阻挡弹道
        if (unit instanceof UnitBullet && UnitLists[unit.id].type && monster.asc.HasTag(GTagLib.AttrImmunitytag_BlockBullet)) {
          unit.destory();
        }
      }
      if (data.geSpec) {
        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
      }
      if (data.isCrit) {
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
      }
      if (oldValue > 0 && newValue <= 0) {
        monster.asc.AttributeAggregators.get(GAttrLib.HP).base.UnregisterPostCurrentValueChange(hpLisener);
        monster.asc.AttributeAggregators.get(GAttrLib.Speed).base.UnregisterPostCurrentValueChange(speedLisener);
      }
    }
    monster.asc.AttributeAggregators.get(GAttrLib.HP).base.RegisterPostCurrentValueChange(hpLisener);
    monster.asc.AttributeAggregators.get(GAttrLib.Speed).base.RegisterPostCurrentValueChange(speedLisener);
    this._monsterList.push(monster);
    return monster;
  }

  createMonsterByGM(id: number, hp: number, atk: number, pos?: { x: number, y: number }, withoutEvent?: boolean) {
    const monsterInfo = {
      ...MonsterList[id],
      hp,
      attack: atk
    };
    const asc = new AbilitySystemComponent();
    Fighting.Instance.asc.InitWithPreset(asc, 1, GASCLib.AbilitySystemComponentMap[monsterInfo.id]);
    this.InitMonsterAttr(asc, monsterInfo, 1, 1);
    const size = { width: monsterInfo.colliderParams[0], height: monsterInfo.colliderParams[1] };
    let position = pos;
    const angle = getAngle({ x: 0, y: 0 }, { x: monsterInfo.moveParams[0], y: monsterInfo.moveParams[1] });
    const velocity = getSpeed(angle);
    let hatred = ConstantList[99].Value3[0][0];
    let hatredFactor = ConstantList[100].Value4[0];
    if (monsterInfo.type === 2) {
      hatred = ConstantList[99].Value3[1][0];
      hatredFactor = ConstantList[100].Value4[1];
    }
    if (monsterInfo.type === 3) {
      hatred = ConstantList[99].Value3[2][0];
      hatredFactor = ConstantList[100].Value4[2];
    }
    const params: UnitParams = {
      id,
      name: monsterInfo.name,
      position: position,
      velocity: velocity,
      speed: asc.GetAttributeCurrentValue(GAttrLib.Speed),
      size: size,
      scale: 1,
      rotation: 0,
      hatred,
      hatredFactor,
    }
    const monster = UnitFactory.createMonster(asc, params);
    const curHp = asc.AttributeAggregators.get(GAttrLib.HP).base.CurrentValue;
    const maxHp = asc.AttributeAggregators.get(GAttrLib.HP).base.MaxValue;
    Fighting.Instance.fightUI?.updateUnitHp(monster, curHp, maxHp);

    if (!withoutEvent) {
      FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_CREATED}`, { self: FightPlayerMgr.Instance.getFightPlayerById(Fighting.Instance.playerId), target: monster });
    }

    const speedLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      monster.speed = newValue;
    }

    const hpLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, isDeadly: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      if (oldValue <= 0) return;
      const change = oldValue - newValue;
      const unit: UnitType = data.geSpec?.GetMapValueByName('unit');
      if (change < 0 || !(unit?.asc?.unit instanceof UnitSoldier) || data.isDeadly) {
        Fighting.Instance.addText(change.toString(), ShowType.DAMAGE_MONSTER, { ...monster.position, y: monster.position.y + monster.size.height }, data);
      }
      const hp = attribute.CurrentValue;
      const maxHp = attribute.MaxValue;
      Fighting.Instance.fightUI?.updateUnitHp(monster, hp, maxHp);
      let skillId = 0;
      if (unit instanceof UnitBullet) {
        skillId = UnitLists[unit.id]?.skillId ?? 0;
      }
      if (unit instanceof UnitSoldier) {
        skillId = unit?.id ?? 0;
      }
      if (change > 0) {
        if (newValue > 0) {
          Fighting.Instance.fightUI?.playAttackedAnimation(monster);
        }
        if (data.geSpec && data.geSpec.Source == FightPlayerMgr.Instance.player1.asc) {
          if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
            FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
          } else {
            FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
          }
        } else if (data.geSpec && data.geSpec.Source == FightPlayerMgr.Instance.player2?.asc) {
          if (FightPlayerMgr.Instance.player2.damageCount[skillId]) {
            FightPlayerMgr.Instance.player2.damageCount[skillId] += change;
          } else {
            FightPlayerMgr.Instance.player2.damageCount[skillId] = change;
          }
        } else {
          if (unit instanceof UnitSoldier) {
            if (skillId === 1010001) {
              skillId = 21001;
            }
            if (skillId === 1010002) {
              skillId = 22001;
            }
            if (skillId === 1010003) {
              skillId = 23001;
            }
            if (skillId === 1010004) {
              skillId = 24001;
            }
            if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
              FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
            } else {
              FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
            }
          } else if (unit instanceof UnitBullet) {
            if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
              FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
            } else {
              FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
            }
          }
        }
        // 阻挡弹道
        if (unit instanceof UnitBullet && UnitLists[unit.id].type && monster.asc.HasTag(GTagLib.AttrImmunitytag_BlockBullet)) {
          unit.destory();
        }
      }
      if (data.geSpec) {
        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
      }
      if (data.isCrit) {
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
      }
      if (oldValue > 0 && newValue <= 0) {
        monster.asc.AttributeAggregators.get(GAttrLib.HP).base.UnregisterPostCurrentValueChange(hpLisener);
        monster.asc.AttributeAggregators.get(GAttrLib.Speed).base.UnregisterPostCurrentValueChange(speedLisener);
      }
    }
    monster.asc.AttributeAggregators.get(GAttrLib.HP).base.RegisterPostCurrentValueChange(hpLisener);
    monster.asc.AttributeAggregators.get(GAttrLib.Speed).base.RegisterPostCurrentValueChange(speedLisener);
    this._monsterList.push(monster);
    return monster;
  }

  public removeMonster(monster: UnitMonster) {
    const index = this._monsterList.indexOf(monster);
    if (index !== -1) {
      const wave = this.activeWaves.find((item) => item.wave.wave_id == monster.waveId);
      this._monsterList.splice(index, 1);
      if (this.turntableWaves.includes(monster.waveId) && wave.times === wave.wave.enemy_qty && this._monsterList.findIndex((item) => item && item.active && item.id == monster.id) == -1) {
        FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId).ApplyGameplayEffectToSelf(GEffectLib.SkillRandomNumUp.SharedInstance);
        FightPlayerMgr.Instance.showSkillTurntable();
      }
    }
    const lastWave = this.activeWaves[Fighting.Instance.waves.length - 1];
    if (this.monsterList.length == 0 && lastWave && lastWave.wave.enemy_qty === lastWave.times) {
      const maxhp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
      const hp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
      Fighting.Instance.gameOver(true, hp / maxhp, false);
    }
  }

  destroy() {
    this._monsterList = [];
    this._canCreate = true;
    this.totalTime = 0;
    this.activeWaves = [];
    this.wave = 0;
    this.normalRandomIds = [];
    this.hardRandomIds = [];
    this.bossRandomIds = [];
    MonsterMgr._instance = null;
  }

  getSoldierTarget(soldier: UnitSoldier) {
    // 优化：使用slice避免修改原数组，缓存攻击范围值
    const attackRange = soldier.asc.GetAttributeCurrentValue(GAttrLib.AttackRange);
    const targetPos = FireLineMgr.Instance.targetPos;

    // 优化：使用对象映射替代多个if判断
    const teamOffsets = {
      1: 0,
      2: -FightConfig.soliderSpace,
      3: -FightConfig.soliderSpace * 2
    };
    const targetY = targetPos + (teamOffsets[soldier.team] || 0);

    // 优化：遍历一次找出最优目标，避免完整排序的性能开销
    let bestTarget: UnitMonster = null;
    let minYDiff = Infinity;
    let minXDiff = Infinity;

    for (const monster of this.monsterList) {
      const yDiff = Math.abs(targetY - monster.position.y);
      // 超出攻击范围直接跳过
      if (yDiff > attackRange) continue;

      const xDiff = Math.abs(soldier.position.x - monster.position.x);

      // 优先选择y差值小的目标
      if (yDiff < minYDiff || (yDiff === minYDiff && xDiff < minXDiff)) {
        bestTarget = monster;
        minYDiff = yDiff;
        minXDiff = xDiff;
      }
    }

    return bestTarget;
  }

  getSkillRangeMonsters(asc: AbilitySystemComponent, skillId: number) {
    const skillInfo = SkillList[skillId];
    const range = SolidierMgr.Instance.getNowSkillRange(asc, skillInfo.id);
    const start = { x: 0, y: -FightConfig.height / 2 };
    const monsters = this.monsterList.filter(one => {
      const distance = skillInfo.attackRange[1] ? Math.abs(start.y - one.position.y) : getDistance(start, one.position);
      return distance <= range;
    });
    return monsters;
  }

  getNearMostters(asc: AbilitySystemComponent, skillId: number, num: number = 1) {
    let monsters = this.getSkillRangeMonsters(asc, skillId);
    monsters.sort((a, b) => a.position.y - b.position.y);
    return monsters.slice(0, num);
  }

  getAreaMonsters(targetPos: { x: number, y: number }, r: number) {
    return this.monsterList.filter(one => getDistance(one.position, targetPos) <= r);
  }

  getAttackMonsters(params: {
    unitId: number,
    type: number, // 0首发目标 1连发目标 2切换目标
    num: number,
    asc: AbilitySystemComponent,
    oldTargets: UnitMonster[],
    self?: UnitBullet,
    target?: UnitMonster,
    targetPos?: { x: number, y: number },
  }) {
    const unitInfo = UnitLists[params.unitId];
    // 没有查找规则，直接返回最近的目标
    if (unitInfo.findRuleIds.length == 0) {
      return this.getNearMostters(params.asc, unitInfo.skillId, params.num);
    }
    // 查找规则寻找目标
    let rules = unitInfo.findRuleIds[0].map(ruleId => GFindRuleLib.RuleList[ruleId]);
    if (params.type == 1) {
      if (unitInfo.findRuleIds[1]) {
        rules = unitInfo.findRuleIds[1].map(ruleId => GFindRuleLib.RuleList[ruleId]);
      }
    }
    if (params.type == 2) {
      if (unitInfo.findRuleIds[1]) {
        rules = unitInfo.findRuleIds[1].map(ruleId => GFindRuleLib.RuleList[ruleId]);
      }
      if (unitInfo.findRuleIds[2]) {
        rules = unitInfo.findRuleIds[2].map(ruleId => GFindRuleLib.RuleList[ruleId]);
      }
    }
    let result = [];
    let ruleIndex = 0;
    while (ruleIndex < rules.length && result.length < params.num) {
      const rule = rules[ruleIndex];
      ruleIndex++;
      let monsters: UnitMonster[] = [];
      // 过滤满足条件的怪物
      this._monsterList.forEach(monster => {
        let state = monster && monster.active;
        rule.filterType.forEach((type, index) => {
          // 技能范围过滤
          if (state && type == 1) {
            const skillInfo = SkillList[unitInfo.skillId];
            const range = SolidierMgr.Instance.getNowSkillRange(params.asc, skillInfo.id);
            const start = { x: 0, y: -FightConfig.height / 2 };
            const distance = skillInfo.attackRange[1] ? Math.abs(start.y - monster.position.y) : getDistance(start, monster.position);
            state = distance <= range;
          }
          // 参考范围过滤
          if (state && type == 2) {
            let targetPos: { x: number, y: number } = { x: 0, y: FightConfig.Bottom };
            if (rule.filterParams[index][0] === 1) {
              targetPos = { ...params.self.position };
            }
            if (rule.filterParams[index][0] === 2) {
              if (params.target) {
                targetPos = { ...params.target.position };
              } else {
                targetPos = params.targetPos;
              }
            }
            state = getDistance(monster.position, targetPos) <= rule.filterParams[index][1];
          }
          // 排除历史目标
          if (state && type === 3) {
            state = !params.oldTargets.includes(monster);
          }
          // 排除父级目标
          if (state && type === 4) {
            state = params.target !== monster;
          }
        });
        if (state) {
          monsters.push(monster);
        }
      });

      // 按指定规则排序
      monsters.sort((a, b) => {
        let state = 0;
        rule.sortType.forEach((type, index) => {
          // 距离排序
          if (state == 0 && type === 1) {
            state = a.position.y - b.position.y;
            if (rule.sortParams[index][0] === 1) {
              state = getDistance(a.position, params.self.position) - getDistance(b.position, params.self.position);
            }
            if (rule.sortParams[index][0] === 2) {
              state = getDistance(a.position, params.target.position) - getDistance(b.position, params.target.position);
            }
            if (rule.sortParams[index][1] === 1) {
              state = -state;
            }
          }
          // 仇恨排序
          if (state == 0 && type === 2) {
            state = (a.hatred + (2000 - Math.abs(rule.sortParams[index][0] - a.position.y)) * a.hatredFactor) - (b.hatred + (2000 - Math.abs(rule.sortParams[index][0] - b.position.y)) * b.hatredFactor);
            if (rule.sortParams[index][1] === 1) {
              state = -state;
            }
          }
          // 随机排序
          if (type === 3) {
            state = Random.getUniform() - 0.5;
          }
        });
        return state;
      });
      result = monsters.slice(0, params.num);
      console.log(result.map(o => o.uuid));
    }
    return result;
  }
}