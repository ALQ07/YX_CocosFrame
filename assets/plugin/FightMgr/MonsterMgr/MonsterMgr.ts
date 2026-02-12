import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import { Random } from "../../Fighting/Math";
import UnitFactory from "../../Fighting/UnitFactory";
import UnitBullet from "../../Fighting/Units/UnitBullet";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import UnitSoldier from "../../Fighting/Units/UnitSoldier";
import { getAngle, getDistance, getSpeed, LevelType, shuffleArray, UnitParams, UnitType, WaveInfo } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GASCLib } from "../../GAS/GASGen/GASCLib";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { ConstantList } from "../../GAS/GASGen/GConstantLib";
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
  private activeWaves: { [key: number]: { wave: WaveInfo, times: number, timer: number } } = {};
  private waves: WaveInfo[] = [];
  private wave: number = 0;

  private monsteridList: number[] = [];
  private abyssEssenceID: number = 0;
  private abyssBossID: number = 0;
  public static get Instance(): MonsterMgr {
    if (this._instance == null) {
      this._instance = new MonsterMgr();
    }
    return this._instance;
  }

  public get monsterList() {
    return this._monsterList.filter(monster => monster.active);
  }

  public set canCreate(value: boolean) {
    this._canCreate = value;
  }

  public get canCreate() {
    return this._canCreate;
  }

  public init(waves: WaveInfo[]) {
    this.waves = waves.sort((a, b) => a.time - b.time);
  }

  public setAbyssMonsterData(monsteridList: number[], abyssBossID: number, abyssEssenceID: number) {
    this.monsteridList = monsteridList;
    this.abyssEssenceID = abyssEssenceID;
    this.abyssBossID = abyssBossID;
  }

  public getWaveInfo(waveId: number) {
    return this.waves.find(one => one.wave_id === waveId);
  }

  update(dt: number) {
    this.updateMonsterSpawing(dt);
  }

  InitMonsterAttr(asc: AbilitySystemComponent, monsterInfo: MonsterInfo, enemy_atk: number, enemy_hp: number) {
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
    const length = Object.keys(this.activeWaves).length;
    const wave = this.waves[length];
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
    Object.keys(this.activeWaves).forEach((key) => {
      const one = this.activeWaves[parseInt(key)];
      if (one.times < one.wave.enemy_qty) {
        if (one.timer <= 0) {
          let num = one.wave.enemy_num;
          one.times += num;
          if (one.times > one.wave.enemy_qty) {
            num = one.wave.enemy_qty - one.times;
            one.times = one.wave.enemy_qty;
          }
          one.timer += one.wave.time_lag;
          for (let i = 0; i < num; i++) {
            let id = one.wave.enemy_id;
            if (Fighting.Instance.levelType == LevelType.Abyss) {
              if ([11, 12, 13].includes(one.wave.enemy_id)) {
                const index = Math.floor(Random.getUniform() * 3);
                id = this.monsteridList[index];
              }
              if (one.wave.enemy_id == 2) {
                id = this.abyssEssenceID;
              }
              if (one.wave.enemy_id == 3) {
                id = this.abyssBossID;
              }
            }
            Fighting.Instance.fightUI?.bossAppear(id);

            this.createMonster(id, one.wave.wave_id);
          }
        } else {
          one.timer -= dt;
        }
      }
    });
  }

  createMonster(id: number, waveId: number) {
    const monsterInfo = MonsterList[id];
    const waveInfo = this.waves.find(one => one.wave_id === waveId);
    const road = waveInfo.road[Random.getUniformInt(0, waveInfo.road.length - 1)];
    const asc = new AbilitySystemComponent();
    Fighting.Instance.asc.InitWithPreset(asc, 1, GASCLib.AbilitySystemComponentMap[monsterInfo.id]);
    // 生成怪物
    this.InitMonsterAttr(asc, monsterInfo, waveInfo.enemy_atk, waveInfo.enemy_hp);
    const size = { width: monsterInfo.colliderParams[0], height: monsterInfo.colliderParams[1] };
    let roadPosRange = [-FightConfig.width / 2 + Math.floor(FightConfig.width / 14 * road), -FightConfig.width / 2 + Math.floor(FightConfig.width / 14 * (road + 1))];
    if (road == 0) {
      roadPosRange[0] = -FightConfig.width / 2 + size.width / 2;
    }
    if (road == 13) {
      roadPosRange[1] = FightConfig.width / 2 - size.width / 2;
    }
    const position = { x: monsterInfo.type === 3 ? 0 : Random.getUniformInt(roadPosRange[0], roadPosRange[1]), y: FightConfig.height / 2 };
    const angle = getAngle({ x: 0, y: 0 }, { x: monsterInfo.moveParams[0], y: monsterInfo.moveParams[1] });
    const velocity = getSpeed(angle);
    const params: UnitParams = {
      id,
      waveId: waveInfo.wave_id,
      wave: waveInfo.wave,
      name: monsterInfo.name,
      position: position,
      velocity: velocity,
      speed: asc.GetAttributeCurrentValue(GAttrLib.Speed),
      size: size,
      scale: 1,
      rotation: 0,
    }
    const monster = UnitFactory.createMonster(asc, params);

    const speedLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      monster.speed = newValue;
    }

    const hpLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
      if (oldValue <= 0) return;
      const change = oldValue - newValue;
      Fighting.Instance.addText(change.toString(), { ...monster.position, y: monster.position.y + monster.size.height / 2 }, data);
      const unit: UnitType = data.geSpec?.GetMapValueByName('unit');
      let skillId = 0;
      if (unit instanceof UnitBullet) {
        skillId = UnitLists[unit.id]?.skillId ?? 0;
      } else {
        skillId = unit?.id ?? 0;
      }
      if (change > 0) {
        Fighting.Instance.fightUI?.playAttackedAnimation(monster);
        if (data.geSpec.Source == FightPlayerMgr.Instance.player1.asc) {
          if (FightPlayerMgr.Instance.player1.damageCount[skillId]) {
            FightPlayerMgr.Instance.player1.damageCount[skillId] += change;
          } else {
            FightPlayerMgr.Instance.player1.damageCount[skillId] = change;
          }
        } else if (data.geSpec.Source == FightPlayerMgr.Instance.player2?.asc) {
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
      FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
      FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ATTACKED}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName, extra: { skillId } });
      if (data.isCrit) {
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}-${unit?.id}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_CRIT}`, { self: unit, target: monster, geName: data.geSpec.GameplayEffect.GameplayEffectName });
      }
      if (oldValue > 0 && newValue <= 0) {
        monster.asc.AttributeAggregators.get(GAttrLib.HP).base.UnregisterPostCurrentValueChange(hpLisener);
        monster.asc.AttributeAggregators.get(GAttrLib.Speed).base.UnregisterPostCurrentValueChange(speedLisener);
        Fighting.Instance.fightUI?.whetheropenUITurntable(monster.id);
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
      Fighting.Instance.dropExp(monster.asc.GetAttributeCurrentValue(GAttrLib.MonsterExp), { ...monster.position });
      this._monsterList.splice(index, 1);
    }
    const lastWave = this.activeWaves[this.waves.length - 1];
    if (this.monsterList.length == 0 && lastWave && lastWave.wave.enemy_qty <= lastWave.times) {
      Fighting.Instance.gameOver(true);
    }
  }

  destroy() {
    MonsterMgr._instance = null;
  }

  getSoldierTarget(soldier: UnitSoldier) {
    const monsters = this._monsterList.sort((a, b) => a.position.y !== b.position.y ? a.position.y - b.position.y : Math.abs(soldier.position.x - a.position.x) - Math.abs(soldier.position.x - b.position.x));
    let y = 0;
    if (soldier.team == 1) {
      y = FireLineMgr.Instance.targetPos;
    }
    if (soldier.team == 2) {
      y = FireLineMgr.Instance.targetPos - FightConfig.soliderSpace;
    }
    if (soldier.team == 3) {
      y = FireLineMgr.Instance.targetPos - FightConfig.soliderSpace * 2;
    }
    return monsters.find(one => Math.abs(y - one.position.y) <= soldier.asc.GetAttributeCurrentValue(GAttrLib.AttackRange));
  }

  getSkillRangeMonsters(asc: AbilitySystemComponent, skillId: number) {
    const skillInfo = SkillList[skillId];
    const range = SolidierMgr.Instance.getNowSkillRange(asc, skillInfo.id);
    const start = { x: 0, y: -FightConfig.height / 2 }
    const monsters = this._monsterList.filter(one => {
      if (!one.active) return false;
      const distance = skillInfo.attackRange[1] ? Math.abs(start.y - one.position.y) : getDistance(start, one.position);
      return distance <= range;
    });
    return monsters;
  }

  getAtckMostters(params: {
    unitId: number,
    num: number,
    filters?: UnitMonster[],
    targetArea?: {
      targetPos: { x: number, y: number }, r: number
    },
    asc?: AbilitySystemComponent,
    skipRange?: boolean
  }) {
    let monsters = this._monsterList;
    if (params.asc) {
      const unitInfo = UnitLists[params.unitId];
      if (!params.skipRange) {
        monsters = this.getSkillRangeMonsters(params.asc, unitInfo.skillId);
      }
    }
    monsters = monsters.filter(one => {
      let inArea = true;
      if (params.targetArea) {
        inArea = getDistance(one.position, params.targetArea.targetPos) <= params.targetArea.r;
      }
      return one.active && !(params.filters || []).includes(one) && inArea
    }).sort((a, b) => a.position.y - b.position.y);
    let result: UnitMonster[] = [];

    // WYD
    if (params.unitId === 1001) {
      if (params.num > 2) {
        for (let i = 0; i < params.num; i++) {
          if (monsters[i]) {
            result.push(monsters[i]);
            if (i === 0) {
              monsters = shuffleArray(monsters.filter(one => {
                return getDistance(result[0].position, one.position) <= ConstantList[52].Value1;
              }));
            }
          }
        }
        return result;
      }
    }

    // 完全随机返回指定数量
    if ([3001, 4001, 4004, 4005, 5004, 6005, 8001, 9001, 9003, 10001, 13001, 13002, 13003, 11003, 10006, 10007, 20010].includes(params.unitId)) {
      monsters = shuffleArray(monsters);
      for (let i = 0; i < params.num; i++) {
        if (monsters[i]) {
          result.push(monsters[i]);
        }
      }
      return result;
    }

    // 默认返回最近的几个
    for (let i = 0; i < params.num; i++) {
      if (monsters[i]) {
        result.push(monsters[i]);
      }
    }
    return result;
  }
}