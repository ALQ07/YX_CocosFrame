import { _decorator, Button, Component, Node } from 'cc';
import { Rank } from './Rank';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from 'db://assets/GM/Utils/Utils';
import { HeadData } from '../Friend/HeadHandler';
import { playerData } from '../PlayerInfo/UIPlayerInfoTip';
const { ccclass, property } = _decorator;

@ccclass('MainLevel')
export class MainLevel extends Rank {
    private open: boolean = false;
    protected onEnable(): void {
        if (!this.open) {
            this.InitRank();
            this.InitButton();
        }
    }
    InitRank(): void {
        this.node.active = false;
        GM.Network.SendMsg(12100, {
            rankType: 1,
            beginRank: 1,
            endRank: 100
        }, (proto, data: any) => {
            this.node.active = true;
            this.rankNode = this.node;
            this.rankPeople = data.rankList;
            this.myRank = data.myRank;
            this.myValue = data.myValue;
            this.myRankData = data.myRankDate;
            this.InitData();
            this.InitAllRank();
            this.InitFrontRank();
            this.InitOnselfRank();
            this.alreadyInit = true;
        }, this)
        this.open = true;
    }
    InitButton(): void {
        this.node.getChildByName("btn_reward").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRankMainReward);
        });
    }
    update(deltaTime: number) {
        this.ItemUpdate();
    }
    GetCore(itemId: number): string {
        let sceneId: number = this.rankPeople[itemId].value;
        let SceneRow: excel.IScene_SceneRow = excel.Scene_Scene[sceneId];
        let str: string = "";
        if (SceneRow) {
            //防止数据问题出现的bug
            str = this.coreString.replace('%d', SceneRow.scene_order.toString());
            str = str.replace('%s', SceneRow.Scene_name);
        }
        return str;
    }
    GetName(itemId: number): string {
        return this.rankPeople[itemId].name;
    }
    GetRank(itemId: number): string {
        return this.rankPeople[itemId].rank.toString();
    }
    GetMyCore(): string {
        let sceneId: number = this.myValue;
        let SceneRow: excel.IScene_SceneRow = excel.Scene_Scene[sceneId];
        let str: string = "";
        if (SceneRow) {
            str = this.coreString.replace('%d', SceneRow.scene_order.toString());
            str = str.replace('%s', SceneRow.Scene_name);
        }
        return str;
    }
    GetTiele(itemId: number): string {
        let titleId = this.rankPeople[itemId].title;
        if (titleId) {
            return excel.Playerinfo_Title[titleId].TitleName;
        }
        return null;

    }
    GetTime(itemId: number): string {
        return Utils.formatSecondsToTime(this.rankPeople[itemId].duration);
    }

    GetHead(itemId: number): HeadData {
        let arr = []
        let data: HeadData = {
            level: this.rankPeople[itemId].lv,
            power: this.rankPeople[itemId].power,
            name: this.rankPeople[itemId].name
        }
        return data
    }

    getClickHead(itemId: number): playerData {
        const initData: playerData = {
            level: this.rankPeople[itemId].lv,
            power: this.rankPeople[itemId].power,
            uid: this.rankPeople[itemId].uid,
            playerName: this.rankPeople[itemId].name,
            icon: this.rankPeople[itemId].icon,
        }
        return initData;
    }

}


