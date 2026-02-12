import { _decorator, Button, Component, instantiate, Label, Node, Prefab, ProgressBar, Skeleton, sp, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { EventList } from '../../../GM/EventMgr/EventList';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UICorePeopleLevelUpUIArg } from './UICorePeopleLevelUp';
import { coreRed } from './coreRed';
import { UICore } from './UICore';
import { GuideNode } from '../Guide/GuideNode';
const { ccclass, property } = _decorator;

@ccclass('PeopleIntoBattle')
export class PeopleIntoBattle extends Component {
    private isInit: boolean = false;
    private isIntoBattle: boolean = false;
    private battleID: { [id: number]: Node } = {};
    private PeoplecoreID: { [id: number]: Node } = {};
    private maskPeople: { [id: number]: Node } = {};
    private posType: { [id: number]: number } = {};
    private corePeopleUnlockSet: Node;
    private corePeoplelockSet: Node;
    private originalPeople: Node;
    private blastInjuryNode: Label;
    private maskString: string;
    private curPeople: number;
    private curNode: Node;
    private battleSet: Node;
    public static blastInjury: number = 0;
    private soldierId: { [coreId: number]: number } = {};
    @property(Node)
    private bgMaskNode: Node;
    @property(Node)
    private gotoBattleView: Node;
    @property(Node)
    private gotoBattleContent: Node;
    @property(Node)
    private quitBattleBtn: Node;


