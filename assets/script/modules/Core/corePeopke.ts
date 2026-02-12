import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { EventList } from '../../../GM/EventMgr/EventList';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UICore } from './UICore';
import { it } from 'node:test';
import { UICorePeopleLevelUpUIArg } from './UICorePeopleLevelUp';
import { coreRed } from './coreRed';
const { ccclass, property } = _decorator;

@ccclass('corePeopke')
export class corePeopke extends Component {
    private corePeopleSet: Node;
    private originalPeople: Node;
    private blastInjuryNode: Label;
    private maskString: string;

    start() {
        this.corePeopleSet = this.node.getChildByPath('bg/ScrollView2/view/content');
        this.originalPeople = instantiate(this.corePeopleSet.children[0]);
        this.blastInjuryNode = this.node.getChildByPath('bg/tipsGroup/time1').getComponent(Label);
        this.maskString = this.originalPeople.getChildByPath('limit/text').getComponent(Label).string;
        this.InitCore();
    }

    update(deltaTime: number) {

    }
    InitCore(): void {
        let pos = 0;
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
            let tempNode: Node = this.corePeopleSet.children[pos];
            if (!tempNode) {
                tempNode = instantiate(this.originalPeople);
                this.corePeopleSet.addChild(tempNode);
            }
            let level: number = 0;
            if ((!GM.player.coreInfo) || (!GM.player.coreInfo.coreAttr[item.ID])) {
                //未解锁
                this.UnlockCore(tempNode, item.NeedLevel, item);
                ++pos;
                return;
            }
            this.InitCoreData(tempNode, item);
            ++pos;
        })
        this.SetBlastInjuryLabel();
    }
    //初始化已解锁核心节点
    InitCoreData(tempNode: Node, coreRow: excel.ICore_CoreRow): void {
        let coreId: number = coreRow.ID;
        this.SetProgress(coreId, tempNode);
        this.SetLevel(tempNode, coreId);
        this.SetCoreButton(tempNode, coreId);
        this.StoreBlastInjury(coreId)
        this.ListenCoreItemLevel(coreId, tempNode)
    }
    //等级不够，无法解锁
    UnlockCore(tempNode: Node, needLevel: number, coreRow: excel.ICore_CoreRow): void {
        //隐藏对应节点
        let maskNode: Node = tempNode.getChildByName("limit");
        let levelNode: Node = tempNode.getChildByName("level");
        maskNode.active = true;
        levelNode.active = false;
        //设置遮罩字符
        let maskLabel: Label = maskNode.getChildByName("text").getComponent(Label);
        maskLabel.string = this.maskString.replace("%d", needLevel.toString());
        this.SetUnlockCoreButton(tempNode, needLevel);
        GM.EventMgr.Listen(["player.playerInfo.level"], () => {
            if (GM.player.playerInfo.level < needLevel) {
                return;
            }
            maskNode.active = false;
            levelNode.active = true;
            tempNode.off(Button.EventType.CLICK)
            this.InitCoreData(tempNode, coreRow);
        }, this)

    }
    //设置未解锁核心按钮事件
    SetUnlockCoreButton(tempNode: Node, level: number): void {
        tempNode.on(Button.EventType.CLICK, () => {
            Utils.ShowTip("等级到达" + level.toString() + "解锁");
        })
    }
    //设置核心按钮
    SetCoreButton(tempNode: Node, curCoreId: number): void {
        let redNode: Node = tempNode.getChildByName("red");
        tempNode.on(Button.EventType.CLICK, () => {
            if (redNode.active == true) {
                GM.EventMgr.Emit(EventList.REDPOINT_LOGINKEY, {
                    id: curCoreId,
                    redName: "coreRed"
                })
            }
            GM.UIMgr.Open(UIEnum.UICorePeopleLevelUp, { coreId: curCoreId } as UICorePeopleLevelUpUIArg);
        })
    }
    //设置核心升级进度条
    SetProgress(coreId: number, tempNode: Node): void {

        let levelArray: number[][] = excel.Core_CoreLevel[coreId + GM.player.coreInfo.coreAttr[coreId] - 1].LevelCost;
        let progressNode: ProgressBar = tempNode.getChildByName("ProgressBar").getComponent(ProgressBar);
        if (!levelArray.length) {
            //等级已满
            progressNode.progress = 1;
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
        //设置红点以及监听
        let warnNode: Node = tempNode.getChildByName("red");
        warnNode.active = true;
        warnNode.getComponent(coreRed).Init(coreId);
        GM.EventMgr.Listen(["player.bagMap." + materiId.toString() + ".itemNum"], () => {
            let levelArray: number[][] = excel.Core_CoreLevel[coreId + GM.player.coreInfo.coreAttr[coreId] - 1].LevelCost;
            if (!levelArray.length) {
                //已经满级
                progressNode.progress = 1;
                return;
            }
            let curFragment: number = GM.player.bagMap[materiId] ? GM.player.bagMap[materiId].itemNum : 0;
            let needFragment: number = levelArray[1][1];
            let plan: number = curFragment / needFragment;
            progressNode.progress = plan <= 1 ? plan : 1;
        }, this)

    }
    //设置等级
    SetLevel(tempNode: Node, coreId: number): void {
        //增加的等级
        let addLevel: number = GM.player.coreInfo.coreAttr[coreId];
        let levelLabel: Label = tempNode.getChildByName("level").getComponent(Label);
        levelLabel.string = addLevel.toString() + '级';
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
            levelLabel.string = addLevel.toString() + '级';
        }, this)
    }
}


