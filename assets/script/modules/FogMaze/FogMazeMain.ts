import { _decorator, Button, Component, instantiate, Label, math, Node, Prefab, ProgressBar, Sprite, SpriteFrame } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { fogChoseRandomArg } from './fogChoseRandom';
import { UIBuyTimesUIArg } from '../Experience/UIBuyTimes';
import { Goods } from '../Common/Item/Goods';
import { UIFogMazeMonsterUIArg } from './UIFogMazeMonster';
const { ccclass, property } = _decorator;
export enum BlockType {
    bright = 0,
    monster = 1,
    event = 2,
    shop = 3,
    safe = 4,
    arrow = 5,
    player = 6
}
@ccclass('FogMazeMain')
export class FogMazeMain extends Component {
    @property(Node)
    private content: Node = null;
    @property(Node)
    private second: Node = null;
    @property(Node)
    private third1: Node = null;
    @property(Node)
    private third2: Node = null;
    @property(Label)
    private curFloorInfo: Label = null;
    @property(Node)
    private refreshFloor: Node = null;
    private curContent: number = 1;
    private _blockList: Map<number, Node> = new Map<number, Node>();
    private playerBlock: Map<number, Node> = new Map<number, Node>();
    private checkBlock: Map<number, Node> = new Map<number, Node>();
    private monsterBlock: Map<number, Node> = new Map<number, Node>();
    private eventBlock: Map<number, Node> = new Map<number, Node>();
    private shopBlock: Map<number, Node> = new Map<number, Node>();
    private safeBlock: Map<number, Node> = new Map<number, Node>();
    private arrowBlock: Map<number, Node> = new Map<number, Node>();
    getTimeToNextSunday(): {
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    } {
        // 1. 将秒级时间戳转换为毫秒并创建 Date 对象
        const currentDate = new Date(GM.Network.GetServerTime() * 1000);

        // 2. 获取当前是星期几 (0 = 周日, 1 = 周一, ... 6 = 周六)
        const currentDay = currentDate.getDay();

        // 3. 计算到下一个周日需要增加的天数
        const daysToAdd = currentDay === 0 ? 3 : 3 - currentDay;

        // 4. 创建目标日期 (下一个周日的 00:00:00)
        const targetDate = new Date(currentDate);
        targetDate.setDate(currentDate.getDate() + daysToAdd);
        targetDate.setHours(5, 0, 0, 0); // 设置为周日0点整

        // 5. 计算时间差 (毫秒)
        const diffMs = targetDate.getTime() - currentDate.getTime();

        // 6. 将毫秒转换为天、小时、分钟、秒
        const diffSeconds = Math.floor(diffMs / 1000);
        const days = Math.floor(diffSeconds / 86400);
        const hours = Math.floor((diffSeconds % 86400) / 3600);
        const minutes = Math.floor((diffSeconds % 3600) / 60);
        const seconds = diffSeconds % 60;

        return { days, hours, minutes, seconds };
    }
    start() {
        if (!GM.player.fogMazeSystem || !GM.player.fogMazeSystem.fogMazeInfo) {
            //不存在数据
            this.node.active = false;
            GM.Network.SendMsg(13906, { uid: 0 }, (proto: number, data) => {
                if (data.code == 0) {
                    this.InitData();
                    this.node.active = true;
                }
            }, this)
        } else {
            this.InitData();
        }
        this.node.getChildByPath("bg/img_line/btn_close").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
        this.node.getChildByPath("bg/btnGroup/btn_rank").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRank, { name: "雾镜迷宫" } as any)
        })
        let countDownStr: Label = this.node.getChildByPath("bg/Time/rd_time").getComponent(Label);
        let coutDown: {
            days: number;
            hours: number;
            minutes: number;
            seconds: number;
        } = this.getTimeToNextSunday();
        countDownStr.string = `${coutDown.days}天${coutDown.hours}时${coutDown.minutes}分${coutDown.seconds}秒`;
        this.schedule(() => {
            let coutDown: {
                days: number;
                hours: number;
                minutes: number;
                seconds: number;
            } = this.getTimeToNextSunday();
            countDownStr.string = `${coutDown.days}天${coutDown.hours}时${coutDown.minutes}分${coutDown.seconds}秒`;
        }, 1)

    }
    InitData() {
        this.InitAllBlock();
        this.RefreshAllBlock();
        this.SetHardBlock();
        //  this.SetSelectBlockArrow();
        GM.EventMgr.Listen(["player.fogMazeSystem.fogMazeInfo.currentPosition"], () => {
            if (GM.player.fogMazeSystem.fogMazeInfo.currentPosition == 1101 && (GM.player.fogMazeSystem.fogMazeInfo.currentFloor == 4 || GM.player.fogMazeSystem.fogMazeInfo.currentFloor == 3)) {
                //结算
                GM.Network.SendMsg(13907, { uid: 0 }, () => {

                }, this);
            }
            this.RefreshAllBlock();
        }, this);
        GM.EventMgr.Listen(["player.fogMazeSystem.fogMazeInfo.selectedPosition"], () => {
            this.SetSelectBlockArrow();
        }, this);
        GM.EventMgr.Listen(["player.fogMazeSystem.fogMazeInfo.maxPoints"], () => {
            this.SetReward();
        }, this);
        let maxPoint: Label = this.node.getChildByPath("bg/img_text/rd_integral").getComponent(Label);
        maxPoint.string = `本期最高积分:${GM.player.fogMazeSystem.fogMazeInfo.maxPoints}`;
        GM.EventMgr.Listen(["player.fogMazeSystem.fogMazeInfo.maxPoints"], () => {
            maxPoint.string = `本期最高积分:${GM.player.fogMazeSystem.fogMazeInfo.maxPoints}`;
        }, this);
        this.second.on(Button.EventType.CLICK, () => {
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 320001,
                cost: excel.Experience_Experience[101].BuyTimesCost[0][1],
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        GM.Network.SendMsg(13905, { floor: 2 }, (proto: number, data) => {
                            if (data.code == 0) {
                                this.curContent = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
                                this.SetFloorInfo();
                                this.second.active = false;
                                this.HideAllBlock();
                                this.RefreshAllBlock();
                                this.SetHardBlock();
                            }
                        }, this)
                        return;
                    }
                }
            } as UIBuyTimesUIArg)
        })
        this.third1.on(Button.EventType.CLICK, () => {
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 320002,
                cost: excel.Experience_Experience[101].BuyTimesCost[0][1],
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        GM.Network.SendMsg(13905, { floor: 3 }, (proto: number, data) => {
                            if (data.code == 0) {
                                this.curContent = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
                                this.SetFloorInfo();
                                this.third1.active = false;
                                this.third2.active = false;
                                this.HideAllBlock();
                                this.RefreshAllBlock();
                                this.SetHardBlock();
                            }
                        }, this)
                        return;
                    }
                }
            } as UIBuyTimesUIArg)

        })
        this.third2.on(Button.EventType.CLICK, () => {
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 320003,
                cost: excel.Experience_Experience[101].BuyTimesCost[0][1],
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        GM.Network.SendMsg(13905, { floor: 4 }, (proto: number, data) => {
                            if (data.code == 0) {
                                this.curContent = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
                                this.SetFloorInfo();
                                this.third1.active = false;
                                this.third2.active = false;
                                this.HideAllBlock();
                                this.RefreshAllBlock();
                                this.SetHardBlock();
                            }
                        }, this)
                        return;
                    }
                }
            } as UIBuyTimesUIArg)

        })
        this.refreshFloor.on(Button.EventType.CLICK, () => {
            let decision: boolean[] = [false];
            GM.UIMgr.Open(UIEnum.UIBuyTimes, {
                messageId: 320003,
                cost: excel.Experience_Experience[101].BuyTimesCost[0][1],
                decision: decision,
                callBack: () => {
                    if (decision[0]) {
                        GM.Network.SendMsg(13906, { uid: 0 }, (proto: number, data) => {
                            if (data.code == 0) {
                                this.curContent = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
                                this.SetFloorInfo();
                                this.HideAllBlock();
                                this.RefreshAllBlock();
                                this.SetHardBlock();
                            }
                        }, this)
                        return;
                    }
                }
            } as UIBuyTimesUIArg)
        });
        this.node.getChildByPath("bg/btnGroup/btn_bag").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIFogMazeBag);
        })
        this.SetReward();

    }
    SetFloorInfo() {
        this.curFloorInfo.string = `${this.curContent == 4 ? 3 : this.curContent}/3层`
    }
    //设置困难格子
    SetHardBlock() {
        if (this.curContent == 4) {
            //困难模式
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_ 迷宫地块3/spriteFrame", SpriteFrame, (err, spriteframe) => {
                for (let blockNode of this._blockList) {
                    blockNode[1].getChildByPath("block").getComponent(Sprite).spriteFrame = spriteframe;
                }
            })
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_ 迷宫地块4/spriteFrame", SpriteFrame, (err, spriteframe) => {
                for (let blockNode of this._blockList) {
                    blockNode[1].getChildByPath("block/check_block").getComponent(Sprite).spriteFrame = spriteframe;
                }
            })
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_迷宫背景2/spriteFrame", SpriteFrame, (err, spriteframe) => {

                this.node.getChildByPath("bg").getComponent(Sprite).spriteFrame = spriteframe;

            })
        } else {
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_ 迷宫地块1/spriteFrame", SpriteFrame, (err, spriteframe) => {
                for (let blockNode of this._blockList) {
                    blockNode[1].getChildByPath("block").getComponent(Sprite).spriteFrame = spriteframe;
                }
            })
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_ 迷宫地块2/spriteFrame", SpriteFrame, (err, spriteframe) => {
                for (let blockNode of this._blockList) {
                    blockNode[1].getChildByPath("block/check_block").getComponent(Sprite).spriteFrame = spriteframe;
                }
            })
            GM.ResMgr.Res.load("modules/FogMaze/texture/img_迷宫背景/spriteFrame", SpriteFrame, (err, spriteframe) => {

                this.node.getChildByPath("bg").getComponent(Sprite).spriteFrame = spriteframe;

            })
        }

    }
    //记录格子
    InitAllBlock() {
        this.curContent = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
        this.SetFloorInfo();
        for (let i = 0; i < this.content.children.length; ++i) {
            let curBlockId: number = Number(this.content.children[i].name);
            this._blockList.set(curBlockId, this.content.children[i]);
        }
        this.SetSafeBlock();
    }
    //获取当前层级信息
    GetFloorInfo(curBlockId: number): number[][] {
        switch (this.curContent) {
            case 1:
                return excel.FogMaze_Grid[curBlockId].Content1;
                break;
            case 2:
                return excel.FogMaze_Grid[curBlockId].Content2;
                break;
            case 3:
                return excel.FogMaze_Grid[curBlockId].Content3;
                break;
            default:
                return excel.FogMaze_Grid[curBlockId].Content1;
                break;
        }
    }
    //设置格子
    SetBlock() {
        let curBlock: number = GM.player.fogMazeSystem.fogMazeInfo.currentPosition;
        this.SetBlockInfo(BlockType.player, curBlock);
        let selectcBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
        let nextBlock: number[] = excel.FogMaze_Grid[curBlock].NextGrid;

        let nextPos: number = GM.player.fogMazeSystem.fogMazeInfo.currentPosition + 100;
        let curLevel: number = Math.round(nextPos / 100);

        let pos: number = curLevel * 100;
        let addPos: number = 1;
        let block: Node = this._blockList.get(pos + addPos);
        while (block != null) {
            let blockId: number = pos + addPos;
            this.SetBlockInfo(BlockType.bright, pos + addPos);
            this.HidePassBlock(pos + addPos);
            this.SetBlockInfo(BlockType.bright, blockId);
            this.SetBlockInfo(this.GetFloorInfo(blockId)[0][0], blockId);
            if (selectcBlock == 0) {
                for (let i = 0; i < nextBlock.length; ++i) {
                    if (nextBlock[i] == blockId) {
                        //能够到达下一个格子
                        this.SetBlockInfo(BlockType.arrow, blockId);
                    }
                }
            } else if (selectcBlock == blockId) {
                this.SetBlockInfo(BlockType.arrow, blockId);
            }
            //显示下下层
            let afterBlock: number[] = excel.FogMaze_Grid[blockId].NextGrid;
            for (let j = 0; j < afterBlock.length; ++j) {
                this.SetBlockInfo(this.GetFloorInfo(afterBlock[j])[0][0], afterBlock[j]);
            }
            ++addPos;
            block = this._blockList.get(pos + addPos);
        }



    }
    SetSelectBlockArrow() {
        if (GM.player.fogMazeSystem.fogMazeInfo.selectedPosition != 0) {
            for (let arrow of this.arrowBlock) {
                arrow[1].active = false;
                // arrow[1].parent.parent.off(Button.EventType.CLICK);
            }
            this.arrowBlock.clear();
            this.SetBlockInfo(BlockType.arrow, GM.player.fogMazeSystem.fogMazeInfo.selectedPosition);
        }

    }
    CanChoseBlock(blockId: number): boolean {
        let blockLevel: number = Math.round(blockId / 100);
        let curLevel: number = Math.round(GM.player.fogMazeSystem.fogMazeInfo.currentPosition / 100);
        let blockRow = excel.FogMaze_Grid[GM.player.fogMazeSystem.fogMazeInfo.currentPosition];
        if (curLevel - blockLevel > 1) {
            //不在前一格
            return true;
        }
        if (GM.player.fogMazeSystem.fogMazeInfo.selectedPosition == 0) {
            //可选择的
            let flag = true;
            for (let i = 0; i < blockRow.NextGrid.length; ++i) {
                if (blockRow.NextGrid[i] == blockId) {
                    flag = false;
                    break;
                }
            }
            if (flag) {
                //处于不可选择格子
                return true;
            }
        } else {
            if (blockId != GM.player.fogMazeSystem.fogMazeInfo.selectedPosition) {
                return true;
            }
        }
        return false;
    }
    //设置格子状态
    SetBlockInfo(infoId: number, blockId: number) {
        switch (infoId) {
            case 0:
                //展示的格子
                let checkblock: Node = this._blockList.get(blockId).getChildByPath("block/check_block");
                if (!checkblock.active) {
                    checkblock.active = true
                    this.checkBlock.set(blockId, checkblock);
                }
                break;
            case 1:
                //怪物
                let monster: Node = this._blockList.get(blockId).getChildByPath("block/enemy");
                if (!monster.active) {
                    monster.active = true
                    this.monsterBlock.set(blockId, monster);
                    let eliteMonsterArr: number[] = [];
                    let MonsterArr: number[] = [];
                    Object.values(GM.player.fogMazeSystem.nextPositions[blockId].encounterContent as { [k: number]: number }).forEach(item => {
                        let monsterId: number = Number(item);
                        let type = excel.Monster_Monster[monsterId].MonsterType;
                        if (type == 2 || type == 3) {
                            eliteMonsterArr.push(monsterId);
                        } else {
                            MonsterArr.push(monsterId);
                        }
                    });

                    let monsterRow: excel.IMonster_MonsterRow = excel.Monster_Monster[eliteMonsterArr[0]];
                    GM.ResMgr.Res.load("Monster/" + monsterRow.Model, Prefab, (err: Error, prefab) => {
                        let curMonster = instantiate(prefab);
                        curMonster.setScale(monsterRow.illustratedScale / 100, monsterRow.illustratedScale / 100, monster.scale.z)
                        monster.removeAllChildren();
                        monster.addChild(curMonster);
                        curMonster.setPosition(0, -600, 0);
                    })
                    let blockNode = monster.parent.parent;
                    blockNode.off(Button.EventType.CLICK);
                    let blockRow = excel.FogMaze_Grid[blockId];
                    blockNode.on(Button.EventType.CLICK, () => {
                        if (this.CanChoseBlock(blockId)) {
                            return;
                        }
                        GM.UIMgr.Open(UIEnum.UIFogMazeMonster, { blockId: blockId } as UIFogMazeMonsterUIArg);
                    })
                }
                break
            case 2:
                //事件
                let event: Node = this._blockList.get(blockId).getChildByPath("block/event");
                if (!event.active) {
                    event.active = true
                    this.eventBlock.set(blockId, event);
                    let blockNode = event.parent.parent;
                    blockNode.off(Button.EventType.CLICK);
                    let blockRow = excel.FogMaze_Grid[blockId];

                    blockNode.on(Button.EventType.CLICK, () => {
                        if (this.CanChoseBlock(blockId)) {
                            return;
                        }
                        GM.UIMgr.Open(UIEnum.UIFogMazeConfirmPop, { blockId: blockId, type: infoId } as fogChoseRandomArg);

                    })
                }
                break
            case 3:
                //商店
                let shop: Node = this._blockList.get(blockId).getChildByPath("block/shop");
                if (!shop.active) {
                    shop.active = true
                    this.shopBlock.set(blockId, shop);
                    let blockNode = shop.parent.parent;
                    blockNode.off(Button.EventType.CLICK);
                    let blockRow = excel.FogMaze_Grid[blockId];
                    blockNode.on(Button.EventType.CLICK, () => {
                        if (this.CanChoseBlock(blockId)) {
                            return;
                        }
                        GM.UIMgr.Open(UIEnum.UIFogMazeConfirmPop, { blockId: blockId, type: infoId } as fogChoseRandomArg);

                    })
                }
                break
            case 4:
                //安全区
                let safe: Node = this._blockList.get(blockId).getChildByPath("block/add");
                if (!safe.active) {
                    safe.active = true
                    this.safeBlock.set(blockId, safe);
                    let blockNode = safe.parent.parent;
                    blockNode.off(Button.EventType.CLICK);
                    let blockRow = excel.FogMaze_Grid[blockId];
                    blockNode.on(Button.EventType.CLICK, () => {
                        if (this.CanChoseBlock(blockId)) {
                            return;
                        }
                        GM.UIMgr.Open(UIEnum.UIFogMazeConfirmPop, { blockId: blockId, type: infoId } as fogChoseRandomArg);

                    })
                }
                break
                break
            case 5:
                //箭头
                let arrow1: Node = this._blockList.get(blockId).getChildByPath("block/arrow");
                if (!arrow1.active) {
                    arrow1.active = true
                    this.arrowBlock.set(blockId, arrow1);
                }
                break
            case 6:
                //人物
                let player: Node = this._blockList.get(blockId).getChildByPath("block/player");
                if (!player.active) {
                    player.active = true
                    this.playerBlock.set(blockId, player);
                }
                break
        }

    }
    //设置安全区
    SetSafeBlock() {
        this._blockList.forEach((v, k) => {
            let curFloorInfo: number[][] = this.GetFloorInfo(k);
            if (curFloorInfo.length && curFloorInfo[0][0] == 4) {
                //安全区
                this.SetBlockInfo(BlockType.safe, k);
            }
        })
    }
    //到自己层数的全亮
    SetPassBlock() {
        let curPos: number = GM.player.fogMazeSystem.fogMazeInfo.currentPosition;
        let curLevel: number = Math.round(curPos / 100);
        //将通过的层数全部亮，最少是1层
        for (let i = 1; i <= curLevel; ++i) {
            let pos: number = i * 100;
            let addPos: number = 1;
            let block: Node = this._blockList.get(pos + addPos);
            while (block != null) {
                this.SetBlockInfo(BlockType.bright, pos + addPos);
                this.HidePassBlock(pos + addPos);
                ++addPos;
                block = this._blockList.get(pos + addPos);
            }
        }
    }
    //隐藏特定格子
    HidePassBlock(block: number) {
        let blockNode: Node = this.monsterBlock.get(block);
        if (blockNode) {
            this.monsterBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null
        }
        blockNode = this.eventBlock.get(block);
        if (blockNode) {
            this.eventBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null

        }
        blockNode = this.shopBlock.get(block);
        if (blockNode) {
            this.shopBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null

        }
        blockNode = this.arrowBlock.get(block);
        if (blockNode) {
            this.arrowBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null

        }
        blockNode = this.playerBlock.get(block);
        if (blockNode) {
            this.playerBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null

        }
        blockNode = this.safeBlock.get(block)
        if (blockNode) {
            this.safeBlock.delete(block);
            blockNode.active = false;
            blockNode.parent.parent.off(Button.EventType.CLICK);
            blockNode = null;
        }
    }
    //隐藏全部格子
    HideAllBlock() {
        for (let monster of this.monsterBlock) {
            monster[1].active = false;
            monster[1].parent.parent.off(Button.EventType.CLICK);
        }
        this.monsterBlock.clear();
        for (let event of this.eventBlock) {
            event[1].active = false;
            event[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.eventBlock.clear();
        for (let shop of this.shopBlock) {
            shop[1].active = false;
            shop[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.shopBlock.clear();
        for (let arrow of this.arrowBlock) {
            arrow[1].active = false;
            arrow[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.arrowBlock.clear();
        for (let player of this.playerBlock) {
            player[1].active = false;
            player[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.playerBlock.clear();
        for (let safe of this.safeBlock) {
            safe[1].active = false;
            safe[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.safeBlock.clear();
        for (let bright of this.checkBlock) {
            bright[1].active = false;
            bright[1].parent.parent.off(Button.EventType.CLICK);

        }
        this.checkBlock.clear();

    }
    //下一层
    SetNextFloor() {
        let curPos: number = GM.player.fogMazeSystem.fogMazeInfo.currentPosition;
        if (curPos == 1101 && this.curContent == 1) {
            //第一层
            this.second.active = true;
        }
        if (curPos == 1101 && this.curContent == 2) {
            //第一层
            this.third1.active = true;
            this.third2.active = true;
        }
    }
    //走一步
    RefreshAllBlock() {
        this.SetPassBlock();
        this.SetBlock();
        this.SetNextFloor();
    }
    SetReward() {
        let rewardContent: Node = this.node.getChildByPath("bg/Reward");
        let maxPoint: number = 0;
        Object.values(excel.FogMaze_FogMazeReward).forEach((item, index) => {
            let rewardNode: Node = rewardContent.children[index];
            let unlock: boolean = GM.player.fogMazeSystem.fogMazeInfo.maxPoints > item.Point;
            let get: boolean = GM.player.fogMazeSystem.fogMazeInfo.claimed >= index + 1;
            let rewardBtn: Node = rewardNode.getChildByPath("box");
            rewardBtn.off(Button.EventType.CLICK);
            rewardBtn.on(Button.EventType.CLICK, () => {
                if (unlock && !get) {
                    GM.Network.SendMsg(13907, { uid: 0 }, (proto, data: any) => {
                        if (data.code == 0) {
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            this.SetReward();
                        }
                    }, this)
                } else {
                    GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: item.Reward, pos: rewardNode.worldPosition } as any);
                }
            })
            rewardNode.getChildByName("rd_num").getComponent(Label).string = item.Point.toString();
            maxPoint = item.Point;
        })
        let progress = GM.player.fogMazeSystem.fogMazeInfo.maxPoints / maxPoint;
        this.node.getChildByPath("bg/ProgressBar").getComponent(ProgressBar).progress = progress > 1 ? 1 : progress;
    }

    update(deltaTime: number) {

    }
}


