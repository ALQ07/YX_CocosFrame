import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIMain } from '../Home/UIMain';
import { UICollectReward } from './UICollectReward';
const { ccclass, property } = _decorator;
export interface UIcollectTaskUIArg extends UIArg {
    curChapter: number;
}
@ccclass('CollectTask')
export class CollectTask extends Component {
    @property(Label)
    private curStar: Label;//当前星数
    @property(Label)
    private totalStar: Label;//总星数
    @property(Label)
    private chapterName: Label;//章节名
    @property(Node)
    private starRewardSet: Node;//集星奖励集合
    @property(Node)
    private starReward: Node;//集星奖励
    @property(Node)
    private starRewardGood: Node;//集星奖励物品
    @property(Node)
    private repairStarBtn: Node;//补星
    @property(Node)
    private closeBtn: Node;//关闭

    private curChapter: number = 0;
    private starCount: number = 0;
    private unattainReward: Node[] = [];//未获得奖励
    private attainReward: Node[] = [];//已获得奖励
    private getId: number[] = [];//待领取id

    protected onLoad(): void {
        this.curChapter = this.node.getComponent(UIComponent).arg.curChapter;
        this.starReward = instantiate(this.starReward);
        this.starRewardGood = instantiate(this.starRewardGood);
        this.starRewardSet.removeAllChildren();
        this.starCount = GM.player.chapterRewardSystem.nowStarMap[this.curChapter] ? GM.player.chapterRewardSystem.nowStarMap[this.curChapter].value : 0;

    }
    start() {
        this.SetChapterName(excel.ChapTerReward_ChapterReward[this.curChapter].ChapterName);
        this.InitAttainList();
        this.InitAllButton();
    }
    InitAllButton(): void {
        this.SetRepairButton();
        this.SetCloseButton();
    }
    SetRepairButton(): void {
        this.repairStarBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
            GM.UIMgr.Close(GM.UIMgr.FindByClass(UICollectReward));
            let lastId: number = GM.player.checkPoint.nowLv;
            GM.player.checkPoint.ordinary.ForEach((key, value) => {
                if (value.progress > 0 && value.progress / 10000 < 1) {
                    lastId = value.id;
                    return false;
                }
                return true;
            })
            GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).selectLv(lastId);
        })
    }
    SetCloseButton(): void {
        this.closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //设置章节名
    SetChapterName(name: string): void {
        this.chapterName.string = name;
    }
    //设置展示的星数
    SetShowStarCount(totalCount: number): void {
        this.curStar.string = this.starCount.toString();
        this.totalStar.string = totalCount.toString();
    }

    //初始化章节奖励列表
    InitAttainList(): void {
        let attainStarRowSet: excel.IChapTerReward_StarRewardRow[] = Object.values(excel.ChapTerReward_StarReward);
        let i: number = 0;
        let attainStarRow: excel.IChapTerReward_StarRewardRow = attainStarRowSet[i];
        while (attainStarRow && attainStarRow.Chapter != this.curChapter) {
            ++i;
            attainStarRow = attainStarRowSet[i];
        }
        let j: number = 0;
        while (attainStarRow && attainStarRow.Chapter == this.curChapter) {
            let starReward: Node = instantiate(this.starReward);;
            this.InitStarReward(attainStarRowSet[i], starReward);
            ++i;
            attainStarRow = attainStarRowSet[i];
            ++j;
        }
        this.SetShowStarCount(attainStarRowSet[i - 1].StarNum);
        this.ShowAllStarReward();
    }
    InitStarReward(attainStarRow: excel.IChapTerReward_StarRewardRow, starReward: Node): void {
        this.InitStarCount(attainStarRow.StarNum, starReward);
        this.InitStarAllReward(attainStarRow, starReward);
        this.InitStarRewardState(attainStarRow, starReward);
    }
    //初始化星级
    InitStarCount(starCount: number, starReward: Node): void {
        starReward.getChildByName('Label').getComponent(Label).string = starCount.toString();
    }
    //初始化奖励
    InitStarAllReward(attainStarRow: excel.IChapTerReward_StarRewardRow, starReward: Node): void {
        let goodSet: Node = starReward.getChildByPath('content');
        Object.values(attainStarRow.ChapterReward).forEach((item, index) => {
            let good: Node = goodSet.children[index];
            if (!good) {
                good = instantiate(this.starRewardGood);
                goodSet.addChild(good);
            }
            good.getComponent(Goods).init(item[0], { num: item[1] });
        })
    }
    //奖励状态
    InitStarRewardState(attainStarRow: excel.IChapTerReward_StarRewardRow, starReward: Node): void {
        if (GM.player.chapterRewardSystem[attainStarRow.id]) {
            //已领取
            starReward.getChildByName('already').active = true;
            this.attainReward.push(starReward);
            return;
        }
        if (attainStarRow.StarNum <= this.starCount) {
            //可领取
            starReward.getChildByName('already').active = true;
            this.getId.push(attainStarRow.id);
            this.attainReward.push(starReward);
            return;
        }
        //未完成
        starReward.getChildByName('btn_task').active = true;
        this.unattainReward.push(starReward);
    }
    //展示所有集星奖励
    ShowAllStarReward(): void {
        if (this.getId.length) {
            //有待领取的自动领取
            GM.Network.SendMsg(13200, {
                rewardType: 2,
                rewardId: this.getId
            }, (proto, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                }
            }, this)
        }
        for (const star of this.unattainReward) {
            this.starRewardSet.addChild(star);
        }
        for (const star of this.attainReward) {
            this.starRewardSet.addChild(star);
        }
    }

}


