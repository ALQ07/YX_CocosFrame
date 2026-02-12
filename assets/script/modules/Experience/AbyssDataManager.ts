import { SolidierMgr } from 'db://assets/plugin/FightMgr/SoldierMgr/SoldierMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { FightType, LevelType } from '../../../plugin/FightUtils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { PlayerCultivateInfo } from '../Core/PlayerCultivateInfo';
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





    private passNum: number = 0;//通关次数

    public addPassNum() {
        this.passNum++;
    }

    public getPassNum() {
        return this.passNum;
    }

    private reward: pb.IRewards[];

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

    private level: excel.IScene_SceneRow;
    public enterFight() {

        GM.Network.SendMsg(11740, {
            function: 101,
            op: 6
        }, (proto, data: any) => {
            if (data.code == 0) {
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

    public openAbyssUIFight() {
        if (!this.nextFight) {
            return;
        }
        let sceneid = 1000000
            + GM.player.abyss?.nowLv;
        // let sceneid = excel.Constant_constant[67].Value3[0][0];
        if (this.passNum == excel.Constant_constant[73].Value1) {//
            this.passNum = 0;
            sceneid = excel.Constant_constant[67].Value3[0][0];
        }
        const level = excel.Scene_Scene[sceneid];
        this.level = level;
        let levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
        if (level.Scene_type == 2) {
            levelData = GM.player.checkPoint.elite.Get(level.Scene_id);
        }

        const fightCount = levelData.count || 0;
        const waves = Utils.getWavesBayLevelId(level.Scene_id, fightCount);
        // const allAttrs = {
        //     playerAttrs: {
        //         ...GM.player.attrSet.playerAttrs,
        //         15002: 0,
        //         15102: 0,
        //         15202: 0,
        //         15302: 0,
        //     },
        //     soldierAttrs: GM.player.attrSet.soldierAttrs
        // };
        const allAttrs = GM.player.attrSet;
        const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
        const startEffects = PlayerCultivateInfo.GetStartGeInfo();


        GM.UIMgr.Open(UIEnum.UIFight, {
            level,
            fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Local, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs }
        } as any, () => {
            this.openAbyssUIFight();
        });
    }

    public getBossId(): number {
        let bossid = 0;
        if (this.passNum == 1) {
            this.passNum = 0;

        }
        return bossid;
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

}

