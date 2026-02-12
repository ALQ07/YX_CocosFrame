import { _decorator, Button, color, Component, instantiate, Label, Node, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import { count } from 'console';
const { ccclass, property } = _decorator;

@ccclass('UISoldierRiseLevel')
export class UISoldierRiseLevel extends Component {
    private soldierId: number;

    private headShowName: Label;

    private level: Label[] = [];

    private actorAckSet: Node;//主角加成

    private goods: Node[] = [];
    private haveNum: Label[] = [];
    private costNum: Label[] = []
    private enoughFlag: boolean = true;

    InitNode(): void {
        this.headShowName = this.node.getChildByPath("solidericonbg1/name").getComponent(Label);

        this.level[0] = this.node.getChildByPath("content/level/level1").getComponent(Label);
        this.level[1] = this.node.getChildByPath("content/level/level2").getComponent(Label);

        this.actorAckSet = this.node.getChildByPath("content/Add/ScrollView/view/content");

        this.goods[0] = this.node.getChildByPath("content/cost/Goods1");
        this.goods[1] = this.node.getChildByPath("content/cost/Goods2");
        let num1 = this.node.getChildByPath("content/cost/num");
        let num2 = this.node.getChildByPath("content/cost/num-001");
        this.haveNum[0] = num1.getChildByName("num-001").getComponent(Label);
        this.costNum[0] = num1.getChildByName("num-003").getComponent(Label);
        this.haveNum[1] = num2.getChildByName("num-001").getComponent(Label);
        this.costNum[1] = num2.getChildByName("num-003").getComponent(Label);
    }
    Init(soldierId: number) {
        this.InitNode();
        this.soldierId = soldierId;
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
        let level: number = 1001 + mercenaryInfo.lv - 1;
        let curSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level];
        let nextSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level + 1] ? excel.Soldier_SoldierLevel[level + 1] : null;
        this.InitName(excel.Soldier_Soldier[soldierId].Name);
        this.InitLevel(curSoldierLevelRow, nextSoldierLevelRow);
        this.InitRoleAddition(curSoldierLevelRow, nextSoldierLevelRow);
        this.InitRiseCost(curSoldierLevelRow, nextSoldierLevelRow);
        this.SetRiseButton();
    }
    //初始化技能
    InitName(name: string): void {
        this.headShowName.string = name;
    }
    //等级变化
    InitLevel(curSoldierQuailityRow: excel.ISoldier_SoldierLevelRow, nextSoldierQuailityRow: excel.ISoldier_SoldierLevelRow): void {
        if (nextSoldierQuailityRow) {
            //存在下一个属性
            this.SetLevel(0, curSoldierQuailityRow.Level);
            this.SetLevel(1, nextSoldierQuailityRow.Level);
            return;
        }
        //只显示一个属性
        let leftLevel: Node = this.node.getChildByPath("content/level/level1");
        let rightLevel: Node = this.node.getChildByPath("content/level/level2");
        let center: Node = this.node.getChildByPath("content/level/to");
        this.SetLevel(0, curSoldierQuailityRow.Level);
        rightLevel.active = false;
        center.active = false;
        //置中
        let pos: Vec3 = leftLevel.getPosition();
        pos.x = 0;
        leftLevel.setPosition(pos);
    }
    SetLevel(index: number, level: number): void {
        this.level[index].string = level.toString() + '级';
    }
    //主角加成
    InitRoleAddition(curSoldierQuailityRow: excel.ISoldier_SoldierLevelRow, nextSoldierQuailityRow: excel.ISoldier_SoldierLevelRow): void {
        if (nextSoldierQuailityRow) {
            for (let i = 0; i < nextSoldierQuailityRow.Attr.length; ++i) {
                let attrs: Node = this.actorAckSet.children[i];
                if (!attrs) {
                    attrs = instantiate(this.actorAckSet.children[0]);
                    attrs.setParent(this.actorAckSet);
                }
                this.SetRoleAttr(attrs.getChildByName("attr-001").getComponent(Label), nextSoldierQuailityRow.Attr[i]);
                //前一个属性不存在的情况
                let leftAttr: number[] = curSoldierQuailityRow.Attr[i] ? curSoldierQuailityRow.Attr[i] : [nextSoldierQuailityRow.Attr[i][0], 0];
                this.SetRoleAttr(attrs.getChildByName("attr").getComponent(Label), leftAttr);
            }
            return;
        }
        //满级
        for (let i = 0; i < curSoldierQuailityRow.Attr.length; ++i) {
            let attrs: Node = this.actorAckSet.children[i];
            if (!attrs) {
                attrs = instantiate(this.actorAckSet.children[0]);
                attrs.setParent(this.actorAckSet);
            }
            //只显示左边的属性
            attrs.getChildByName("attr-001").active = false;
            attrs.getChildByName("to").active = false;
            let leftAttr: Node = attrs.getChildByName("attr");
            this.SetRoleAttr(leftAttr.getComponent(Label), curSoldierQuailityRow.Attr[i]);
            //置中
            let pos: Vec3 = leftAttr.getPosition();
            pos.x = 0;
            leftAttr.setPosition(pos);
        }
    }
    //设置属性值
    SetRoleAttr(attrLabel: Label, attr: number[]): void {
        let attrName: string = excel.Attr_Attr[attr[0]].name;
        let attrType: number = excel.Attr_Attr[attr[0]].valuetype;
        if (attrType == 1) {
            //数值类型
            attrLabel.string = attrName + '+' + attr[1].toString();
        } else {
            attrLabel.string = attrName + '+' + (attr[1] / 100).toString() + '%';
        }
    }
    //设置升级消耗
    InitRiseCost(curSoldierQuailityRow: excel.ISoldier_SoldierLevelRow, nextSoldierQuailityRow: excel.ISoldier_SoldierLevelRow): void {
        this.enoughFlag = true;
        for (let i = 0; i < curSoldierQuailityRow.LevelCost.length; ++i) {
            if (!nextSoldierQuailityRow) {
                //已经满级
                this.node.getChildByPath("content/cost").active = false;
                this.node.getChildByName("btn_rise").active = false;
                this.node.getChildByName("btn_risefull").active = true;
                return;
            }
            let goodsId: number = curSoldierQuailityRow.LevelCost[i][0];
            let costNum: number = curSoldierQuailityRow.LevelCost[i][1];
            this.goods[i].getComponent(Goods).init(goodsId, { showInfoNum: costNum, num: false });
            let haveNum: number = GM.player.bagMap[goodsId] ? GM.player.bagMap[goodsId].itemNum : 0;
            this.haveNum[i].string = haveNum.toString();
            this.costNum[i].string = costNum.toString();
            if (haveNum < costNum) {
                //货币不足
                this.haveNum[i].color = color(255, 0, 0);
                this.enoughFlag = false;
                continue;
            }
            this.haveNum[i].color = color(255, 255, 255);
        }
    }
    //设置升品按钮
    SetRiseButton(): void {
        let riseBtn: Node = this.node.getChildByName("btn_rise");
        riseBtn.on(Button.EventType.CLICK, () => {
            if (this.enoughFlag) {
                GM.Network.SendMsg(12600, {
                    uniteId: this.soldierId
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
                        let level: number = 1001 + mercenaryInfo.lv - 1;
                        let curSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level];
                        let nextSoldierLevelRow: excel.ISoldier_SoldierLevelRow = excel.Soldier_SoldierLevel[level + 1] ? excel.Soldier_SoldierLevel[level + 1] : null;
                        this.InitLevel(curSoldierLevelRow, nextSoldierLevelRow);
                        this.InitRoleAddition(curSoldierLevelRow, nextSoldierLevelRow);
                        this.InitRiseCost(curSoldierLevelRow, nextSoldierLevelRow);
                    }
                }, this)
                return;
            }
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        })
    }
}


