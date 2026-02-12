import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;
export interface UIBossTipsUIarg extends UIArg {
    wetherShow: boolean;
    sceneId: number;

}
@ccclass('UIBossTips')
export class UIBossTips extends Component {
    @property(Node)
    private bossShow: Node;//boss展示
    @property(Label)
    private bossName: Label;//boss名称
    @property(Label)
    private BossDesc: Label;//boss介绍
    @property(Label)
    private BossDeaths: Label;//boss死亡次数
    @property(Node)
    private bossHide: Node;//boss隐藏
    @property(Node)
    private bossReward: Node;//boss奖励
    @property(Node)
    private closeBtn: Node;//关闭按钮

    private sceneId: number;
    start() {
        let wetherShow: boolean = this.node.getComponent(UIComponent).arg.wetherShow;
        this.sceneId = this.node.getComponent(UIComponent).arg.sceneId;
        if (wetherShow) {
            this.InitShowBoss();
        } else {
            this.InitHideBoss();
        }
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) });
    }
    //初始化隐藏boss
    InitHideBoss(): void {
        this.bossHide.active = true;
        let sceneRow: excel.IScene_SceneRow = excel.Scene_Scene[this.sceneId];
        this.InitGoods(sceneRow.SpecialReward);
    }
    InitGoods(goods: number[][]): void {
        let good: Node = instantiate(this.bossReward.children[0]);
        for (let i = 0; i < goods.length; ++i) {
            let tempGood = this.bossReward.children[i];
            if (!tempGood) {
                tempGood = instantiate(good);
                this.bossReward.addChild(tempGood);
            }
            tempGood.getComponent(Goods).init(goods[i][0], { num: goods[i][1] });
        }
    }
    //初始化展示boss
    InitShowBoss(): void {
        this.bossShow.active = true;
        let sceneRow: excel.IScene_SceneRow = excel.Scene_Scene[this.sceneId];
        let deaths: number = GM.player.chapterRewardSystem.specialPassMap[this.sceneId] ? GM.player.chapterRewardSystem.specialPassMap[this.sceneId].value : 0;
        this.BossDeaths.string = `击杀数量：${deaths}`;
    }
}


