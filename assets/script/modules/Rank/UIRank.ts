import { _decorator, Button, Component, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { Dropdown } from '../Common/Item/Dropdown';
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
    private page: Node[] = [];
    private pageName: string[] = []

    start() {
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        let mainLevel: Node = this.node.getChildByPath('bg/MainLevel');
        let abyssChallenge: Node = this.node.getChildByPath('bg/AbyssChallenge');
        let UIGuildBossRank: Node = this.node.getChildByPath('bg/UIGuildBossRank');
        this.page = [mainLevel, abyssChallenge, UIGuildBossRank]
        this.pageName = ['主线关卡', '伏魔排行', 'Boss排行']
        this.index = this.node.getComponent(UIComponent).arg.index;
        this.ShowPage();
        this.InitDropDown();
        this.SetCloseButton();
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
    //初始化下拉框
    InitDropDown(): void {
        let dropDown: Dropdown = this.node.getChildByPath('bg/Dropdown').getComponent(Dropdown);
        dropDown.SelectIndex = this.index;
        dropDown.Init(this.pageName[this.index],
            [{ label: this.pageName[0], value: 0 },
            { label: this.pageName[1], value: 1 },
            { label: this.pageName[2], value: 2 }], (value: number) => {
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