    onEnable() {
        if (!this.isInit) {
            this.corePeopleUnlockSet = this.node.getChildByPath('ScrollView/view/Layout/content');
            this.corePeoplelockSet = this.node.getChildByPath('ScrollView/view/Layout/content2');
            this.originalPeople = instantiate(this.corePeopleUnlockSet.children[0]);
            this.corePeopleUnlockSet.removeAllChildren();
            this.corePeoplelockSet.removeAllChildren();
            this.blastInjuryNode = this.node.getChildByPath('tipsGroup/time1').getComponent(Label);
            this.maskString = this.originalPeople.getChildByPath('limit/text').getComponent(Label).string;
            this.InitCore();
            this.InitBattleUnlock();
            this.SetIntoBattleButton();
            for (let i = 0; i < this.battleSet.children.length; i++) {
                let curNode: Node = this.battleSet.children[i];
                let lockNode: Node = curNode.getChildByName("lock");
                let grow: Node = curNode.getChildByName("grow");
                curNode.on(Button.EventType.CLICK, () => {
                    if (this.isIntoBattle && this.curPeople) {
                        if (lockNode.active) {
                            Utils.ShowTip("槽位未解锁");
                            return;
                        }
                        if (!grow.active && !this.curNode.getChildByName("gou").active) {
                            Utils.ShowTip("同类型豆兵只能上阵一种");
                            return;
                        }

                        //处于上阵状态
                        GM.Network.SendMsg(13400, { pos: i + 1, soldierId: this.curPeople }, (proto: number, data: any) => {
                            Utils.ShowTip("上阵成功");
                            this.Reset();
                            // this.SetCorePeople(Number(data.old), false);
                            // this.SetCorePeople(Number(data.new), true);
                        }, this)
                    }
                })
            }
            this.isInit = true;
        }
        this.isIntoBattle = false;
        this.gotoBattleView.active = false;
        this.bgMaskNode.active = false;
        if (!this.isIntoBattle) {
            //取消上阵
            this.Reset();
        }
    }
    Reset() {
        for (let i = 0; i < 4; ++i) {
            //4个槽位

            let soltNode: Node = this.battleSet.children[i];
            soltNode.getChildByName("grow").active = false;

        }
        if (this.curNode) {
            this.curNode.getChildByName("select").active = false;
        }
        this.curNode = null;
        this.curPeople = 0;
    }
    //设置上阵按钮
    SetIntoBattleButton(): void {
        let spriteBtn: Sprite = this.node.getChildByName('btn_up').getComponent(Sprite);
        spriteBtn.node.on(Button.EventType.CLICK, () => {
            this.isIntoBattle = !this.isIntoBattle;
            //  spriteBtn.grayscale = !spriteBtn.grayscale;
            this.gotoBattleView.active = !this.gotoBattleView.active;
            this.bgMaskNode.active = !this.bgMaskNode.active;
            if (!this.isIntoBattle) {
                //取消上阵
                this.Reset();
            }
        })
        this.quitBattleBtn.on(Button.EventType.CLICK, () => {
            this.isIntoBattle = false;
            this.gotoBattleView.active = false;
            this.bgMaskNode.active = false;
            if (!this.isIntoBattle) {
                //取消上阵
                this.Reset();
            }
        }, this)
    }
    //上阵解锁
    InitBattleUnlock(): void {
        let levelUnlock: number[][] = excel.Constant_constant[65].Value3;
        let posName: string[] = excel.Constant_constant[65].Value6;
        this.battleSet = this.node.getChildByPath('skill/Layout');
        let battle: Node = instantiate(this.battleSet.children[0]);
        for (let i = 0; i < levelUnlock.length; i++) {
            let curBattle: Node = this.battleSet.children[i];
            if (!curBattle) {
                curBattle = instantiate(battle);
                curBattle.setParent(this.battleSet);
            }
            this.InitBattle(i + 1, levelUnlock[i][1], posName[i], curBattle);
        }
    }
    //上阵信息初始化
    InitBattle(pos: number, level: number, posName: string, curBattle: Node): void {
        // curBattle.getChildByName("Label").getComponent(Label).string = posName;
        if (level > GM.player.playerInfo.level) {
            //等级不够
            let lock: Node = curBattle.getChildByName("lock");
            let name: Node = curBattle.getChildByName("name");
            name.active = false;
            lock.active = true;
            let lockLabel: Label = lock.getChildByName('level').getComponent(Label);
            lockLabel.string = lockLabel.string.replace("%d", level.toString());
            GM.EventMgr.Listen(["player.playerInfo.level"], () => {
                if (lock.active) {
                    //还没上阵
                    //该兵种可上阵
                    this.posType[excel.Constant_constant[65].Value3[pos - 1][0]] = 1;
                    let peopleId: number = GM.player.coreInfo.soldiers[pos];
                    this.InitBattleInfo(peopleId, pos, curBattle);
                }
            }, this)
            return;
        }
        let peopleId: number = GM.player.coreInfo.soldiers[pos];
        //该兵种可上阵
        this.posType[excel.Constant_constant[65].Value3[pos - 1][0]] = 1;
        this.InitBattleInfo(peopleId, pos, curBattle);
    }
    //初始化上阵的信息
    InitBattleInfo(peopleId: number, pos: number, curBattle: Node): void {
        curBattle.getChildByName("lock").active = false;
        let name: Node = curBattle.getChildByName("name");
        let level: Node = name.getChildByName("level");
        let icon: Node = curBattle.getChildByName("minionicon");
        let siteOpen: Node = curBattle.getChildByName("siteopen");
        let siteclose: Node = curBattle.getChildByName("siteclose");
        if (peopleId) {
            this.SetCorePeople(curBattle, peopleId, true);
            name.active = true;
            level.active = true;
            icon.active = true;
            let coreRow: excel.ICore_CoreRow = excel.Core_Core[peopleId];
            this.SetSkeleton(icon, coreRow.Model)
            // Utils.setSpriteFrame(icon.getComponent(Sprite), coreRow.Res, SpriteType.coreIcon);
            Utils.setSpriteFrame(curBattle.getChildByPath('name/typebg/icon').getComponent(Sprite), 't1' + coreRow.MinionType, SpriteType.douBingType);
            siteOpen.active = true;
            siteclose.active = false;
            // name.getComponent(Label).string = excel.Core_Core[peopleId].Name;
            level.getComponent(Label).string = `Lv.${GM.player.coreInfo.coreAttr[peopleId]}`;
        } else {
            name.active = false;
            level.active = false;
            icon.active = false;
            siteOpen.active = false;
            siteclose.active = true;
        }
        GM.EventMgr.Listen(["player.coreInfo.soldiers.*"], (protoId: number, data: any) => {
            if (Number(data.key) == pos) {
                let curPeopleId: number = GM.player.coreInfo.soldiers[pos];
                if (data.old) {
                    let replace: boolean = true;
                    Object.values(GM.player.coreInfo.soldiers).forEach((item: number) => {
                        if (item == data.old) {
                            //该兵种已上阵
                            replace = false;
                        }
                    })
                    if (replace) {
                        this.SetCorePeople(curBattle, data.old, false);
                    }
                }
                if (curPeopleId) {
                    this.SetCorePeople(curBattle, curPeopleId, true);
                    name.active = true;
                    level.active = true;
                    let coreRow: excel.ICore_CoreRow = excel.Core_Core[curPeopleId];
                    icon.removeAllChildren();
                    this.SetSkeleton(icon, coreRow.Model)
                    Utils.setSpriteFrame(curBattle.getChildByPath('name/typebg/icon').getComponent(Sprite), 't1' + coreRow.MinionType, SpriteType.douBingType);
                    // Utils.setSpriteFrame(icon.getComponent(Sprite), coreRow.Res, SpriteType.coreIcon);
                    icon.active = true;
                    siteOpen.active = true;
                    siteclose.active = false;
                    // name.getComponent(Label).string = excel.Core_Core[curPeopleId].Name;
                    level.getComponent(Label).string = `Lv.${GM.player.coreInfo.coreAttr[curPeopleId]}`;
                }
                // for (let i = 1; i <= 4; ++i) {
                //     //4个槽位
                //     let selectRow = excel.Core_Core[this.curPeople];
                //     let soltNode: Node = this.battleSet.children[i - 1];
                //     let coreId: number = GM.player.coreInfo.soldiers[i];

                //     if (coreId) {
                //         let tempRow = excel.Core_Core[GM.player.coreInfo.soldiers[i]];
                //         if (selectRow.MinionType == tempRow.MinionType) {
                //             //不显示光
                //             for (let j = 0; j < 4; ++j) {
                //                 let tmpsoltNode: Node = this.battleSet.children[j];
                //                 tmpsoltNode.getChildByName("grow").active = false;
                //             }
                //             //只显示同类型的一个
                //             soltNode.getChildByName("grow").active = true;
                //             break;
                //         }
                //     }
                //     if (!soltNode.getChildByName("lock").active) {
                //         soltNode.getChildByName("grow").active = true;
                //     }

                // }
            }
        }, this)
    }
    //人物是否上阵
    SetCorePeople(curBattle: Node, coreId: number, into: boolean): void {
        if (into) {
            //核心升级时改变数字
            this.battleID[coreId] = curBattle;
        } else {
            this.battleID[coreId] = null;
        }
        this.PeoplecoreID[coreId].getChildByName("gou").active = into;
        this.maskPeople[coreId].getChildByName("gou").active = into;
    }
    InitCore(): void {
        let unlockPos = 0;
        let lockPos = 0;
        let corePeopleArr: excel.ICore_CoreRow[] = [];
        Object.values(excel.Core_Core).forEach(item => {
            if (item.IsCore == 2) {
                corePeopleArr.push(item);
            }
        })
        corePeopleArr.sort(function (a, b) {
            return a.NeedLevel - b.NeedLevel;
        })
        Object.values(corePeopleArr).forEach(item => {

            if ((!GM.player.coreInfo) || (!GM.player.coreInfo.coreAttr[item.ID])) {
                //未解锁
                let tempNode: Node = this.corePeoplelockSet.children[lockPos++];
                if (!tempNode) {
                    tempNode = instantiate(this.originalPeople);
                    this.corePeoplelockSet.addChild(tempNode);
                }
                this.UnlockCore(tempNode, item.NeedLevel, item);
                return;
            }
            let tempNode: Node = this.corePeopleUnlockSet.children[unlockPos++];
            if (!tempNode) {
                tempNode = instantiate(this.originalPeople);
                this.corePeopleUnlockSet.addChild(tempNode);
                let gotoBattleNode: Node = instantiate(this.originalPeople);
                this.gotoBattleContent.addChild(gotoBattleNode);
                gotoBattleNode.getChildByName("red").getComponent(Sprite).enabled = false;
                this.InitCoreData(gotoBattleNode, item, true);
                this.maskPeople[item.ID] = gotoBattleNode;
            }
            this.InitCoreData(tempNode, item);
            this.PeoplecoreID[item.ID] = tempNode;
        })
        this.SetBlastInjuryLabel();
    }
    //初始化已解锁核心节点
    InitCoreData(tempNode: Node, coreRow: excel.ICore_CoreRow, tmpNode: boolean = false): void {
        let coreId: number = coreRow.ID;
        let icon = tempNode.getChildByPath('Minionicon')
        if (!tmpNode && coreRow.ID == 22001) {
            //追风剑士触发引导
            tempNode.addComponent(GuideNode);
            tempNode.getComponent(GuideNode).guideIds = [10202];
        }
        icon.getComponent(Sprite).spriteFrame = null
        tempNode.getChildByPath('Icon').getComponent(Sprite).spriteFrame = null
        this.SetSkeleton(icon, coreRow.Model)
        this.SetProgress(coreId, tempNode);
        this.SetLevel(tempNode, coreId);
        this.SetCoreButton(tempNode, coreId);
        this.StoreBlastInjury(coreId)
        this.ListenCoreItemLevel(coreId, tempNode, tmpNode)
        this.setTypeOrBg(tempNode, coreRow)
    }
    //等级不够，无法解锁
    UnlockCore(tempNode: Node, needLevel: number, coreRow: excel.ICore_CoreRow): void {
        //隐藏对应节点
        let maskNode: Node = tempNode.getChildByName("limit");
        let levelNode: Node = tempNode.getChildByName("level");
        maskNode.active = true;
        levelNode.active = false;
        // let redNode: Node = tempNode.getChildByName("red");
        // redNode.getComponent(coreRed).Init(coreRow.ID);
        //设置遮罩字符
        let typeIcon = tempNode.getChildByName("type");
        let icon = tempNode.getChildByPath('Icon')
        tempNode.getChildByPath('Minionicon').getComponent(Sprite).spriteFrame = null
        icon.setScale(0.4, 0.4, 0.4)
        Utils.setSpriteFrame(icon, coreRow.model2, SpriteType.skill)
        // this.SetSkeleton(icon, coreRow.model2)
        Utils.setSpriteFrame(typeIcon, 't' + coreRow.MinionType.toString(), SpriteType.douBingType)
        let maskLabel: Label = maskNode.getChildByName("text").getComponent(Label);
        maskLabel.string = this.maskString.replace("%d", needLevel.toString());
        this.SetUnlockCoreButton(tempNode, coreRow.ID);
        GM.EventMgr.Listen(["player.playerInfo.level"], () => {
            if (GM.player.playerInfo.level < needLevel) {
                return;
            }
            if (tempNode.parent.uuid == this.corePeopleUnlockSet.uuid) {
                //已经解锁了
                return;
            }
            maskNode.active = false;
            levelNode.active = true;
            tempNode.off(Button.EventType.CLICK)
            this.corePeopleUnlockSet.addChild(tempNode);
            this.InitCoreData(tempNode, coreRow);
            this.PeoplecoreID[coreRow.ID] = tempNode;
            let gotoBattleNode: Node = instantiate(tempNode);
            this.gotoBattleContent.addChild(gotoBattleNode);
            this.InitCoreData(gotoBattleNode, coreRow);
            this.maskPeople[coreRow.ID] = gotoBattleNode;
        }, this)

    }
    //设置未解锁核心按钮事件
    SetUnlockCoreButton(tempNode: Node, coreId: number): void {
        tempNode.off(Button.EventType.CLICK)
        tempNode.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UICorePeopleLevelUp, { coreId: coreId } as UICorePeopleLevelUpUIArg);
        })
    }
    //设置核心按钮
    SetCoreButton(tempNode: Node, curCoreId: number): void {
        let redNode: Node = tempNode.getChildByName("red");
        //   redNode.getComponent(coreRed).Init(curCoreId);
        tempNode.off(Button.EventType.CLICK)
        tempNode.on(Button.EventType.CLICK, () => {
            if (this.isIntoBattle) {
                //上阵
                // if (tempNode.getChildByName("gou").active) {
                //     //已经上阵了
                //     return;
                // }
                // GM.Network.SendMsg(13400, { soldierId: curCoreId }, (proto: number, data: any) => {
                //     // this.SetCorePeople(Number(data.old), false);
                //     // this.SetCorePeople(Number(data.new), true);
                // }, this)
                if (this.curNode == tempNode) {
                    //之前存在
                    this.Reset();
                    return;
                } else if (this.curNode) {
                    this.curNode.getChildByName("select").active = false;
                }
                this.curPeople = curCoreId;
                this.curNode = tempNode;
                this.curNode.getChildByName("select").active = true;
                for (let i = 1; i <= 4; ++i) {
                    //4个槽位
                    let selectRow = excel.Core_Core[this.curPeople];
                    let soltNode: Node = this.battleSet.children[i - 1];
                    let coreId: number = GM.player.coreInfo.soldiers[i];

                    if (coreId) {
                        let tempRow = excel.Core_Core[GM.player.coreInfo.soldiers[i]];
                        if (selectRow.MinionType == tempRow.MinionType && selectRow.ID != tempRow.ID) {
                            //不显示光
                            for (let j = 0; j < 4; ++j) {
                                let tmpSoltNode: Node = this.battleSet.children[j];
                                tmpSoltNode.getChildByName("grow").active = false;
                            }
                            //只显示同类型的一个
                            soltNode.getChildByName("grow").active = true;
                            break;
                        }
                    }
                    if (!soltNode.getChildByName("lock").active) {
                        soltNode.getChildByName("grow").active = true;
                    }

                }

                return;
            }
            if (redNode.active == true) {
                // GM.EventMgr.Emit(EventList.REDPOINT_LOGINKEY, {
                //     id: curCoreId,
                //     redName: "coreRed"
                // })
                UICore.coreRed.set(curCoreId, false);
                GM.EventMgr.Emit('coreRedRefresh');
            }
            GM.UIMgr.Open(UIEnum.UICorePeopleLevelUp, { coreId: curCoreId } as UICorePeopleLevelUpUIArg);
        })
    }
    //设置核心升级进度条
    SetProgress(coreId: number, tempNode: Node): void {

        let levelArray: number[][] = excel.Core_CoreLevel[coreId + GM.player.coreInfo.coreAttr[coreId] - 1].LevelCost;
        let progressNode: ProgressBar = tempNode.getChildByName("ProgressBar").getComponent(ProgressBar);
        progressNode.node.active = true;
        let numLabel: Label = progressNode.node.getChildByPath("num").getComponent(Label);
        if (!levelArray.length) {
            //等级已满
            progressNode.progress = 1;
            progressNode.node.active = false;
            //numLabel.string = `${fragment}`
            return;
        }
        //当前核心升级材料id
        let materiId: number = excel.Core_CoreLevel[coreId].LevelCost[1][0];
        //let currencyId: number = excel.Core_CoreLevel[coreId].LevelCost[0][0];
        //碎片数量
        let fragment: number = GM.player.bagMap[materiId] ? GM.player.bagMap[materiId].itemNum : 0;
        //需要的碎片数
        let needFragment: number = levelArray[1][1];
        let plan: number = fragment / needFragment;
        progressNode.progress = plan <= 1 ? plan : 1;
        if (needFragment) {
            numLabel.string = `${fragment} / ${needFragment}`
        } else {
            numLabel.string = `${fragment}`
        }
        //设置红点以及监听
        let warnNode: Node = tempNode.getChildByName("red");
        warnNode.active = true;
        warnNode.getComponent(coreRed).Init(coreId);
        GM.EventMgr.Listen(["player.bagMap." + materiId.toString() + ".itemNum"], () => {
            let levelArray: number[][] = excel.Core_CoreLevel[coreId + GM.player.coreInfo.coreAttr[coreId] - 1].LevelCost;
            if (!levelArray.length) {
                //已经满级
                progressNode.progress = 1;
                progressNode.node.active = false;
                return;
            }
            let curFragment: number = GM.player.bagMap[materiId] ? GM.player.bagMap[materiId].itemNum : 0;
            let needFragment: number = levelArray[1][1];
            let plan: number = curFragment / needFragment;
            progressNode.progress = plan <= 1 ? plan : 1;
            if (needFragment) {
                numLabel.string = `${curFragment} / ${needFragment}`
            } else {
                numLabel.string = `${curFragment}`
            }

        }, this)

    }
    //设置等级
    SetLevel(tempNode: Node, coreId: number): void {
        //增加的等级
        let addLevel: number = GM.player.coreInfo.coreAttr[coreId];
        let levelLabel: Label = tempNode.getChildByName("level").getComponent(Label);
        levelLabel.string = `Lv.${addLevel}`;
    }
    //设置图片
    SetIcon(): void {

    }
    //保存爆伤
    StoreBlastInjury(coreId: number): void {
        //核心当前等级的表
        let level = GM.player.coreInfo.coreAttr[coreId]
        let coreLevelRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + level - 1];
        if (coreLevelRow.CriticalDamage[0]) {
            PeopleIntoBattle.blastInjury += coreLevelRow.CriticalDamage[0].length > 1 ? coreLevelRow.CriticalDamage[0][1] : 0;
        }
    }
    //设置总爆伤
    SetBlastInjuryLabel(): void {
        if (PeopleIntoBattle.blastInjury == 0) {
            //爆伤为0没有小数
            this.blastInjuryNode.string = "0%";
            return;
        }

        this.blastInjuryNode.string = (PeopleIntoBattle.blastInjury / 100).toFixed(1) + '%';
    }

    setTypeOrBg(node: Node, cfg: excel.ICore_CoreRow) {
        let bgIcon = node.getChildByName("quality");
        let typeIcon = node.getChildByName("type");
        Utils.setSpriteFrame(bgIcon, 'dbquality' + cfg.quality.toString(), SpriteType.douBingBg)
        Utils.setSpriteFrame(typeIcon, 't1' + cfg.MinionType.toString(), SpriteType.douBingType)
    }

    //节点等级监听
    ListenCoreItemLevel(coreId: number, tempNode: Node, tmpNode): void {
        GM.EventMgr.Listen(["player.coreInfo.coreAttr." + coreId.toString()], () => {
            //等级变化
            let addLevel: number = GM.player.coreInfo.coreAttr[coreId];
            if (!tmpNode) {
                // let coreLevelRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + addLevel];
                let curBlastInjury: number = excel.Core_CoreLevel[coreId + addLevel - 1].CriticalDamage[0] ? excel.Core_CoreLevel[coreId + addLevel - 1].CriticalDamage[0][1] : 0
                //上一个等级的row
                //let lastBlastInjury: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + addLevel - 1];
                let lastBlastInjury: number = 0
                if (excel.Core_CoreLevel[coreId + addLevel - 1 - 1]) {
                    lastBlastInjury = excel.Core_CoreLevel[coreId + addLevel - 1 - 1].CriticalDamage[0] ? excel.Core_CoreLevel[coreId + addLevel - 1 - 1].CriticalDamage[0][1] : 0;
                }
                PeopleIntoBattle.blastInjury += curBlastInjury - lastBlastInjury;
                this.SetBlastInjuryLabel();
            }
            //设置等级
            let levelLabel: Label = tempNode.getChildByName("level").getComponent(Label);
            levelLabel.string = `Lv.${addLevel}`;
            let battleNode: Node = this.battleID[coreId];
            if (battleNode) {
                //该核心已经上阵
                battleNode.getChildByPath('name/level').getComponent(Label).string = `Lv.${addLevel}`;
            }
        }, this)
    }

    SetSkeleton(icon: Node, path: string, show: boolean = true) {
        if (!icon && icon.children.length > 0) return;
        GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(2, 2, 2)
            // monster.getChildByPath('SoldierHpBar').active = false
            // let spine = monster.getChildByPath('Skin').getComponent(sp.Skeleton)
            // spine.animation = "idle";
            // spine.animation = "Idle";
            monster.setPosition(0, -100, 0);
            monster.parent = icon
        }
        )
    }

}
