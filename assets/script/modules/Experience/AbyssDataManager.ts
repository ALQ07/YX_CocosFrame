import Utils from 'db://assets/GM/Utils/Utils';
import { MonsterMgr } from 'db://assets/plugin/FightMgr/MonsterMgr/MonsterMgr';
import { SolidierMgr } from 'db://assets/plugin/FightMgr/SoldierMgr/SoldierMgr';
import { SoldierSetting } from 'db://assets/plugin/Fighting/FightConfig';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { LevelType } from '../../../plugin/FightUtils';
import Fighting from '../../../plugin/Fighting/Fighting';
import FightHelper from '../Fight/FightHelper';
import { PlayerInfo } from '../Fight/UIFightResult';
import { UIAbyssChallenge } from './UIAbyssChallenge';

export class AbyssDataManager {
  private static _instance: AbyssDataManager = null;
  public static get Instance(): AbyssDataManager {
    if (!this._instance) {
      this._instance = new AbyssDataManager();
    }
    return this._instance;
  }

  private _startLayer: number = 0; //开始层数
  private _layer: number = 0; //当前层数

  public pass() {
    this._layer++;
    if (this.layer % excel.Constant_constant[73].Value1 == 0) {
      this.updateRandomattrIds();
    }
  }

  public get startLayer() {
    return this._startLayer;
  }

  public get layer() {
    return this._layer;
  }

  private reward: pb.IRewards[];
  private level: excel.IScene_SceneRow;

  public addReward(newReward: pb.IRewards) {
    this.reward.push(newReward);
  }

  public setReward(reward: pb.IRewards[]) {
    this.reward = reward;
  }

  public getReward() {
    return this.reward;
  }

  private nextFight: boolean = true;

  public setNextFight(nextFight: boolean) {
    this.nextFight = nextFight;
  }

  private uiAbyssChallenge: UIAbyssChallenge;

  public init(uiAbyssChallenge: UIAbyssChallenge) {
    this.uiAbyssChallenge = uiAbyssChallenge;
    this.reward = [];
  }

  public enterFight() {
    GM.Network.SendMsg(11740, {
      function: 101,
      op: 6
    }, (proto, data: any) => {
      if (data.code == 0) {
        this.initRandomattrIds();
        this.openAbyssUIFight();
      } else {
        if (this.getReward().length > 0) {
          let player1: PlayerInfo = {
            info: GM.player.playerInfo,
            skill: null
          }
          GM.UIMgr.Open(UIEnum.UIFightResult, { deadSoldiers: SolidierMgr.Instance.deadSoliers, progress: 1, result: true, reward: AbyssDataManager.Instance.getReward(), players: [player1], stageId: this.level.Scene_id, levelType: LevelType.Abyss, totalDamage: Fighting.Instance.getTotalDamage() } as any);
        }
      }
    }, this.uiAbyssChallenge)

  }

  public openAbyssUIFight(continueFight: boolean = false): void {
    if (!this.nextFight) {
      return;
    }
    let sceneid = 3001;
    if (!continueFight) {
      this._startLayer = GM.player.abyss.nowLv ?? 1;
      this._layer = this._startLayer;
      if (this._layer % excel.Constant_constant[73].Value1 == 0) {
        sceneid = 3999;
      }
      Fighting.Instance.levelId = sceneid;
      this.level = excel.Scene_Scene[sceneid];
      FightHelper.Instance.buildFight({
        levelId: sceneid,
        fightCount: 0,
        seed: Math.floor(Math.random() * 100000),
        isTest: false,
        soliderSetting: SoldierSetting.HasStartSoldier,
      });
    } else {
      if (this._layer % excel.Constant_constant[73].Value1 == 0) {
        sceneid = 3999;
      }
      Fighting.Instance.levelId = sceneid;
      this.level = excel.Scene_Scene[sceneid];
      const startMonsters = [];
      this.level.initialenemies.forEach((one, index) => {
        startMonsters.push([one, this.level.enemypos[index]]);
      });
      const waves = Utils.getWavesBayLevelId(this.level.Scene_id, 0, this._startLayer, this._layer);
      MonsterMgr.Instance.resetWaves(waves, startMonsters);
      Fighting.Instance.resume();
    }
  }

  private historyChoseCards: number[] = [];//已经选择过的选项卡数组

  public setHistoryChoseCards(historyChoseCards: number[]) {
    this.historyChoseCards = [];
    this.historyChoseCards = historyChoseCards;
  }

  public getHistoryChoseCards() {
    return this.historyChoseCards;
  }

  public removeHistoryChoseCards() {
    this.historyChoseCards = [];
  }

  private shenYuanChooseSkillLimit = 0;

  public addShenYuanChooseSkillLimit() {
    this.shenYuanChooseSkillLimit++;
  }

  public setShenYuanChooseSkillLimit(shenYuanChooseSkillLimit: number) {
    this.shenYuanChooseSkillLimit = shenYuanChooseSkillLimit;
  }

  public getShenYuanChooseSkillLimit() {
    return this.shenYuanChooseSkillLimit;
  }

  private randomattrIds: number[] = [];

  public initRandomattrIds() {
    this.randomattrIds = [];
    this.randomattrIds = this.randomattrIdList();
  }

  public getGeList() {
    let geList: number[] = [];
    this.randomattrIds.forEach(it => {
      geList.push(excel.Experience_AbyssLevelGE[it].effect);
    })
    return geList;
  }

  public getRandomattrIds() {
    return this.randomattrIds;
  }

  public randomattrIdList(): number[] {//随机三条属性id
    let list: number[] = [];

    Object.values(excel.Experience_AbyssLevelGE).forEach(it => {
      if (it.level == 1) {
        list.push(it.ID);
      }
    })

    const shuffled = [...list];

    // Fisher-Yates 洗牌算法
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    console.log(`深渊挑战随机的特殊效果:`, shuffled.slice(0, 3));
    // 返回前三个元素（自动处理数组长度不足的情况）
    return shuffled.slice(0, 3);

  }

  public updateRandomattrIds() {
    // 创建数组副本避免修改原数组
    const newArr = [...this.randomattrIds];

    // 收集所有可操作元素的索引（尾数 <3）
    const availableIndices: number[] = [];
    for (let i = 0; i < newArr.length; i++) {
      const lastDigit = newArr[i] % 10;
      if (lastDigit < 3) {
        availableIndices.push(i);
      }
    }

    // 如果没有可操作元素，直接返回副本
    if (availableIndices.length === 0) return newArr;

    // 随机选择一个可操作元素的索引
    const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];

    // 执行 +1 操作
    const currentNum = newArr[randomIndex];
    const newLastDigit = (currentNum % 10) + 1;
    newArr[randomIndex] = Math.floor(currentNum / 10) * 10 + newLastDigit;
    this.randomattrIds = [];
    this.randomattrIds = newArr;
    console.log(`深渊挑战随机的特殊效果:`, newArr);
  }






}

