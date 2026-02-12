import { _decorator, Button, Color, color, Component, instantiate, Label, Node, Sprite, UITransform } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { PB_t_GemInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
import { PB_t_GemMap } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemMap';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
const { ccclass, property } = _decorator;
export interface UICorePeopleLevelUpUIArg extends UIArg {
    coreId: number//核心id
}
@ccclass('UICorePeopleLevelUp')
export class UICorePeopleLevelUp extends Component {
    private coreId: number;
    private coreLevel: number;//核心等级
    private coreRow: excel.ICore_CoreRow;//核心表
    private initialCoreDataRow: excel.ICore_CoreLevelRow;;//初始核心表
    private coreDataRow: excel.ICore_CoreLevelRow;//等级表
    private nextCoreDataRow: excel.ICore_CoreLevelRow;//下一级的等级表
    private baseAttr: Map<number, number> = new Map();
    //保存各个预制体的字符
    private levelString: string = null;
    private skillLevelString: string = null;
    private futureIncreaseString: string = null;
    private bonusString: string = null;
    private needCostString: string = null;
    private maskNodeNumber: { [key: number]: { maskNode: Node, bgNode: Node } } = {};//遮罩数组
    private lackOfMatrial: boolean = false;//判断货币
    private skillAttr: number[][] = [];
    //节点
    private coreNode: Node;
    private skillAttrSet: Node;
    private skillAttrChildNode: Node;
    private skillSet: Node;
    private skillChildNode: Node;
    private costNode1: Node;
    private costNode2: Node;
    private upButton: Node;//升级按钮
    private fullLevelBtn: Node;//满级升级按钮
    private bonusLabel: Label;
    private attrNodesParent: Node;
    private iconNode: Sprite
    private attrNodes: Map<number, Node> = new Map();
    protected onLoad(): void {
        this.coreNode = this.node.getChildByName("bg");
        this.attrNodesParent = this.coreNode.getChildByPath("attribute/attributeGroup");
        // this.skillAttrSet = this.coreNode.getChildByPath("attribute/attributeGroup");
        // this.skillAttrChildNode = instantiate(this.skillAttrSet.children[0]);
        // this.skillAttrSet.removeAllChildren();//方便加入点击事件
        this.skillSet = this.coreNode.getChildByPath("ScrollView/view/content");
        this.upButton = this.coreNode.getChildByName("btn_buy");
        this.fullLevelBtn = this.coreNode.getChildByName("limit")
        this.costNode1 = this.coreNode.getChildByName("cost1");
        this.costNode2 = this.coreNode.getChildByName("cost2");
        this.skillChildNode = instantiate(this.skillSet.children[0]);
        this.iconNode = this.node.getChildByPath('bg/icon/Sprite').getComponent(Sprite)
        this.coreId = this.getComponent(UIComponent).arg.coreId;
        Utils.setSpriteFrame(this.iconNode, excel.Core_Core[this.coreId].Res, SpriteType.skill)
        this.coreRow = excel.Core_Core[this.coreId];
        this.initialCoreDataRow = excel.Core_CoreLevel[this.coreId];
        this.bonusLabel = this.coreNode.getChildByPath("tipsGroup/num2").getComponent(Label);
    }
    start() {
        // let corebaseRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[this.coreId];
        // this.GetBaseAttr(corebaseRow.Attr1);
        // this.GetBaseAttr(corebaseRow.Attr2);
        this.InitCoreData();
        this.InitCoreIntroduce();
        this.InitCoreSkill();
        this.InitUpCoreCost();
        this.InitUpgradeButton();
        this.InitUpgradeBonus();
        this.ShowAttr();
    }
    //初始化各个动态表和动态属性
    InitCoreData(): void {
        this.coreLevel = GM.player.coreInfo.coreAttr[this.coreId];
        if (!this.coreLevel) {
            this.coreLevel = 1;
            this.node.getChildByPath("bg/btn_buy").active = false;
            this.node.getChildByPath("bg/cost1").active = false;
            this.node.getChildByPath("bg/cost2").active = false;
            this.node.getChildByPath("bg/tipsGroup").active = false;
            this.node.getChildByPath("bg/Line").active = false;
            this.node.getChildByPath("bg/locked").active = true;
            this.node.getChildByPath("bg/ScrollView").getComponent(UITransform).setContentSize(692.428, 650);
            let strLab: Label = this.node.getChildByPath("bg/locked/num").getComponent(Label);
            strLab.string = strLab.string.replace("%d", this.coreRow.NeedLevel.toString());
        }
        this.coreDataRow = excel.Core_CoreLevel[this.coreId + this.coreLevel - 1];
        this.nextCoreDataRow = excel.Core_CoreLevel[this.coreId + this.coreLevel];//可能为空
    }
    //获取初始属性
    // GetBaseAttr(attr: number[][]): void {
    //     for (let i = 0; i < attr.length; i++) {
    //         this.baseAttr.set(attr[i][0], attr[i][1]);
    //         this.attrNodes.set(attr[i][0], this.attrNodesParent.children[this.attrNodes.size]);
    //     }
    // }
    ShowAttr(): void {
        //显示属性
        let attr1: number[][] = this.coreDataRow.Attr1;
        let attr2: number[][] = this.coreDataRow.Attr2;
        let nextAttr1: number[][] = null;
        let nextAttr2: number[][] = null

        if (this.nextCoreDataRow) {
            //存在下一级
            nextAttr1 = this.nextCoreDataRow.Attr1;
            nextAttr2 = this.nextCoreDataRow.Attr2;
        }
        if (attr1.length == 0) {
            let i = 2;
            let coreDataRow = excel.Core_CoreLevel[this.coreId + this.coreLevel - i];
            while (coreDataRow != null) {
                attr1 = coreDataRow.Attr1;
                attr2 = coreDataRow.Attr2;
                if (attr1.length != null) {
                    break;
                }
                ++i;
                coreDataRow = excel.Core_CoreLevel[this.coreId + this.coreLevel - i];
            }
        }
        let childPos: number = 0;
        for (let i = 0; i < attr1.length; ++i, ++childPos) {
            let curAttrId = attr1[i][0];
            let attrNode: Node = this.attrNodesParent.children[childPos];
            let attrName = excel.Attr_Attr[curAttrId].name;
            attrNode.getChildByName("name").getComponent(Label).string = attrName;
            attrNode.getChildByName("attribute").getComponent(Label).string = attr1[i][1].toString();
            if (nextAttr1) {
                //存在下一级属性
                let add: number = nextAttr1[i][1] - attr1[i][1];
                if (add) {
                    //增加了
                    if (add > 0) {
                        attrNode.getChildByPath("change").getComponent(Label).string = `+${add}`;
                    } else {
                        attrNode.getChildByPath("change").getComponent(Label).string = `${add}`;

                    }
                    attrNode.getChildByPath("change").getComponent(Label).string = `+${nextAttr1[i][1] - attr1[i][1]}`;
                    attrNode.getChildByPath("change").active = true;
                    continue;
                }
                attrNode.getChildByPath("change").active = false;
            } else {
                attrNode.getChildByPath("change").active = false;
            }

        }
        childPos = 2;
        for (let i = 0; i < attr2.length; ++i, ++childPos) {
            let curAttrId = attr2[i][0];
            let attrNode: Node = this.attrNodesParent.children[childPos];
            let attrName = excel.Attr_Attr[curAttrId].name;
            attrNode.getChildByName("name").getComponent(Label).string = attrName;
            attrNode.getChildByName("attribute").getComponent(Label).string = attr2[i][1].toString();
            if (nextAttr2) {
                //存在下一级属性
                let add: number = nextAttr1[i][1] - attr1[i][1];
                if (add) {
                    //增加了
                    attrNode.getChildByPath("change").getComponent(Label).string = `+${nextAttr1[i][1] - attr1[i][1]}`;
                    continue;
                }
                attrNode.getChildByPath("change").active = false;
            }
        }

    }
    //核心信息初始化
    InitCoreIntroduce(): void {
        this.SetCoreName();
        this.SetCoreLevel();
        this.SetCoreIntroduct();
    }
    //设置核心名称
    SetCoreName(): void {
        let coreName: Label = this.coreNode.getChildByName("name").getComponent(Label);
        // coreName.string = coreName.string.replace("%d", this.coreRow.Name);
        coreName.string = this.coreRow.Name;
    }
    //设置核心等级
    SetCoreLevel(): void {
        let levelNode: Label = this.coreNode.getChildByName("level").getComponent(Label);
        if (!this.levelString) {
            this.levelString = levelNode.string;
        }
        levelNode.string = this.levelString.replace("%d", this.coreLevel.toString());
    }
    //设置核心介绍
    SetCoreIntroduct(): void {
        let introductNode: Label = this.coreNode.getChildByName("introduce").getComponent(Label);
        // introductNode.string = introductNode.string.replace("%d", this.coreRow.Detail);
        introductNode.string = this.coreRow.Detail;
    }
    //技能解锁初始化
    InitCoreSkill(): void {
        let pos = 0;
        let coreId: number = this.coreId;
        let coreSkillRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId];
        //当不存在可迭代的等级时结束
        while (coreSkillRow) {
            if (coreSkillRow.EffectDesc1) {
                let tempNode: Node = this.skillSet.children[pos];
                if (!tempNode) {
                    tempNode = instantiate(this.skillChildNode);
                    tempNode.setParent(this.skillSet)
                }
                this.SkillLevel(coreSkillRow, tempNode);
                //分为有按钮和没按钮
                // if (coreSkillRow.EffectShow[0] == 1) {
                //      this.SkillShowofButton(coreSkillRow, tempNode);
                //  }
                // if (coreSkillRow.EffectShow[0] == 2) {
                this.NormalSkillshow(coreSkillRow, tempNode);
                //  }
                this.UnlockOrNot(coreSkillRow, tempNode);
                ++pos;
            }
            coreSkillRow = excel.Core_CoreLevel[++coreId];
        }
    }
    //设置技能等级
    SkillLevel(skillRow: excel.ICore_CoreLevelRow, tempNode: Node): void {
        let skillLevelLabel: Label = tempNode.getChildByName("level").getComponent(Label);
        if (!this.skillLevelString) {
            this.skillLevelString = skillLevelLabel.string;
        }
        skillLevelLabel.string = this.skillLevelString.replace("%d", skillRow.Level.toString());
    }
    //带有按钮的技能展示
    SkillShowofButton(skillRow: excel.ICore_CoreLevelRow, tempNode: Node): void {
        let buttonTextNode: Node = tempNode.getChildByName("text1");
        let skillText1: Label = buttonTextNode.getChildByName("Label1").getComponent(Label);
        let skillText2Node: Node = buttonTextNode.getChildByName("Label2");
        let skillText2: Label = buttonTextNode.getChildByName("Label2").getComponent(Label);
        let skillText3: Label = buttonTextNode.getChildByName("Label3").getComponent(Label);
        // skillText1.string = skillText1.string.replace("%d", skillRow.EffectDesc1 ? skillRow.EffectDesc1 : "");
        // skillText2.string = skillText2.string.replace("%d", skillRow.EffectName);
        // skillText3.string = skillText3.string.replace("%d", skillRow.EffectDesc2 ? skillRow.EffectDesc2 : "");
        skillText1.string = skillRow.EffectDesc1 ? skillRow.EffectDesc1 : "";
        skillText2.string = skillRow.EffectName;
        skillText3.string = skillRow.EffectDesc2 ? skillRow.EffectDesc2 : "";
        skillText2Node.on(Button.EventType.CLICK, () => {
            //技能详情
            // GM.UIMgr.Open(UIEnum.UICoreDetail);
        })
    }
    //普通技能效果展示
    NormalSkillshow(skillRow: excel.ICore_CoreLevelRow, tempNode: Node): void {
        let buttonTextNode: Node = tempNode.getChildByName("text1");
        let normalTextNode: Node = tempNode.getChildByName("text2");
        buttonTextNode.active = false;
        normalTextNode.active = true;
        let skillText: Label = normalTextNode.getComponent(Label);
        // skillText.string = skillText.string.replace("%d", skillRow.EffectDesc1);
        skillText.string = skillRow.EffectDesc1;
    }
    //是否解锁对应技能
    UnlockOrNot(skillRow: excel.ICore_CoreLevelRow, tempNode: Node): void {
        let maskNode = tempNode.getChildByName("zhezhao");
        let bg: Node = tempNode.getChildByPath("bg");
        if (skillRow.Level > this.coreLevel) {
            maskNode.active = true;
            //   bg.active = false;
        }
        //   this.GetUpCoreAttr(skillRow);
        this.maskNodeNumber[skillRow.Level] = { maskNode: maskNode, bgNode: bg };//保存遮罩，在升级的时候去取消
    }
    //获取升级属性
    // GetUpCoreAttr(skillRow: excel.ICore_CoreLevelRow): void {
    //     if (skillRow.UnlockEffect) {
    //         let attrs: number[][] = skillRow.UnlockEffect;
    //         for (let i = 0; i < attrs.length; i++) {
    //             let curAttrId: number = attrs[i][0];
    //             let newAttr: number = this.baseAttr.get(attrs[i][0]) + attrs[i][1];
    //             this.baseAttr.set(curAttrId, newAttr);
    //             let attrNode: Node = this.attrNodes.get(curAttrId);
    //             attrNode.getChildByName("attribute").getComponent(Label).string = newAttr.toString();
    //         }
    //     }
    // }
    //核心升级花费初始化
    InitUpCoreCost(): void {
        if (!this.nextCoreDataRow) {
            //已经满级
            this.costNode1.active = false;
            this.costNode2.active = false;
            return;
        }
        this.SetCostLabel(this.costNode1, 0);
        this.SetCostLabel(this.costNode2, 1);
    }
    //设置花费字符
    SetCostLabel(costNode: Node, index: number): void {
        let haveLabel: Label = costNode.getChildByName("num1").getComponent(Label);
        let needCostLabel: Label = costNode.getChildByName("num2").getComponent(Label);
        let costId: number = this.coreDataRow.LevelCost[index][0];
        let cost: number = this.coreDataRow.LevelCost[index][1];
        let icon = costNode.getChildByName("item").getComponent(Sprite);
        Utils.setSpriteFrame(icon, excel.Item_item[costId].Icon, SpriteType.icon)
        icon.node.off(Node.EventType.TOUCH_END)
        icon.node.on(Node.EventType.TOUCH_END, () => {
            let itemNum = GM.player.bagMap.Get(costId).itemNum
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: costId,
                num: itemNum,
            } as any);
        }, this)
        let haveGood: number = GM.player.bagMap[costId] ? GM.player.bagMap[costId].itemNum : 0;
        // let haveItem: number =
        // haveLabel.string = haveLabel.string.replace("%d", haveGood.toString());
        if (!this.needCostString) {
            this.needCostString = needCostLabel.string;
        }
        needCostLabel.string = this.needCostString.replace("%d", cost.toString());
        haveLabel.string = haveGood.toString();
        //消耗够和消耗不够
        if (haveGood < cost) {
            haveLabel.color = color("#D05F5F");
            //货币不足
            this.lackOfMatrial = true;
            return;
        }
        haveLabel.color = color("#6C7D8C");
    }
    //升级按钮初始化
    InitUpgradeButton(): void {
        if (!this.nextCoreDataRow) {
            //已满级
            this.upButton.off(Button.EventType.CLICK);
            this.upButton.active = false;
            this.fullLevelBtn.active = true;
            return;
        }
        let costIntroduct: Node = this.node.getChildByPath("bg/cost2");
        costIntroduct.on(Button.EventType.CLICK, () => {
            // GM.UIMgr.Open(UIEnum.UIStoreDetails, {
            //     itemId: this.coreDataRow.LevelCost[1][0],
            //     itemCount: 0
            // } as UIDetailUIArg)
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: this.coreDataRow.LevelCost[1][0],
                num: 0,
                showName: false
            } as any);
        })
        this.upButton.on(Button.EventType.CLICK, () => {
            //判断当前货币是否足够
            if (this.lackOfMatrial) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11700, {
                function: 4,
                id: this.coreId,
                num: 0
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.lackOfMatrial = false;//货币状态刷新
                    this.InitCoreData();
                    GM.UIMgr.Open(UIEnum.UICoreLevelUpEffect, { curCoreLevel: this.coreDataRow, curCoreRow: this.coreRow } as any);
                    this.SetCoreLevel();
                    this.InitUpCoreCost();
                    this.InitUpgradeBonus();
                    this.ShowAttr();
                    if (this.maskNodeNumber[this.coreLevel]) {
                        //取消对应遮罩
                        this.maskNodeNumber[this.coreLevel].maskNode.active = false;
                        this.maskNodeNumber[this.coreLevel].bgNode.active = true;
                    }
                    if (!this.nextCoreDataRow) {
                        //已满级
                        this.upButton.off(Button.EventType.CLICK);
                        this.upButton.active = false;
                        this.fullLevelBtn.active = true;
                    }
                }
            }, this)
        })
    }
    //升级奖励初始化
    InitUpgradeBonus(): void {
        if (!this.nextCoreDataRow) {
            this.coreNode.getChildByName("tipsGroup").active = false;
            //已满级
            return;
        }
        let CriticalDamage: number = 0
        if (this.coreDataRow.CriticalDamage[0]) {
            CriticalDamage = this.coreDataRow.CriticalDamage[0].length > 0 ? this.coreDataRow.CriticalDamage[0][1] : 0;
        }
        let nextCriticalDamage: number = 0;
        if (this.nextCoreDataRow.CriticalDamage[0]) {
            nextCriticalDamage = this.nextCoreDataRow.CriticalDamage[0].length > 0 ? this.nextCoreDataRow.CriticalDamage[0][1] : 0;
        }
        if (!this.bonusString) {
            this.bonusString = this.bonusLabel.string;
        }
        this.bonusLabel.string = this.bonusString.replace("%d", ((nextCriticalDamage - CriticalDamage) / 100).toFixed(1) + '%')
    }
    protected onDestroy(): void {
        if (!GM.GuideMgr.guideMap[10206].state) {
            GM.GuideMgr.setBoot([10206]);
        }
    }
}

