import { excel } from "db://assets/GM/DataMgr/ExcelData/excel";
import GM from "db://assets/GM/GM";
import { UIEnum } from "db://assets/GM/UIMgr/UIList";
import Utils from "db://assets/GM/Utils/Utils";
import FightConfig, { SoldierSetting } from "db://assets/plugin/Fighting/FightConfig";
import Fighting from "db://assets/plugin/Fighting/Fighting";
import { FightType, GeInfo, LevelType } from "../../../plugin/FightUtils";
import { PlayerCultivateInfo } from "../Core/PlayerCultivateInfo";
import { AbyssDataManager } from "../Experience/AbyssDataManager";

/**
 * 构建战斗参数
 * @param levelId 关卡id
 * @param fightCount 战斗次数
 * @param seed 随机种子
 * @param isTest 是否测试
 * @param soliderSetting 士兵设置
 * @param onlineParams 联机参数
 * @param geInfos 特殊效果
 */
interface buildFightParams {
  levelId: number,
  fightCount: number,
  seed: number,
  isTest: boolean,
  isGM?: boolean,
  soliderSetting: SoldierSetting,
  onlineParams?: { ownerId: number, roomId: string, ip: string, fightServer: string },
  geInfos?: GeInfo[],
}

export default class FightHelper {
  public static _fightHelper: FightHelper;

  public static get Instance(): FightHelper {
    if (!this._fightHelper) {
      this._fightHelper = new FightHelper();
    }
    return this._fightHelper;
  }

  //将出现的怪物id发送给后端
  MonsterDeadSendToNet() {
    //困难模式和普通模式才解锁图鉴
    if (Fighting.Instance.levelType == LevelType.Normal || Fighting.Instance.levelType == LevelType.Hard) {
      let monsterIdNumber: number[] = [];
      if (Fighting.Instance.appearedMonsters.size > 0) {
        for (const monsterId of Fighting.Instance.appearedMonsters) {
          if (!GM.player.pictureBook[monsterId]) {
            //该怪物没解锁
            monsterIdNumber.push(monsterId);
          }
        }
        GM.Network.SendMsg(11719, { soldiers: monsterIdNumber }, (proto: number, data: any) => {
          if (data.code == 0) {
            Fighting.Instance.appearedMonsters.clear();
          }
        }, null);
      }
    }
  }

  /**
   *  构建战斗
   * @param params 构建战斗参数
   */
  public buildFight(params: buildFightParams) {
    console.log("构建战斗", params);
    FightConfig.soldierSetting = params.soliderSetting;
    const levelInfo = excel.Scene_Scene[params.levelId];
    let fightType = params.onlineParams ? FightType.Online : FightType.Local;
    let levelId = params.levelId;
    let levelType = levelInfo.Scene_type;
    let expConfig = levelInfo.GameExp;
    let playerId = GM.player.playerInfo.uid;
    let ownerId = params.onlineParams ? params.onlineParams.ownerId : playerId;
    let seed = params.seed;
    let onlineParams = params.onlineParams;
    let allAttrs: { playerAttrs: { [key: number]: number }, soldierAttrs: { [key: number]: { [key: number]: number } } } = params.soliderSetting === SoldierSetting.NoSoldier ? {
      playerAttrs: {
        ...GM.player.attrSet.playerAttrs,
        15002: 0,
        15102: 0,
        15202: 0,
        15302: 0,
      },
      soldierAttrs: GM.player.attrSet.soldierAttrs,
    } : {
      playerAttrs: {
        ...GM.player.attrSet.playerAttrs,
        15202: GM.player.checkPoint.ordinary.Get(excel.Constant_constant[102].Value1)?.progress ? GM.player.attrSet.playerAttrs[15202] : 0,
      },
      soldierAttrs: GM.player.attrSet.soldierAttrs,
    };
    let staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
    let startEffects = PlayerCultivateInfo.GetStartGeInfo();
    if (params.geInfos) {
      startEffects.push(...params.geInfos);
    }
    let startMonsters: number[][] = [];
    levelInfo.initialenemies.forEach((one, index) => {
      startMonsters.push([one, levelInfo.enemypos[index]]);
    });
    let waves = Utils.getWavesBayLevelId(levelInfo.Scene_id, params.fightCount);
    FightConfig.isTest = params.isTest;
    FightConfig.isGM = params.isGM;
    // 普通关卡========================================================================
    if (levelInfo.Scene_type == LevelType.Normal) {
      let levelData = GM.player.checkPoint.ordinary.Get(levelInfo.Scene_id);
      if (levelData.progress > 0) {
        FightConfig.speed = Math.max(FightConfig.speed, FightConfig.maxSpeed);
      } else {
        FightConfig.speed = 1;
      }
    }

    // 精英关卡==========================================================================
    if (levelInfo.Scene_type == LevelType.Hard) {
      let levelData = GM.player.checkPoint.elite.Get(levelInfo.Scene_id);
      if (levelData.progress > 0) {
        FightConfig.speed = Math.max(FightConfig.speed, FightConfig.maxSpeed);
      } else {
        FightConfig.speed = 1;
      }
    }

    // 深渊挑战==========================================================================
    if (levelInfo.Scene_type == LevelType.Abyss) {
      waves = Utils.getWavesBayLevelId(levelInfo.Scene_id, params.fightCount, AbyssDataManager.Instance.startLayer, AbyssDataManager.Instance.layer);
      allAttrs = {
        playerAttrs: {
          ...GM.player.attrSet.playerAttrs,
          110: 0,
        },
        soldierAttrs: GM.player.attrSet.soldierAttrs,
      }
      let geList = AbyssDataManager.Instance.getGeList();
      geList.forEach(ge => {
        startEffects.push({
          skillId: 0,
          count: 0,
          geIds: [ge]
        })
      });
    }

    // 全球救援==========================================================================
    if (levelInfo.Scene_type == LevelType.Global) {
      let levelData = GM.player.checkPoint.elite.Get(levelInfo.Scene_id);
      if (levelData.progress > 0) {
        FightConfig.speed = Math.max(FightConfig.speed, FightConfig.maxSpeed);
      } else {
        FightConfig.speed = 1;
      }
      let sceneData = excel.Scene_Scene[levelInfo.Scene_id];
      let effectInfo = excel.GlobalRescue_GlobalRescueEffect[GM.player.rescueSystem.environment[sceneData.scene_order]];
      effectInfo.effect.forEach((id) => {
        startEffects.push({
          skillId: 0,
          count: 0,
          geIds: [id]
        })
      });
    }

    // 公会BOSS==========================================================================
    if (levelInfo.Scene_type == LevelType.GuildBoss) {
      //攻击加成
      startEffects.push({
        skillId: 0,
        count: 0,
        geIds: [excel.Alliance_constant[49].Value1]
      });
    }
    // 终末危机==========================================================================
    if (levelInfo.Scene_type == LevelType.ZhongMo) {
      allAttrs = {
        playerAttrs: {
          ...GM.player.attrSet.playerAttrs,
          110: 0,
        },
        soldierAttrs: GM.player.attrSet.soldierAttrs,
      }
      // 每受到10次伤害将血量上限更新未当前血量
      startEffects.push({
        skillId: 0,
        count: 0,
        geIds: [75012]
      });
    }
    Utils.addGuideAttr(allAttrs);
    // 打开战斗UI
    GM.UIMgr.Open(UIEnum.UIFight, {
      levelId,
      levelType,
      fightType,
      expConfig,
      playerId,
      ownerId,
      seed,
      onlineParams,
      allAttrs,
      staticEffects,
      startEffects,
      startMonsters,
      waves,
    } as any);
  }
}