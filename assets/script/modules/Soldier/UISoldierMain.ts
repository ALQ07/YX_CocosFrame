import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, Sprite } from 'cc';
import GM from '../../../GM/GM';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { SoldierShow } from './UISoldierShow';
import { SoldierUpUIArg } from './UISoldierUp';
import { soldierRed } from './soldierRed';
import { SoldierNoHaveRed } from './SoldierNoHaveRed';
const { ccclass, property } = _decorator;
interface UnlockSoldier {
    node: Node;
    quaility: number;
    level: number;
}
interface LockSoldier {
    node: Node;
    vaild: boolean;
}
@ccclass('UISoldierMain')
export class UISoldierMain extends Component {
    private lockSoldier: LockSoldier[] = [];//未解锁的佣兵节点
    private unlockSoldier: UnlockSoldier[] = [];//已经解锁的佣兵节点
    private haveSelectQuailiry: number[] = [];//已经上阵的佣兵品质id
    private haveSelectId: number[] = [];//上阵佣兵的初始Id
    private curPageState: number = 0;
    private level: number;

    private intoBattleBtn: Node;
    private saveBattleArrayBtn: Node;
    private soldierSet: Node;
    private soldierNode: Node;
    private leftSoldier: Node;
    private rightSoldier: Node;
    private soldierShowNo: Node[] = [];
    private soldierShowYes: Node[] = [];
    private soldierName: Label[] = [];
    private soldierNameSprite: Sprite[] = [];
    private soldierquailityName: Label[] = [];
    private soldierquailityNameSprite: Sprite[] = [];


