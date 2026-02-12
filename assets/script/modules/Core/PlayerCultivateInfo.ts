import { _decorator } from 'cc';
import { GeInfo } from '../../../plugin/FightUtils';
import { UICore } from './UICore';
import GM from '../../../GM/GM';
import { PB_BaseMap } from '../../../GM/DataMgr/PlayerMgr/PB_BaseMap';
import { PB_t_OptionMap } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_OptionMap';
import { PB_t_GemMap } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemMap';
import { PB_t_GemInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { GEffectLib } from '../../../plugin/GAS/GASGen/GEffectLib';
const { ccclass, property } = _decorator;

@ccclass('PlayerCultivateInfo')
export class PlayerCultivateInfo {
    static startGeInfo: GeInfo[] = [];
    static staticGeInfo: GeInfo[] = [];
    static InitData: boolean = false;
    static InitTempData: boolean[] = [false, false, false];
    static tempGemArr: GeInfo[][] = [[]]
    start() {

    }
    static Init(): void {
        //开始初始化
        let geInfo: GeInfo[][];
        geInfo = UICore.GetGeInfo();
        PlayerCultivateInfo.startGeInfo.push(...geInfo[0]);
        PlayerCultivateInfo.staticGeInfo.push(...geInfo[1]);
        PlayerCultivateInfo.InitData = true;
    }
    static ResetTempData(index: number): void {
        PlayerCultivateInfo.InitTempData[index] = true;
        if (PlayerCultivateInfo.InitTempData[0] && PlayerCultivateInfo.InitTempData[1]) {
            // 全部用完
            for (let i = 0; i < PlayerCultivateInfo.InitTempData.length; ++i) {
                PlayerCultivateInfo.InitTempData[i] = false;
            }
        }
    }
    public static GetStartGeInfo() {
        if (!PlayerCultivateInfo.InitData) {
            //开始初始化
            PlayerCultivateInfo.Init();
        }
        if (!PlayerCultivateInfo.InitTempData[2]) {
            this.GetGemSkillGeInfo();
            PlayerCultivateInfo.InitTempData[2] = true
        }
        PlayerCultivateInfo.ResetTempData(0);
        return PlayerCultivateInfo.startGeInfo.concat(PlayerCultivateInfo.tempGemArr[0]);

    }
    public static GetstaticGeInfo() {
        if (!PlayerCultivateInfo.InitData) {
            //开始初始化
            PlayerCultivateInfo.Init();
        }
        if (!PlayerCultivateInfo.InitTempData[2]) {
            this.GetGemSkillGeInfo();
            PlayerCultivateInfo.InitTempData[2] = true;

        }
        PlayerCultivateInfo.ResetTempData(1);
        return PlayerCultivateInfo.staticGeInfo.concat(PlayerCultivateInfo.tempGemArr[1]);
    }
    public static AddStartGeInfo(geInfo: GeInfo) {
        PlayerCultivateInfo.startGeInfo.push(geInfo);
    }
    public static AddstaticGeInfo(geInfo: GeInfo) {
        PlayerCultivateInfo.staticGeInfo.push(geInfo);
    }
    //宝石ge
    public static GetGemSkillGeInfo(): void {
        PlayerCultivateInfo.tempGemArr[0] = [];
        PlayerCultivateInfo.tempGemArr[1] = [];

        //返回宝石技能
        let optionId: number = GM.player.equipSystem.equip.optionId;
        let optionMap: PB_t_OptionMap = GM.player.equipSystem.optionMap[optionId];
        let gemsMap: PB_BaseMap<PB_t_GemMap> = optionMap.gemMap;
        for (let i = 1; i < 7; ++i) {
            //装备的宝石
            let gems: PB_t_GemMap = gemsMap[i];
            for (let j = 0; j < gems.uniteId.length; ++j) {
                let gemEquipId: number = gems.uniteId[j];
                if (gemEquipId == 0) {
                    //没装备
                    continue;
                }
                let gemInfo: PB_t_GemInfo = GM.player.equipSystem.gemInfo[gemEquipId];
                let gemId: number = gemInfo.gemId;
                let geId: number = excel.Gem_Gem[gemId].Gem_Effect;
                if (geId) {
                    //存在效果
                    let skillId: number = GEffectLib.GEffectIdToSkillId[geId]
                    let geInfo: GeInfo = {
                        skillId: skillId,
                        count: 0,
                        geIds: [geId]
                    }
                    if (skillId == 0 || skillId == 99999) {
                        PlayerCultivateInfo.tempGemArr[0].push(geInfo);
                    } else {
                        PlayerCultivateInfo.tempGemArr[1].push(geInfo);
                    }
                }
            }
        }
        // return geInfoArr;
    }
}


