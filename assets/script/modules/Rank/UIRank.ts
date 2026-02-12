import { _decorator, Button, Component, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { Dropdown } from '../Common/Item/Dropdown';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
export interface UIRankUIArg extends UIArg {
    index: number;//展示的排行
}
@ccclass('UIRank')
export class UIRank extends Component {
    // private mainLevel: Node;
    // private abyssChallenge: Node;
    // private terminalCrisis: Node;
    private index: number;
    private showPageName: string;
    private page: Node[] = [];
    private pageName: string[] = []

    start() {
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        let mainLevel: Node = this.node.getChildByPath('bg/MainLevel');
        let abyssChallenge: Node = this.node.getChildByPath('bg/AbyssChallenge');
        let UIGuildBossRank: Node = this.node.getChildByPath('bg/UIGuildBossRank');
        let Global: Node = this.node.getChildByPath('bg/Global');
        let ZhongMoWeiJi: Node = this.node.getChildByPath('bg/ZhongMo');
        let fogMaze: Node = this.node.getChildByPath('bg/FogMazeRank');
        this.page = [mainLevel]
        this.pageName = ['主线关卡']
        if (this.DecideUnlock(16)) {
            this.page.push(abyssChallenge);
            this.pageName.push('伏魔排行')
        }
        if (this.DecideUnlock(17)) {
            this.page.push(Global)
            this.pageName.push('位面探索');
        }
        if (GM.player.guildSystem && GM.player.guildSystem.guildBaseInfo && GM.player.guildSystem.guildBaseInfo.guildId != 0) {
            this.page.push(UIGuildBossRank)
            this.pageName.push('仙盟挑战');

        }
        if (this.DecideUnlock(19)) {
            this.page.push(ZhongMoWeiJi)
            this.pageName.push('次元入侵');
        }
        if (this.DecideUnlock(21)) {
            this.page.push(fogMaze)
            this.pageName.push('雾镜迷宫');
        }
        this.index = this.node.getComponent(UIComponent).arg.index;
        this.showPageName = this.node.getComponent(UIComponent).arg.name;
        if (this.showPageName) {
            this.ShowNamePage();
        } else {
            this.ShowPage();
        }
        this.InitDropDown();
        this.SetCloseButton();
    }
    DecideUnlock(functionID: number) {
        let fuctionRow: excel.IFuction_functionRow = excel.Fuction_function[functionID];
        let condition: number[] = fuctionRow.condition;
        if (condition) {
            //存在解锁条件
            switch (condition[0]) {
                case 1:
                    //等级
                    let lv: number = GM.player.playerInfo.level;
                    if (lv >= fuctionRow.condition_num[0]) {
                        break;
                    }
                    return false;
                    break;
                case 2:
                    //关卡
                    let stage: number = fuctionRow.condition_num[0];
                    if (GM.player.checkPoint.ordinary[stage]) {
                        break;
                    }
                    return false;
                    break;
                default:
                    break;
            }
        }
        return true;
    }
    ShowPage() {
        for (let i = 0; i < this.page.length; ++i) {
            if (this.index == i) {
                this.page[i].active = true;
                continue;
            }
            this.page[i].active = false;

        }
    }
    ShowNamePage() {
        for (let i = 0; i < this.pageName.length; ++i) {
            if (this.pageName[i] == this.showPageName) {
                this.page[i].active = true;
                this.index = i;
                continue;
            }
            this.page[i].active = false;
        }
    }
    //初始化下拉框 
    InitDropDown(): void {
        let dropDown: Dropdown = this.node.getChildByPath('bg/Dropdown').getComponent(Dropdown);
        dropDown.SelectIndex = this.index;
        let page: { label: string, value: any }[] = [];
        for (let i = 0; i < this.pageName.length; i++) {
            page.push({ label: this.pageName[i], value: i });
        }
        let pageName = this.pageName[this.index] ? this.pageName[this.index] : this.showPageName
        dropDown.Init(pageName,
            page, (value: number) => {
                this.index = value;
                this.ShowPage();
            })
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath('bg/btn_close');
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
}


