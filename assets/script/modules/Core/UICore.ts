import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, Sprite } from 'cc';

import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import Utils from '../../../GM/Utils/Utils';
import { GeInfo } from '../../../plugin/FightUtils';
import { GEffectLib } from '../../../plugin/GAS/GASGen/GEffectLib';
import { coreRed } from './coreRed';
const { ccclass, property } = _decorator;
interface UICoreLevelUpUIArg extends UIArg {
    coreId: number//核心id
}
@ccclass('UICore')
export class UICore extends Component {
    public static blastInjury: number = 0;
    private maskString: string;//遮罩字符
    private coreSkill: number[][] = [];
    public static coreRed: Map<number, boolean> = new Map();
    //节点
    private coreSet: Node;
    private originalCore: Node;//原始节点
    private blastInjuryNode: Label;
    start() {
        this.InitCore();
        this.SetTipButton();
        this.SetCoreSkinButton();
        this.SetCorePeopleButton();
    }

    protected onLoad(): void {
        this.coreSet = this.node.getChildByPath("bg/ScrollView/view/content");
        this.originalCore = instantiate(this.coreSet.children[0]);
        this.blastInjuryNode = this.node.getChildByPath("bg/tipsGroup/time1").getComponent(Label);
    }
    //设置提示按钮
    SetTipButton(): void {
        let tipButton: Node = this.node.getChildByPath("bg/tipsGroup/time1/btn_tips");
        let tipNode: Node = tipButton.getChildByName("tips");
        let shade: Node = tipButton.getChildByName("shade");
        tipButton.on(Button.EventType.CLICK, () => {
            tipNode.active = true;
            shade.active = true;
        })
        shade.on(Button.EventType.CLICK, () => {
            tipNode.active = false;
            shade.active = false;
        })
    }
    //设置幻形界面按钮
    SetCoreSkinButton(): void {
        let coreSkinBtn: Node = this.node.getChildByPath("bg/btn_skin");
        coreSkinBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UICoreCoreSkin)
        })
    }
    //设置切换核心按钮
    SetCorePeopleButton(): void {
        let buttonCheck: Node[] = [];
        let viewNode: Node[] = [];
        let coreBtn: Node = this.node.getChildByPath("changePage/core");
        buttonCheck.push(coreBtn.getChildByName("check"));
        let corePeopleBtn: Node = this.node.getChildByPath("changePage/people");
        buttonCheck.push(corePeopleBtn.getChildByName("check"));
        let wallBtn: Node = this.node.getChildByPath("changePage/wall");
        buttonCheck.push(wallBtn.getChildByName("check"));
        viewNode.push(this.node.getChildByPath('bg'));
        viewNode.push(this.node.getChildByPath('Minion'));
        viewNode.push(this.node.getChildByPath('UIWall'));
        GM.EventMgr.Listen(["CoreChangePage"], (proto, data: any) => {
            if (data && data.Index != null) {
                let index = Number(data.Index)
                for (let i = 0; i < buttonCheck.length; ++i) {
                    if (i == index) {
                        buttonCheck[i].active = true;
                        viewNode[i].active = true;
                    } else {
                        buttonCheck[i].active = false;
                        viewNode[i].active = false;
                    }
                }
            }
        }, this)
        coreBtn.on(Button.EventType.CLICK, () => {
            for (let i = 0; i < buttonCheck.length; ++i) {
                if (i == 0) {
                    buttonCheck[i].active = true;
                    viewNode[i].active = true;
                } else {
                    buttonCheck[i].active = false;
                    viewNode[i].active = false;
                }
            }
        })
        corePeopleBtn.on(Button.EventType.CLICK, () => {
            for (let i = 0; i < buttonCheck.length; ++i) {
                if (i == 1) {
                    buttonCheck[i].active = true;
                    viewNode[i].active = true;
                } else {
                    buttonCheck[i].active = false;
                    viewNode[i].active = false;
                }
            }
        })
        if (GM.player.playerInfo.level < 30) {
            wallBtn.on(Button.EventType.CLICK, () => {
                Utils.ShowTip("30级开启")
            })
            GM.EventMgr.Listen(["player.playerInfo.level"], () => {
                if (GM.player.playerInfo.level >= 30) {
                    wallBtn.off(Button.EventType.CLICK);
                    wallBtn.on(Button.EventType.CLICK, () => {
                        for (let i = 0; i < buttonCheck.length; ++i) {
                            if (i == 2) {
                                buttonCheck[i].active = true;
                                viewNode[i].active = true;
                            } else {
                                buttonCheck[i].active = false;
                                viewNode[i].active = false;
                            }
                        }
                    })
                }
            }, this)
        } else {
            wallBtn.on(Button.EventType.CLICK, () => {
                for (let i = 0; i < buttonCheck.length; ++i) {
                    if (i == 2) {
                        buttonCheck[i].active = true;
                        viewNode[i].active = true;
                    } else {
                        buttonCheck[i].active = false;
                        viewNode[i].active = false;
                    }
                }
            })
        }

    }
    InitCore(): void {
        let pos = 0;
        Object.values(excel.Core_Core).forEach(item => {
            if (item.IsCore == 1) {
                let tempNode: Node = this.coreSet.children[pos];
                if (!tempNode) {
                    tempNode = instantiate(this.originalCore);
                    this.coreSet.addChild(tempNode);
                }
                this.SetIcon(tempNode, item);
                if ((!GM.player.coreInfo) || (!GM.player.coreInfo.coreAttr[item.ID])) {
                    //未解锁
                    this.UnlockCore(tempNode, item.NeedLevel, item);
                    ++pos;
                    return;
                }
                this.InitCoreData(tempNode, item);
                ++pos;
            }
        })
        this.SetBlastInjuryLabel();
    }
    //设置图片
    SetIcon(tempNode: Node, coreRow: excel.ICore_CoreRow): void {
        Utils.setSpriteFrame(tempNode.getChildByName("icon").getComponent(Sprite), coreRow.Res, 4)
    }
    //初始化已解锁核心节点
    InitCoreData(tempNode: Node, coreRow: excel.ICore_CoreRow): void {
        let coreId: number = coreRow.ID;
        this.SetProgress(coreId, tempNode);
        this.SetLevel(tempNode, coreId);
        this.SetName(tempNode, coreRow.Name);
        this.SetCoreButton(tempNode, coreId);
        this.StoreBlastInjury(coreId)
        this.ListenCoreItemLevel(coreId, tempNode)
    }
    //等级不够，无法解锁
    UnlockCore(tempNode: Node, needLevel: number, coreRow: excel.ICore_CoreRow): void {
        this.SetName(tempNode, coreRow.Name);
        // let redNode: Node = tempNode.getChildByName("red");
        // redNode.getComponent(coreRed).Init(coreRow.ID);
        //隐藏对应节点
        let maskNode: Node = tempNode.getChildByName("limit");
        let levelNode: Node = tempNode.getChildByName("level");
        maskNode.active = true;
        levelNode.active = false;
        //设置遮罩字符
        let maskLabel: Label = maskNode.getChildByName("text").getComponent(Label);
        if (!this.maskString) {
            this.maskString = maskLabel.string;
        }
        maskLabel.string = this.maskString.replace("%d", needLevel.toString());
        this.SetUnlockCoreButton(tempNode, coreRow.ID);
        GM.EventMgr.Listen(["player.playerInfo.level"], () => {
            if (GM.player.playerInfo.level < needLevel) {
                return;
            }
            if (!maskNode.active) {
                //已经解锁
                return;
            }
            maskNode.active = false;
            levelNode.active = true;
            tempNode.off(Button.EventType.CLICK)
            this.InitCoreData(tempNode, coreRow);
        }, this)

    }
    //设置未解锁核心按钮事件
    SetUnlockCoreButton(tempNode: Node, coreId: number): void {
        tempNode.off(Button.EventType.CLICK)
        tempNode.on(Button.EventType.CLICK, () => {
            // Utils.ShowTip("等级到达" + level.toString() + "解锁");
            GM.UIMgr.Open(UIEnum.UICoreLevelUp, { coreId: coreId } as UICoreLevelUpUIArg)
        })
    }
    //设置核心按钮
    SetCoreButton(tempNode: Node, curCoreId: number): void {
        let redNode: Node = tempNode.getChildByName("red");
        //  redNode.getComponent(coreRed).Init(curCoreId);
        tempNode.off(Button.EventType.CLICK)
        tempNode.on(Button.EventType.CLICK, () => {
            if (redNode.active == true) {
                // GM.EventMgr.Emit(EventList.REDPOINT_LOGINKEY, {
                //     id: curCoreId,
                //     redName: "coreRed"
                // })
                UICore.coreRed.set(curCoreId, false);
                GM.EventMgr.Emit('coreRedRefresh');
            }
            GM.UIMgr.Open(UIEnum.UICoreLevelUp, { coreId: curCoreId } as UICoreLevelUpUIArg)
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
    //设置核心名字
    SetName(tempNode: Node, name: string): void {
        tempNode.getChildByName("skillname").getComponent(Label).string = name;
    }
    //设置等级和名字
    SetLevel(tempNode: Node, coreId: number): void {
        //增加的等级
        let addLevel: number = GM.player.coreInfo.coreAttr[coreId];
        let levelLabel: Label = tempNode.getChildByName("level").getComponent(Label);
        levelLabel.string = "Lv." + addLevel.toString();
    }
    //保存爆伤
    StoreBlastInjury(coreId: number): void {
        //核心当前等级的表
        let level = GM.player.coreInfo.coreAttr[coreId]
        let coreLevelRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + level - 1];
        if (coreLevelRow.CriticalDamage[0]) {
            UICore.blastInjury += coreLevelRow.CriticalDamage[0].length > 1 ? coreLevelRow.CriticalDamage[0][1] : 0;
        }
    }
    //设置总爆伤
    SetBlastInjuryLabel(): void {
        if (UICore.blastInjury == 0) {
            //爆伤为0没有小数
            this.blastInjuryNode.string = "0%";
            return;
        }

        this.blastInjuryNode.string = (UICore.blastInjury / 100).toFixed(1) + '%';
    }
    //节点等级监听
    ListenCoreItemLevel(coreId: number, tempNode: Node): void {
        GM.EventMgr.Listen(["player.coreInfo.coreAttr." + coreId.toString()], () => {
            //等级变化
            let addLevel: number = GM.player.coreInfo.coreAttr[coreId];
            // let coreLevelRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + addLevel];
            let curBlastInjury: number = excel.Core_CoreLevel[coreId + addLevel - 1].CriticalDamage[0] ? excel.Core_CoreLevel[coreId + addLevel - 1].CriticalDamage[0][1] : 0
            //上一个等级的row
            //let lastBlastInjury: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId + addLevel - 1];
            let lastBlastInjury: number = 0
            if (excel.Core_CoreLevel[coreId + addLevel - 1 - 1]) {
                lastBlastInjury = excel.Core_CoreLevel[coreId + addLevel - 1 - 1].CriticalDamage[0] ? excel.Core_CoreLevel[coreId + addLevel - 1 - 1].CriticalDamage[0][1] : 0;
            }
            UICore.blastInjury += curBlastInjury - lastBlastInjury;
            this.SetBlastInjuryLabel();

            //设置等级
            let levelLabel: Label = tempNode.getChildByName("\level").getComponent(Label);
            levelLabel.string = `Lv.${addLevel}`;
        }, this)
    }
    public static GetGeInfo(): GeInfo[][] {
        let geInfoArr: GeInfo[][] = [];
        //start
        geInfoArr[0] = [];
        //static
        geInfoArr[1] = []
        Object.entries(GM.player.coreInfo.coreAttr).forEach(([key, value]) => {
            let coreId: number = Number(key);
            if (excel.Core_Core[coreId].IsCore != 1) {
                return;
            }
            for (let i = coreId; i < coreId + value; ++i) {
                let effect: number[][] = excel.Core_CoreLevel[i].UnlockEffect;
                if (effect) {
                    for (let j = 0; j < effect.length; ++j) {
                        if (effect[j][0] == 2) {
                            //存储
                            let geInfo: GeInfo = {
                                skillId: GEffectLib.GEffectIdToSkillId[effect[j][1]],
                                count: 0,
                                geIds: [effect[j][1]]
                            }
                            for (let k = 2; k < effect[j].length; ++k) {
                                geInfo.geIds.push(effect[j][k]);
                            }
                            if (geInfo.skillId == geInfo.geIds[0]) {
                                //属于技能
                                geInfoArr[0].push(geInfo);
                            } else {
                                geInfo.count = 0;
                                geInfoArr[1].push(geInfo);
                            }

                        }
                    }
                }
            }
        })
        return geInfoArr
    }
}


