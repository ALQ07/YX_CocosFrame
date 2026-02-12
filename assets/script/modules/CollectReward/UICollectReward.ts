import { _decorator, Button, Component, Label, Node, NodeEventType, tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_Int32Message } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Int32Message';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UICardRewardUIarg } from '../Card/cardReward';
import { Dropdown } from '../Common/Item/Dropdown';
import { UIcollectTaskUIArg } from './CollectTask';
import { UIBossTipsUIarg } from './UIBossTips';
const { ccclass, property } = _decorator;

@ccclass('UICollectReward')
export class UICollectReward extends Component {
    @property(Node)
    private sectionSelect: Node;//章节选择
    @property(Node)
    private sectionPass: Node;//章节通关
    @property(Node)
    private starFull: Node;//收集满星
    @property(Label)
    private currencyProgress: Label;//当前进度
    @property(Node)
    private skip: Node;//跳过动画
    @property(Node)
    private starReward: Node;//星级奖励
    @property(Label)
    private currencyStar: Label;//当前星级
    @property(Label)
    private totalStar: Label;//总星级
    @property(Node)
    private closeBtn: Node;//关闭按钮

    private sectionIndex: number = 0;
    private sectionRowSet: excel.IChapTerReward_ChapterRewardRow[] = [];
    private curSectionScene: Node = null;//当前场景节点
    private curRole: Node = null;
    private sectionRoad: Map<number, Node> = null;
    private beginChallenge: number = 0;
    private beforeChallenge: number = 0;
    private curChallenge: number = 0;
    private endChallenge: number = 0;
    private skipAnimtion: boolean = false;
    protected onLoad(): void {
        this.sectionRoad = new Map<number, Node>();
        this.sectionRowSet = Object.values(excel.ChapTerReward_ChapterReward);
        this.currencyProgress.string = `当前进度：第${excel.Scene_Scene[GM.player.playerInfo.battleIndex].scene_order}关`
    }
    start() {
        let curLevel = GM.player.playerInfo.battleIndex - 1;
        let dropDownSet: { label: string, value: any }[] = [];
        for (let i = 0; i < this.sectionRowSet.length; ++i) {
            dropDownSet.push({ label: this.sectionRowSet[i].ChapterName, value: i + 1 });
            this.sectionIndex = i;
            if (this.sectionRowSet[i].ChapterID > curLevel) {
                break;
            }
        }
        if (dropDownSet.length == 1) {
            //在第一个章节,不能切换
            dropDownSet[0].label = '挑战主线可解锁新章节';
            this.sectionSelect.getComponent(Dropdown).Init(this.sectionRowSet[this.sectionIndex].ChapterName, dropDownSet, null);
            this.RefreshUi(this.sectionIndex + 1);
        } else {
            this.sectionSelect.getComponent(Dropdown).Init(this.sectionRowSet[this.sectionIndex].ChapterName, dropDownSet, (value: number) => {
                //更换显示场景
                this.RefreshUi(value);
            });
            this.sectionSelect.getComponent(Dropdown).selectFun(this.sectionIndex);
        }
        this.SetButton();
    }
    SetButton(): void {
        this.SetSkipButton();
        this.SetCloseButton();
        this.SetCollectStarBtn();
    }
    SetSkipButton(): void {
        this.skip.on(NodeEventType.TOUCH_START, () => {
            this.skip.active = false;
            this.skipAnimtion = true;
        })
    }
    SetCloseButton(): void {
        this.closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    SetCollectStarBtn(): void {
        this.starReward.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UICollectTask, {
                curChapter: this.sectionRowSet[this.sectionIndex].id
            } as UIcollectTaskUIArg)
        })
    }
    //开始动画
    async runAnimation(road: Node): Promise<void> {
        return new Promise((resolve, reject) => {
            tween(this.curRole)
                .to(1, { position: road.getPosition() }, { easing: 'sineInOut' })
                .call(() => {
                    resolve();
                })
                .start();
        });
    }
    //循环动画
    async WaitAnimation(): Promise<void> {
        try {
            //增加跳过按钮
            this.skip.active = true;
            this.skipAnimtion = false;
            for (; this.beforeChallenge <= this.curChallenge; ++this.beforeChallenge) {
                let challengeRow: excel.IScene_SceneRow = excel.Scene_Scene[this.beforeChallenge];
                let road: Node = this.curSectionScene.getChildByName(`${challengeRow.InteriorID}`);
                //   this.sectionRoad.set(this.beginChallenge, road);
                await this.runAnimation(road);
                //延迟设置boss状态
                let beforeChallengeRow: excel.IScene_SceneRow = excel.Scene_Scene[this.beforeChallenge - 1];
                if (beforeChallengeRow && beforeChallengeRow.SpecialReward.length) {
                    let lastRoad: Node = this.curSectionScene.getChildByName(`${beforeChallengeRow.InteriorID}`);
                    let boss: Node = lastRoad.getChildByName('Boss');
                    //过了boss关卡
                    this.SetBossState(boss, beforeChallengeRow.scene_order, beforeChallengeRow.Scene_id, 1);
                }
                if (challengeRow.SpecialReward.length) {
                    //存在boss关卡
                    let boss: Node = road.getChildByName('Boss');
                    this.SetBossState(boss, challengeRow.scene_order, challengeRow.Scene_id, 2);
                    continue;
                }
                if (this.skipAnimtion) {
                    //跳过动画,这里到节点了会直接设置boss状态，所以节点要倒退
                    this.TraverseAllChallenge(--this.beforeChallenge, this.curChallenge, true);
                    return;
                }

            }
            //动画播放完成，重置状态
            this.skip.active = false;
            this.skipAnimtion = false;
        }
        catch (error) {

        }
    }
    //更新UI显示
    RefreshUi(sectionId: number): void {
        if (this.curSectionScene) {
            this.curSectionScene.active = false;
        }
        this.sectionIndex = sectionId - 1;
        this.curSectionScene = this.node.getChildByPath(`ChapterInfo/${sectionId}`);
        this.curRole = this.curSectionScene.getChildByName('role');
        this.curSectionScene.active = true;
        this.InitChallengeInfo();
        this.InitCollectStar();
        this.InitChapterReward();
        this.curRole.active = true;
        if (GM.player.playerInfo.battleIndex > this.endChallenge) {
            //现在关卡大于当前场景
            this.curRole.active = false;
        }
        //初始化已经经过的关卡
        this.TraverseAllChallenge(this.beginChallenge, this.beforeChallenge, true);
        //初始化未到的boss关卡，之前关卡的下一个即时开始
        ++this.beforeChallenge
        this.TraverseAllChallenge(this.beforeChallenge, this.endChallenge, false);
        //同样向之前关卡的下一个移动
        this.WaitAnimation();

    }
    //初始化章节奖励领取情况
    InitChapterReward(): void {
        //章节通关
        if (this.curChallenge < this.beforeChallenge) {
            //该章节已经通过
            this.sectionPass.getChildByName('get').active = true;
        } else {
            this.sectionPass.getChildByName('get').active = false;
        }
        this.sectionPass.off(Button.EventType.CLICK);
        this.sectionPass.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UICardReward, {
                specialPower: this.sectionRowSet[this.sectionIndex].ChapterReward
            } as UICardRewardUIarg)
        })
    }
    //初始化集星显示
    InitCollectStar(): void {
        let value: PB_t_Int32Message = GM.player.chapterRewardSystem.nowStarMap[this.sectionRowSet[this.sectionIndex].id];
        let star: number = value ? value.value : 0;
        this.currencyStar.string = star.toString();
        let totalStar: number = (this.endChallenge - this.beginChallenge + 1) * 3;
        this.totalStar.string = totalStar.toString();
        if (star == totalStar) {
            //满星
            this.starFull.getChildByName('get').active = true;
        } else {
            this.starFull.getChildByName('get').active = false;
        }
        this.starFull.off(Button.EventType.CLICK);
        this.starFull.on(Button.EventType.CLICK, () => {
            let chapterId: number = this.sectionRowSet[this.sectionIndex].id;
            let collectStarRowSet: excel.IChapTerReward_StarRewardRow[] = Object.values(excel.ChapTerReward_StarReward);
            let collectStarRow: excel.IChapTerReward_StarRewardRow = collectStarRowSet[0];
            for (let i = 0; i < collectStarRowSet.length; ++i) {
                collectStarRow = collectStarRowSet[i];
                if (collectStarRow.Chapter == chapterId && collectStarRow.MaxStarAttr.length) {
                    break;
                }
            }
            GM.UIMgr.Open(UIEnum.UICardReward, {
                specialPower: collectStarRow.MaxStarAttr
            } as UICardRewardUIarg)
        })
    }
    //初始化章节信息
    InitChallengeInfo(): void {
        //开始关卡和结束关卡
        this.endChallenge = this.sectionRowSet[this.sectionIndex].ChapterID;
        this.beginChallenge = excel.Constant_constant[102].Value1;
        if (this.sectionIndex != 0) {
            this.beginChallenge = this.sectionRowSet[this.sectionIndex - 1].ChapterID + 1;
        }
        this.beforeChallenge = GM.player.chapterRewardSystem.LastOpenChapter ? GM.player.chapterRewardSystem.LastOpenChapter.value : this.beginChallenge;
        if (this.beforeChallenge == 0 || this.beforeChallenge < this.beginChallenge) {
            this.beforeChallenge = this.beginChallenge;
        }
        this.curChallenge = GM.player.playerInfo.battleIndex;
        if (this.curChallenge > this.endChallenge) {
            //不需要走动画
            this.curChallenge = this.beginChallenge;
            this.beforeChallenge = this.endChallenge;
        }
        this.updataBeforeData();
    }
    //更新上个打开时的信息
    updataBeforeData(): void {
        if (GM.player.playerInfo.battleIndex != GM.player.chapterRewardSystem.LastOpenChapter.value) {
            //存储当前进去的关卡
            GM.Network.SendMsg(13201, {
                chapterId: GM.player.playerInfo.battleIndex
            }, (proto, data: any) => {

            }, this)
        }
    }
    //跳过动画去遍历关卡
    TraverseAllChallenge(beginChallenge: number, endChallenge: number, move: boolean = true): void {
        for (; beginChallenge <= endChallenge; ++beginChallenge) {
            let challenge: excel.IScene_SceneRow = excel.Scene_Scene[beginChallenge];
            let road: Node = this.curSectionScene.getChildByName(`${challenge.InteriorID}`);
            //   this.sectionRoad.set(this.beginChallenge, road);
            if (move && beginChallenge == endChallenge) {
                //设置主角节点
                this.curRole.setPosition(road.getPosition());
            }
            if (challenge.SpecialReward.length) {
                //存在boss关卡
                let boss: Node = road.getChildByName('Boss');
                if (move == false) {
                    //没到位置的
                    this.SetBossState(boss, challenge.scene_order, challenge.Scene_id, 3);
                    continue;
                }
                if (beginChallenge == endChallenge && this.beforeChallenge <= this.curChallenge/**在当前的章节 */) {
                    this.SetBossState(boss, challenge.scene_order, challenge.Scene_id, 2);
                    continue;
                }
                this.SetBossState(boss, challenge.scene_order, challenge.Scene_id, 1);
            }
        }
    }
    //设置boss状态
    SetBossState(boss: Node, order: number, sceneId: number, stage: number): void {
        boss.getChildByName('Label').getComponent(Label).string = `第${order}关`;
        switch (stage) {
            case 1:
                if (GM.player.chapterRewardSystem.specialRewardMap[sceneId]) {
                    //奖励已经领取
                    boss.getChildByName('zhezhao').active = false;
                    boss.getChildByName('boss').active = true;
                    boss.getChildByName('rewardbox').active = false;
                    boss.getChildByName('openRewardBos').active = true;
                    boss.off(Button.EventType.CLICK);
                    boss.on(Button.EventType.CLICK, () => {
                        GM.UIMgr.Open(UIEnum.UIBossTips, {
                            wetherShow: true,
                            sceneId: sceneId
                        } as UIBossTipsUIarg)
                    })
                } else {
                    //已经打败奖励未领取
                    boss.off(Button.EventType.CLICK);
                    boss.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(13202, {
                            sceneId: sceneId
                        }, (proto, data: any) => {
                            if (data.code == 0) {
                                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                                boss.getChildByName('zhezhao').active = false;
                                boss.getChildByName('boss').active = true;
                                boss.getChildByName('rewardbox').active = false;
                                boss.getChildByName('openRewardBos').active = true;
                                boss.off(Button.EventType.CLICK);
                                boss.on(Button.EventType.CLICK, () => {
                                    GM.UIMgr.Open(UIEnum.UIBossTips, {
                                        wetherShow: true,
                                        sceneId: sceneId
                                    } as UIBossTipsUIarg)
                                })
                            }
                        }, this)
                    })
                    boss.getChildByName('boss').active = true;
                    boss.getChildByName('zhezhao').active = false;
                    boss.getChildByName('rewardbox').active = true;
                }
                break;
            case 2:
                //正在打
                boss.getChildByName('boss').active = true;
                boss.getChildByName('rewardbox').active = false;
                boss.getChildByName('zhezhao').active = false;
                boss.off(Button.EventType.CLICK);
                boss.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIBossTips, {
                        wetherShow: true,
                        sceneId: sceneId
                    } as UIBossTipsUIarg)
                })
                break;
            case 3:
                //未碰到
                boss.getChildByName('zhezhao').active = true;
                boss.getChildByName('boss').active = false;
                boss.getChildByName('rewardbox').active = false;
                boss.off(Button.EventType.CLICK);
                boss.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIBossTips, {
                        wetherShow: false,
                        sceneId: sceneId
                    } as UIBossTipsUIarg)
                })
                break;
        }
    }

}


