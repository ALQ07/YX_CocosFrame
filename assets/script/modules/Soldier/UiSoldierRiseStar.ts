import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite, Vec3 } from 'cc';
import { PB_t_MercenaryInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_MercenaryInfo';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UISkillDetail } from '../Core/UIcoreDetail';
import { Goods } from '../Common/Item/Goods';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import { UISkillDescTipUIArg } from '../Equipment/UISkillDescTip';
const { ccclass, property } = _decorator;

@ccclass('UiSoldierRiseStar')
export class UiSoldierRiseStar extends Component {
    private soldierId: number;

    private headShow: Node[] = [];//信息显示
    private headShowName: Label[] = [];
    private headShowQuailty: Node[] = []

    private inheritAck: Label[] = [];//继承攻击
    private inheritStr: string;

    private actorAckSet: Node;//主角加成

    private skillSet: Node;
    private skillHasInit: boolean = false;

    private good: Node;
    private haveNum: Label;
    private costNum: Label;
    private enoughCost: boolean = true;


    protected onLoad(): void {

        this.headShow[0] = this.node.getChildByName("solidericonbg1");
        this.headShow[1] = this.node.getChildByName("solidericonbg2");
        this.headShowName[0] = this.headShow[0].getChildByName("name").getComponent(Label);
        this.headShowName[1] = this.headShow[1].getChildByName("name").getComponent(Label);
        this.headShowQuailty[0] = this.headShow[0].getChildByName("quality");
        this.headShowQuailty[1] = this.headShow[1].getChildByName("quality");

        this.inheritAck[0] = this.node.getChildByPath("content/Attack/attr").getComponent(Label);
        this.inheritAck[1] = this.node.getChildByPath("content/Attack/attr-001").getComponent(Label);
        this.inheritStr = this.inheritAck[0].string;

        this.skillSet = this.node.getChildByPath("content/ScrollView/view/content");

        this.actorAckSet = this.node.getChildByPath("content/Add/ScrollView/view/content");

        this.good = this.node.getChildByPath("content/cost/Goods");
        this.haveNum = this.node.getChildByPath("content/cost/num/num-001").getComponent(Label);
        this.costNum = this.node.getChildByPath("content/cost/num/num-003").getComponent(Label);
    }
    start() {
    }
    Init(soldierId: number): void {
        this.soldierId = soldierId;
        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
        let curQuaility: number = this.soldierId + mercenaryInfo.Rank;
        let curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[curQuaility];
        let nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[curQuaility + 1] ? excel.Soldier_SoldierQuity[curQuaility + 1] : null;
        this.InitAllHeadShow(curSoldierQuailityRow, nextSoldierQuailityRow);
        this.InitInheritAck(curSoldierQuailityRow, nextSoldierQuailityRow);
        this.InitRoleAddition(curSoldierQuailityRow, nextSoldierQuailityRow);
        this.SetSkill(curSoldierQuailityRow);
        this.InitRiseCost(curSoldierQuailityRow, nextSoldierQuailityRow);
        this.SetRiseButton();
    }
    //初始化所有信息展示
    InitAllHeadShow(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow, nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow): void {
        if (nextSoldierQuailityRow) {
            //存在下一个属性
            this.SetHeadShow(curSoldierQuailityRow, 0);
            this.SetHeadShow(nextSoldierQuailityRow, 1);
            return;
        }
        this.SetHeadShow(curSoldierQuailityRow, 0);
        //置到中间
        let pos: Vec3 = this.headShow[0].getPosition();
        pos.x = 0;
        this.headShow[0].setPosition(pos);
        //隐藏第二个
        this.headShow[1].active = false;
    }
    //设置信息展示
    SetHeadShow(SoldierQuailityRow: excel.ISoldier_SoldierQuityRow, index: number): void {
        this.SetName(SoldierQuailityRow.Name, index);
        this.SetQuaility(SoldierQuailityRow, index);
    }
    //姓名
    SetName(name: string, index: number): void {
        this.headShowName[index].string = name;
    }
    //品质
    SetQuaility(soldierQuailityRow: excel.ISoldier_SoldierQuityRow, index: number): void {
        let quailityRow: excel.IQuality_qualityRow = excel.Quality_quality[soldierQuailityRow.QuityType * 1000 + soldierQuailityRow.Quity];
        let soldierquailityNameSprite: Sprite = this.headShowQuailty[index].getComponent(Sprite);
        //品质底图
        Utils.setSpriteFrame(soldierquailityNameSprite, quailityRow.QualityBg, SpriteType.quailityIcon);
        let soldierquailityName: Label = this.headShowQuailty[index].getChildByName("Label").getComponent(Label);
        soldierquailityName.string = quailityRow.Name;
    }
    //继承攻击
    InitInheritAck(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow, nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow): void {
        if (nextSoldierQuailityRow) {
            //存在下一个属性
            this.SetInheritLabel(0, curSoldierQuailityRow.InheritAtk[0][1]);
            this.SetInheritLabel(1, nextSoldierQuailityRow.InheritAtk[0][1]);
            return;
        }
        //只显示一个属性
        let leftAck: Node = this.node.getChildByPath("content/Attack/attr");
        let rightAck: Node = this.node.getChildByPath("content/Attack/attr-001");
        let center: Node = this.node.getChildByPath("content/Attack/to");
        this.SetInheritLabel(0, curSoldierQuailityRow.InheritAtk[0][1]);
        rightAck.active = false;
        center.active = false;
        //置中
        let pos: Vec3 = leftAck.getPosition();
        pos.x = 0;
        leftAck.setPosition(pos);
    }
    SetInheritLabel(index: number, ack: number): void {
        this.inheritAck[index].string = this.inheritStr.replace('%d', (ack / 100).toString() + '%');
    }
    //主角加成
    InitRoleAddition(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow, nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow): void {
        if (nextSoldierQuailityRow) {
            for (let i = 0; i < nextSoldierQuailityRow.PlayerAttr.length; ++i) {
                let attrs: Node = this.actorAckSet.children[i];
                if (!attrs) {
                    attrs = instantiate(this.actorAckSet.children[0]);
                    attrs.setParent(this.actorAckSet);
                }
                this.SetRoleAttr(attrs.getChildByName("attr-001").getComponent(Label), nextSoldierQuailityRow.PlayerAttr[i]);
                //前一个属性不存在的情况
                let leftAttr: number[] = curSoldierQuailityRow.PlayerAttr[i] ? curSoldierQuailityRow.PlayerAttr[i] : [nextSoldierQuailityRow.PlayerAttr[i][0], 0];
                this.SetRoleAttr(attrs.getChildByName("attr").getComponent(Label), leftAttr);
            }
            return;
        }
        //满级
        for (let i = 0; i < curSoldierQuailityRow.PlayerAttr.length; ++i) {
            let attrs: Node = this.actorAckSet.children[i];
            if (!attrs) {
                attrs = instantiate(this.actorAckSet.children[0]);
                attrs.setParent(this.actorAckSet);
            }
            //只显示左边的属性
            attrs.getChildByName("attr-001").active = false;
            attrs.getChildByName("to").active = false;
            let leftAttr: Node = attrs.getChildByName("attr");
            this.SetRoleAttr(leftAttr.getComponent(Label), curSoldierQuailityRow.PlayerAttr[i]);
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
    //设置技能
    SetSkill(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow): void {
        let skillId: number = curSoldierQuailityRow.Skill[0];
        for (let i = 0; i < this.skillSet.children.length; ++i) {
            let skillDetail: excel.ISoldier_SoldierSkillRow = excel.Soldier_SoldierSkill[skillId + i];
            let skill: Node = this.skillSet.children[i];
            if (curSoldierQuailityRow.Skill[i]) {
                //存在该技能
                skill.getChildByName("zhezhao").active = false;
            }
            if (!this.skillHasInit) {
                skill.on(Button.EventType.CLICK, () => {
                    // GM.UIMgr.Open(UIEnum.UICoreDetail, {
                    //     skillName: skillDetail.SkillName,
                    //     skillDetail: skillDetail.SkillDesc
                    // } as UISkillDetail)
                    GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: skillDetail.ID } as UISkillDescTipUIArg)

                })
            }
        }
        this.skillHasInit = true;
    }
    //设置升级消耗
    InitRiseCost(curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow, nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow): void {
        if (!nextSoldierQuailityRow) {
            //已经满级
            this.node.getChildByPath("content/cost").active = false;
            this.node.getChildByName("btn_rise").active = false;
            this.node.getChildByName("btn_risefull").active = true;
            return;
        }
        let goodsId: number = curSoldierQuailityRow.QuityCost[0][0];
        let costNum: number = curSoldierQuailityRow.QuityCost[0][1];
        this.good.getComponent(Goods).init(goodsId, { showInfoNum: costNum, num: false });
        let haveNum: number = GM.player.bagMap[goodsId] ? GM.player.bagMap[goodsId].itemNum : 0;
        this.haveNum.string = haveNum.toString();
        this.costNum.string = costNum.toString();
        if (haveNum < costNum) {
            //货币不足
            this.haveNum.color = color(255, 0, 0);
            this.enoughCost = false;
            return;
        }
        this.enoughCost = true;
        this.haveNum.color = color(255, 255, 255);
    }
    //设置升品按钮
    SetRiseButton(): void {
        let riseBtn: Node = this.node.getChildByName("btn_rise");
        riseBtn.on(Button.EventType.CLICK, () => {
            if (this.enoughCost) {
                GM.Network.SendMsg(12601, {
                    uniteId: this.soldierId
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        let mercenaryInfo: PB_t_MercenaryInfo = GM.player.mercenarySystem.mercenaryInfo[this.soldierId];
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, { itemId: this.soldierId, lastChangeId: this.soldierId + mercenaryInfo.Rank - 1, curChangeId: this.soldierId + mercenaryInfo.Rank, pageIndex: SuccessPageIndex.soldier } as UIGreatItemRiseSuccessUIarg)
                        let curQuaility: number = this.soldierId + mercenaryInfo.Rank;
                        let curSoldierQuailityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[curQuaility];
                        let nextSoldierQuailityRow: excel.ISoldier_SoldierQuityRow = excel.Soldier_SoldierQuity[curQuaility + 1] ? excel.Soldier_SoldierQuity[curQuaility + 1] : null;
                        this.InitAllHeadShow(curSoldierQuailityRow, nextSoldierQuailityRow);
                        this.InitInheritAck(curSoldierQuailityRow, nextSoldierQuailityRow);
                        this.InitRoleAddition(curSoldierQuailityRow, nextSoldierQuailityRow);
                        this.SetSkill(curSoldierQuailityRow);
                        this.InitRiseCost(curSoldierQuailityRow, nextSoldierQuailityRow);
                    }
                }, this)
                return;
            }
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        })
    }
}


