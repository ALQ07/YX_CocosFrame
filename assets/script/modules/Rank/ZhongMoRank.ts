import { _decorator, Button, Component, Node } from 'cc';
import { Rank } from './Rank';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { HeadData } from '../Friend/HeadHandler';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import Utils from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('ZhongMoRank')
export class ZhongMoRank extends Rank {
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
            rankType: 3,
            beginRank: 1,
            endRank: 100
        }, (proto, data: any) => {
            this.node.active = true;
            this.rankNode = this.node;
            this.rankPeople = data.rankList;
            this.myRank = data.myRank;
            this.myValue = data.myValue;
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
            GM.UIMgr.Open(UIEnum.ZhongMoRewardShow);
        });
    }
    update(deltaTime: number) {
        this.ItemUpdate();
    }
    GetCore(itemId: number): string {
        return this.coreString.replace('%d', Utils.GetBigNumTxt(this.rankPeople[itemId].value));
    }
    GetName(itemId: number): string {
        return this.rankPeople[itemId].name;
    }
    GetRank(itemId: number): string {
        return this.rankPeople[itemId].rank.toString();
    }
    GetMyCore(): string {
        return this.coreString.replace('%d', Utils.GetBigNumTxt(this.myValue));
    }
    GetTiele(itemId: number): string {
        let titleId = this.rankPeople[itemId].title;
        if (titleId) {
            return excel.Playerinfo_Title[titleId].TitleName;
        }
        return null;

    }
    GetTime(itemId: number): string {
        return "";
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

    getClickHead(itemId: number) {
        const initData = {
            level: this.rankPeople[itemId].lv,
            power: this.rankPeople[itemId].power,
            uid: this.rankPeople[itemId].uid,
            playerName: this.rankPeople[itemId].name,
            icon: this.rankPeople[itemId].icon,
        }
        return initData;
    }
}