    protected onLoad(): void {
        this.intoBattleBtn = this.node.getChildByPath("btn_shangzhen");
        this.saveBattleArrayBtn = this.node.getChildByPath("btn_save");
        this.soldierSet = this.node.getChildByPath("bg/list/view/content");
        this.soldierNode = instantiate(this.soldierSet.children[0]);
        this.soldierSet.children[0].removeFromParent();
        //佣兵显示
        this.leftSoldier = this.node.getChildByPath("soldier/soldier1");
        this.rightSoldier = this.node.getChildByPath("soldier/soldier2");
        this.soldierShowNo[1] = this.leftSoldier.getChildByPath("no");
        this.soldierShowYes[1] = this.leftSoldier.getChildByPath("yes");
        this.soldierquailityName[1] = this.soldierShowYes[1].getChildByPath("quality/Label").getComponent(Label);
        this.soldierquailityNameSprite[1] = this.soldierShowYes[1].getChildByPath("quality").getComponent(Sprite);
        this.soldierName[1] = this.soldierShowYes[1].getChildByName("Label").getComponent(Label);
        this.soldierNameSprite[1] = this.soldierShowYes[1].getChildByName("di").getComponent(Sprite);
        this.soldierShowNo[2] = this.rightSoldier.getChildByPath("no");
        this.soldierShowYes[2] = this.rightSoldier.getChildByPath("yes");
        this.soldierquailityName[2] = this.soldierShowYes[2].getChildByPath("quality/Label").getComponent(Label);
        this.soldierquailityNameSprite[2] = this.soldierShowYes[2].getChildByPath("quality").getComponent(Sprite);
        this.soldierName[2] = this.soldierShowYes[2].getChildByName("Label").getComponent(Label);
        this.soldierNameSprite[2] = this.soldierShowYes[2].getChildByName("di").getComponent(Sprite);

        this.haveSelectQuailiry[1] = 0;
        this.haveSelectQuailiry[2] = 0;
        this.haveSelectId[1] = 0;
        this.haveSelectId[2] = 0;
        this.level = GM.player.playerInfo.level;
        let limitLevel: number = excel.Constant_constant[39].Value1;
        if (this.level >= limitLevel) {
            this.rightSoldier.getChildByName("limit").active = false;
            this.rightSoldier.getChildByName("no").active = true;
            return;
        }
        let limitLabel: Label = this.node.getChildByPath("soldier/soldier2/limit").getComponent(Label);
        limitLabel.string = limitLabel.string.replace("%d", limitLevel.toString());
    }
    start() {
        this.SetButton();
        this.InitAllSoldier();
    }
    SetButton(): void {

        let title: Node = this.node.getChildByPath("bg/title");
        this.GOIntoBattle(title);
        this.SaveBattleArray(title);
        this.SetReturnButton();
    }
    //上阵编辑
    GOIntoBattle(title: Node): void {
        this.intoBattleBtn.on(Button.EventType.CLICK, () => {
            title.active = true;
            this.curPageState = 1;
            for (let i = 0; i < this.lockSoldier.length; ++i) {
                this.lockSoldier[i].node.active = false;
            }
            this.intoBattleBtn.active = false;
            this.saveBattleArrayBtn.active = true;
        })
    }
    //保存编辑
    SaveBattleArray(title: Node): void {
        this.saveBattleArrayBtn.on(Button.EventType.CLICK, () => {
            title.active = false;
            this.curPageState = 0;
            for (let i = 0; i < this.lockSoldier.length; ++i) {
                if (this.lockSoldier[i].vaild) {
                    this.lockSoldier[i].node.active = true;
                }
            }
            this.intoBattleBtn.active = true;
            this.saveBattleArrayBtn.active = false;
            GM.Network.SendMsg(12602, {
                uniteIds: [this.haveSelectId[1], this.haveSelectId[2]]
            }, (proto, data: any) => {
                if (data.code == 0) {
                    Utils.ShowTip(excel.Message_mes[190001].message_zh_CN);
                }
            }, this)
        })
    }
    //返回按钮
    SetReturnButton(): void {
        let closeBtn: Node = this.node.getChildByPath("BtnGroup/btn_tuichu");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //初始化所有佣兵
    InitAllSoldier(): void {
        Object.values(excel.Soldier_Soldier).forEach(item => {
            let soldier: Node = instantiate(this.soldierNode);
            let soldierId: number = item.ID;
            let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo ? GM.player.mercenarySystem.mercenaryInfo[item.ID] : null
            if (mercenaryInfo) {
                //已经招募
                this.unlockSoldier.push({ node: soldier, quaility: mercenaryInfo.Rank, level: mercenaryInfo.lv });
                soldier.getChildByName("have").active = true;
                this.SetSoldierHave(soldier, mercenaryInfo, soldierId);
                return;
            }
            //未招募
            this.lockSoldier.push({ node: soldier, vaild: true });
            soldier.getChildByName("notHave").active = true;
            this.SetSoldierNoHave(soldier, soldierId);
        })
        this.SortUnlockSoldier()
        this.AddALLSoldier();
        this.SetSoldierSelect(1);
        this.SetSoldierSelect(2);
    }
    //监听佣兵完成招募
    ListenRecuitSoldier(lockSoldier: LockSoldier, soldierId: number): void {
        GM.EventMgr.Listen(['player.mercenarySystem.mercenaryInfo.' + soldierId.toString()], (proto, data: any) => {
            lockSoldier.node.active = false;
            lockSoldier.vaild = false
            this.AddSoldier(soldierId);
        }, this)
    }
    //增加拥有的佣兵
    AddSoldier(soldierId: number): void {
        let soldier: Node = instantiate(this.soldierNode);
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[soldierId]
        this.unlockSoldier.push({ node: soldier, quaility: mercenaryInfo.Rank, level: mercenaryInfo.lv })
        soldier.getChildByName("have").active = true;
        this.SetSoldierHave(soldier, mercenaryInfo, soldierId);
        this.AddALLSoldier();

    }
    //给佣兵排序
    //返回-1则a在b的前面,没有默认的顺序
    SortUnlockSoldier(): boolean {
        let ChangeFlag: boolean = false;
        this.unlockSoldier.sort((a: UnlockSoldier, b: UnlockSoldier): number => {
            if (a.quaility > b.quaility) {
                return -1;
            }
            if (a.quaility < b.quaility) {
                ChangeFlag = true;
                return 1;
            }
            let ret = b.level - a.level;
            if (ret < 0) {
                ChangeFlag = true;
            }
            return ret;
        })
        return ChangeFlag;
    }
    //监听佣兵升阶
    ListenSoldierRise(unlockSoldier: UnlockSoldier, soldierId: number): void {
        GM.EventMgr.Listen(['player.mercenarySystem.mercenaryInfo.' + soldierId.toString() + '.Rank'], (proto, data: any) => {
            unlockSoldier.quaility = data.new;
            //更新展示品质图
            if (this.haveSelectId[1] == soldierId) {
                let quaility: number = soldierId + data.new;
                this.haveSelectQuailiry[1] = quaility;
                this.SetSoldierSelect(1);
            }
            if (this.haveSelectId[2] == soldierId) {
                let quaility: number = soldierId + data.new;
                this.haveSelectQuailiry[2] = quaility;
                this.SetSoldierSelect(2);
            }
            if (this.SortUnlockSoldier()) {
                //顺序被改变
                this.AddALLSoldier();
            }
        }, this)
    }
    //修改选择的佣兵品质id
    ChangeSelectQuaility(index: number, soldierId: number, rank: number): void {
        let quaility: number = soldierId + rank;
        if (this.SortUnlockSoldier()) {
            //顺序被改变
            this.AddALLSoldier();
        }
        this.haveSelectQuailiry[index] = quaility;
    }
    //添加所有佣兵
    AddALLSoldier(): void {
        this.soldierSet.removeAllChildren();
        for (let i = 0; i < this.unlockSoldier.length; ++i) {
            this.soldierSet.addChild(this.unlockSoldier[i].node);
        }
        for (let i = 0; i < this.lockSoldier.length; ++i) {
            this.soldierSet.addChild(this.lockSoldier[i].node);
        }
    }
    //设置佣兵拥有状态
    SetSoldierHave(soldier: Node, soldierInfo: PB_t_MercenaryInfo, Id: number): void {


        //设置点击事件
        soldier.on(Button.EventType.CLICK, () => {
            this.SoldierCallback(soldier, Id, true);
        })
        this.ListenSoldierRise(this.unlockSoldier[this.unlockSoldier.length - 1], Id);
        let soldierHave: Node = soldier.getChildByName("have");
        //设置红点状态
        soldierHave.getChildByName('red').getComponent(soldierRed).id = soldierInfo.uniteId;

        this.SetSoldierLevel(this.unlockSoldier[this.unlockSoldier.length - 1], soldierHave, soldierInfo);
        if (soldierInfo.IsOn) {
            this.SetSoldierHaveSelect(soldierHave, soldierInfo, Id)
        }
    }
    //设置佣兵图片和品质
    SetSoldierIcon(): void {

    }
    //设置佣兵等级
    SetSoldierLevel(unlockSoldire: UnlockSoldier, soldierHave: Node, soldierInfo: PB_t_MercenaryInfo): void {
        let levelLabel: Label = soldierHave.getChildByName("level").getComponent(Label);
        let str: string = levelLabel.string;
        levelLabel.string = str.replace('%d', soldierInfo.lv.toString());
        //监听等级改变
        GM.EventMgr.Listen(['player.mercenarySystem.mercenaryInfo.' + soldierInfo.uniteId + '.lv'], (proto, data: any) => {
            unlockSoldire.level = data.new;
            if (this.SortUnlockSoldier()) {
                //顺序被改变
                this.AddALLSoldier();
            }
            levelLabel.string = str.replace('%d', data.new.toString());
        }, this)
    }
    //佣兵被选择
    SetSoldierHaveSelect(soldierHave: Node, soldierInfo: PB_t_MercenaryInfo, soldierId: number): void {
        let select: Node = soldierHave.getChildByName("equipped");
        select.active = true;
        switch (soldierInfo.IsOn) {
            case 1:
                this.haveSelectQuailiry[1] = soldierId + soldierInfo.Rank;
                this.haveSelectId[1] = soldierId;
                break;
            case 2:
                this.haveSelectQuailiry[2] = soldierId + soldierInfo.Rank;
                this.haveSelectId[2] = soldierId;
                break;

        }

    }
    //设置佣兵未拥有状态
    SetSoldierNoHave(soldier: Node, Id: number): void {
        this.ListenRecuitSoldier(this.lockSoldier[this.lockSoldier.length - 1], Id);
        //设置点击事件
        soldier.on(Button.EventType.CLICK, () => {
            this.SoldierCallback(soldier, Id, false);
        })
        let soldierNoHave: Node = soldier.getChildByName("notHave");
        //添加红点数据
        soldierNoHave.getChildByName('red').getComponent(SoldierNoHaveRed).id = Id;
        let excelRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[Id];
        this.SetSoldierprogress(soldierNoHave, excelRow);
    }
    //设置进度条
    SetSoldierprogress(soldierNoHave: Node, excelRow: excel.ISoldier_SoldierQuityRow): void {
        let progress: Node = soldierNoHave.getChildByName("ProgressBar");
        let progressLabel: Label = progress.getChildByName("chipnum").getComponent(Label);
        let active: Node = soldierNoHave.getChildByName("jihuo");
        let materialId: number = excelRow.QuityCost[0][0];
        let materialNum: number = GM.player.bagMap[materialId] ? GM.player.bagMap[materialId].itemNum : 0;
        let NeedMaterialNum: number = excelRow.QuityCost[0][1];
        let str: string = progressLabel.string;
        progressLabel.string = str.replace('%d', materialNum.toString());
        progressLabel.string = progressLabel.string.replace('%d', NeedMaterialNum.toString())
        if (materialNum >= NeedMaterialNum) {
            progress.getComponent(ProgressBar).progress = 1;
            active.active = true;
            return;
        }
        progress.getComponent(ProgressBar).progress = materialNum / NeedMaterialNum;

    }
    //佣兵的点击事件
    SoldierCallback(soldierNode: Node, soldierId: number, wetherUnlock: boolean): void {
        if (this.curPageState == 0) {
            if (wetherUnlock) {
                //佣兵升级界面
                GM.UIMgr.Open(UIEnum.UISoldierUP, {
                    soldierId: soldierId,
                } as SoldierUpUIArg)
                return;
            }
            GM.UIMgr.Open(UIEnum.UISoldiershow, {
                soldierId: soldierId
            } as SoldierShow)
            return;
        }
        //保存界面
        this.ChangeSoldierShow(soldierNode.getChildByPath("have/equipped"), soldierId);
    }
    //改变佣兵上阵显示
    ChangeSoldierShow(select: Node, soldierId: number): void {
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[soldierId];
        if (this.haveSelectId[1] == soldierId) {
            //左边下阵
            this.haveSelectQuailiry[1] = 0;
            this.haveSelectId[1] = 0;
            this.SetSoldierSelect(1);
            select.active = false;
            return;
        }
        if (this.haveSelectId[2] == soldierId) {
            //右边下阵
            this.haveSelectQuailiry[2] = 0;
            this.haveSelectId[2] = 0;
            this.SetSoldierSelect(2);
            select.active = false;
            return;
        }
        if (this.haveSelectId[1] == 0) {
            //左边可上阵
            this.haveSelectQuailiry[1] = soldierId + mercenaryInfo.Rank;
            this.haveSelectId[1] = soldierId;
            this.SetSoldierSelect(1);
            select.active = true;
            return;
        }
        if (this.level >= excel.Constant_constant[39].Value1) {
            //右边可上阵
            if (this.haveSelectId[2] == 0) {
                this.haveSelectQuailiry[2] = soldierId + mercenaryInfo.Rank;
                this.haveSelectId[2] = soldierId;
                this.SetSoldierSelect(2);
                select.active = true;
                return;
            }
        }
        //不可上阵
        Utils.ShowTip(excel.Message_mes[190002].message_zh_CN);



    }
    //设置选择佣兵的显示
    SetSoldierSelect(index: number): void {

        if (this.haveSelectQuailiry[index]) {
            //已经上阵
            this.soldierShowYes[index].active = true;
            this.soldierShowNo[index].active = false;
            this.SetSoldierSelectQuility(index, excel.Soldier_SoldierQuity[this.haveSelectQuailiry[index]]);
            return;
        }
        this.soldierShowYes[index].active = false;
        this.soldierShowNo[index].active = true;
    }
    //设置选择的佣兵的品质显示
    SetSoldierSelectQuility(index: number, soldierQualityexcelRow: excel.ISoldier_SoldierQuityRow): void {
        let quailityRow: excel.IQuality_qualityRow = excel.Quality_quality[soldierQualityexcelRow.QuityType * 1000 + soldierQualityexcelRow.Quity];
        //品质底图
        Utils.setSpriteFrame(this.soldierquailityNameSprite[index], quailityRow.QualityBg, SpriteType.quailityIcon);
        //名称地图
        Utils.setSpriteFrame(this.soldierNameSprite[index], quailityRow.QuityBigPic, SpriteType.quailityIcon);
        this.soldierName[index].string = soldierQualityexcelRow.Name;
        this.soldierquailityName[index].string = quailityRow.Name;
    }
}


