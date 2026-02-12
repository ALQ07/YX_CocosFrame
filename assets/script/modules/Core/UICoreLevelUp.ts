import { _decorator, Button, Color, color, Component, instantiate, Label, Node, random, Size, size, Sprite, UITransform, Vec2 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { GeInfo } from '../../../plugin/FightUtils';
import { GEffectLib } from '../../../plugin/GAS/GASGen/GEffectLib';
import { PlayerCultivateInfo } from './PlayerCultivateInfo';
import { PB_t_GemInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
import { PB_t_GemMap } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemMap';
import { PB_t_OptionMap } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_OptionMap';
import { PB_BaseMap } from '../../../GM/DataMgr/PlayerMgr/PB_BaseMap';
import { UICoreAttrDetailUIArg } from './UICoreAttrDetail';
import { UISkillDescTipUIArg } from '../Equipment/UISkillDescTip';
import { fightUp } from '../LvUpeffect/fightUp';
const { ccclass, property } = _decorator;
@ccclass('UICoreLevelUp')
export class UICoreLevelUp extends Component {
    private coreId: number;
    private coreLevel: number;//核心等级
    private coreRow: excel.ICore_CoreRow;//核心表
    private coreAttr: { [key: number]: number };//核心属性 
    private initialCoreDataRow: excel.ICore_CoreLevelRow;;//初始核心表
    private coreDataRow: excel.ICore_CoreLevelRow;//等级表
    private nextCoreDataRow: excel.ICore_CoreLevelRow;//下一级的等级表
    //保存各个预制体的字符
    private levelString: string = null;
    private skillLevelString: string = null;
    private futureIncreaseString: string = null;
    private bonusString: string = null;
    private needCostString: string = null;
    private maskNodeNumber: { [key: number]: { maskNode: Node, bgNode: Node } } = {};//遮罩数组
    private lackOfMatrial: boolean = false;//判断货币
    //方便捕获动态属性
    private skillAttr: number[][] = [];
    private gemAttr: Map<number, number> = new Map();
    private itemIcon1: Sprite = null;
    private itemIcon2: Sprite = null;
    // private skillAttr2: number[];
    // private skillAttr3: number[];
    // private skillAttr4: number[];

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
    protected onLoad(): void {
        this.coreNode = this.node.getChildByName("bg");
        this.skillAttrSet = this.coreNode.getChildByPath("attribute/attributeGroup");
        this.skillAttrChildNode = instantiate(this.skillAttrSet.children[0]);
        this.skillAttrSet.removeAllChildren();//方便加入点击事件
        this.skillSet = this.coreNode.getChildByPath("ScrollView/view/content");
        this.upButton = this.coreNode.getChildByName("btn_buy");
        this.fullLevelBtn = this.coreNode.getChildByName("limit")
        this.costNode1 = this.coreNode.getChildByName("cost1");
        this.costNode2 = this.coreNode.getChildByName("cost2");
        this.skillChildNode = instantiate(this.skillSet.children[0]);
        this.coreId = this.getComponent(UIComponent).arg.coreId;
        this.coreRow = excel.Core_Core[this.coreId];
        this.initialCoreDataRow = excel.Core_CoreLevel[this.coreId];
        this.bonusLabel = this.coreNode.getChildByPath("tipsGroup/num2").getComponent(Label);
        this.itemIcon1 = this.coreNode.getChildByPath("cost1/item").getComponent(Sprite);
        this.itemIcon2 = this.coreNode.getChildByPath("cost2/item").getComponent(Sprite);
    }
    start() {
        this.CalculateGemAttack();
        this.InitCoreData();
        this.InitCoreIntroduce();
        this.InitCoreSkillAttr();
        this.InitCoreSkill();
        this.InitUpCoreCost();
        this.InitUpgradeButton();
        this.InitUpgradeBonus();
        this.clickEvent()
    }
    //计算宝石额外攻击力
    CalculateGemAttack(): void {
        let optionId: number = GM.player.equipSystem.equip.optionId;
        let optionMap: PB_t_OptionMap = GM.player.equipSystem.optionMap[optionId];
        let gemsMap: PB_BaseMap<PB_t_GemMap> = optionMap.gemMap;
        for (let i = 1; i < 7; ++i) {
            //装备的宝石
            let gems: PB_t_GemMap = gemsMap[i];
            for (let j = 0; j < gems.uniteId.length; ++j) {
                let gemEquipId: number = gems.uniteId[j];
                if (gemEquipId == 0) {
                    //没装备
                    continue;
                }
                let gemInfo: PB_t_GemInfo = GM.player.equipSystem.gemInfo[gemEquipId];
                let gemId: number = gemInfo.gemId;
                let gemTempAttr: number[][] = excel.Gem_Gem[gemId].Gem_Attr;
                for (let i = 0; i < gemTempAttr.length; ++i) {
                    let attrNum: number = this.gemAttr.get(gemTempAttr[i][0]);
                    if (attrNum) {
                        this.gemAttr.set(gemTempAttr[i][0], attrNum + gemTempAttr[i][1]);
                    } else {
                        this.gemAttr.set(gemTempAttr[i][0], gemTempAttr[i][1]);
                    }
                }
            }
        }
    }
    clickEvent() {
        this.itemIcon1.node.on(Node.EventType.TOUCH_END, () => {
            let itemNum = GM.player.bagMap.Get(1002).itemNum
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: 1002,
                num: itemNum,
            } as any);
        }, this)
        this.itemIcon2.node.on(Node.EventType.TOUCH_END, () => {
            let cost: number = this.coreDataRow.LevelCost[1][0];
            let itemNum = GM.player.bagMap.Get(cost).itemNum
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: cost,
                num: itemNum,
            } as any);
        }, this)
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
        //去除额外属性
        this.coreAttr = {};
        for (let i = 0; i < this.coreDataRow.Attr3.length; ++i) {
            this.coreAttr[this.coreDataRow.Attr3[i][0]] = this.coreDataRow.Attr3[i][1];
        }
    }
    //核心信息初始化
    InitCoreIntroduce(): void {
        this.SetCoreName();
        this.SetCoreLevel();
        this.SetCoreIntroduct();
        this.SetIcon();
    }
    //设置图片
    SetIcon(): void {
        let cost: number = this.initialCoreDataRow.LevelCost[1][0];
        Utils.setSpriteFrame(this.node.getChildByPath("bg/icon/Sprite").getComponent(Sprite), this.coreRow.Res, 4)
        Utils.setSpriteFrame(this.itemIcon1, excel.Item_item[1002].Icon, SpriteType.icon)
        Utils.setSpriteFrame(this.itemIcon2, excel.Item_item[cost].Icon, SpriteType.icon)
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
    //技能属性初始化
    InitCoreSkillAttr(): void {
        //存在该属性则初始化
        let count = 0;
        for (let i = 0; i < this.coreDataRow.Attr1.length; ++i) {
            if (this.coreDataRow.Attr1[0]) {
                if (!this.skillAttr[count]) {
                    //没有内层数组时
                    this.skillAttr[count] = [];
                }
                this.AddSkillAttrNode(this.coreDataRow.Attr1[i], this.nextCoreDataRow ? this.nextCoreDataRow.Attr1[i] : null, count, this.initialCoreDataRow.Attr1[i], false);
                ++count;
            }
        }
        for (let i = 0; i < this.coreDataRow.Attr2.length; ++i) {
            if (this.coreDataRow.Attr2[0]) {
                if (!this.skillAttr[count]) {
                    //没有内层数组时
                    this.skillAttr[count] = [];
                }
                this.AddSkillAttrNode(this.coreDataRow.Attr2[i], this.nextCoreDataRow ? this.nextCoreDataRow.Attr2[i] : null, count, this.initialCoreDataRow.Attr2[i], true);
                ++count;
            }
        }
    }
    //计算当前数值属性值
    CountValueAttr(cureAttr: number[], initialAttr: number[], childId: number, updateAttr: boolean = true): number {

        let baseRatio: number = initialAttr[1] / 10000;
        let upgradeRatio: number = cureAttr[1] / 10000 - baseRatio;
        let attrIbutte: number[][] = excel.Attr_Attr[initialAttr[0]].AttrIbutte;
        let allAttr: number = 0;
        let lineAttack: number = 0;
        let gemUpgrade: number = 0;
        if (attrIbutte.length != 0) {
            for (let i = 0; i < attrIbutte[0].length; ++i) {
                let allLineAttack = GM.player.attrMap[attrIbutte[0][0]];
                if (allLineAttack) {
                    lineAttack += allLineAttack.value;
                }
                if (this.coreAttr[attrIbutte[0][0]]) {
                    lineAttack -= this.coreAttr[attrIbutte[0][0]];
                }
            }
            for (let i = 0; i < attrIbutte[1].length; ++i) {
                let tempGemUpgrade = GM.player.attrMap[attrIbutte[1][i]];
                if (tempGemUpgrade) {
                    //存在
                    gemUpgrade += tempGemUpgrade.value;
                }
                if (this.coreAttr[attrIbutte[1][i]]) {
                    gemUpgrade -= this.coreAttr[attrIbutte[1][i]];
                }
            }
            for (let i = 0; i < attrIbutte[2].length; ++i) {
                let tempGemUpgrade = GM.player.attrMap[attrIbutte[2][i]];
                if (tempGemUpgrade) {
                    //存在
                    gemUpgrade -= tempGemUpgrade.value;
                }
                if (this.coreAttr[attrIbutte[2][i]]) {
                    gemUpgrade -= this.coreAttr[attrIbutte[2][i]];
                }
            }
            gemUpgrade = gemUpgrade / 10000;
        }
        if (attrIbutte.length == 0) {
            //公式3
            let beforeNum: number = initialAttr[1];
            let afterNum: number = cureAttr[1];
            let gemAdd: number = this.gemAttr.get(initialAttr[0])
            if (!gemAdd) {
                gemAdd = 0;
            }
            let attr: excel.IAttr_AttrRow = excel.Attr_Attr[initialAttr[0]];
            if (attr.IsTime) {
                beforeNum = beforeNum / attr.IsTime;
                afterNum = afterNum / attr.IsTime;
                gemAdd = gemAdd / attr.IsTime;
            } else {
                beforeNum = attr.valuetype == 1 ? beforeNum : beforeNum / 100;
                afterNum = attr.valuetype == 1 ? afterNum : afterNum / 100;
                gemAdd = attr.valuetype == 1 ? gemAdd : gemAdd / 100;

            }
            //基础属性
            let baseAttr: number = beforeNum;
            //升级属性
            let upgradeAttr: number = afterNum - beforeNum;
            //宝石加成属性
            let gemAttr: number = gemAdd;
            if (updateAttr) {
                this.skillAttr[childId][0] = Number(baseAttr.toFixed(1));
                this.skillAttr[childId][1] = Number(upgradeAttr.toFixed(1));
                this.skillAttr[childId][2] = Number(gemAttr.toFixed(1));
            }
            allAttr = baseAttr + upgradeAttr + gemAttr;
        }
        else if (attrIbutte[0].length) {
            //公式1
            let gemAttack: number = this.gemAttr.get(102);
            if (!gemAttack) {
                gemAttack = 0;
            }
            let attack: number = 0;
            let allattack = GM.player.attrMap[102];
            if (allattack) {
                attack = allattack.value;
            }
            //基础属性
            let baseAttr: number = (attack + lineAttack - gemAttack) * baseRatio;
            //升级属性
            let upgradeAttr: number = (attack + lineAttack) * upgradeRatio;
            //宝石加成属性
            let gemAttr: number = (attack + lineAttack) * baseRatio * gemUpgrade + gemAttack * baseRatio;
            if (updateAttr) {
                this.skillAttr[childId][0] = Number(baseAttr.toFixed(1));
                this.skillAttr[childId][1] = Number(upgradeAttr.toFixed(1));
                this.skillAttr[childId][2] = Number(gemAttr.toFixed(1));

            }
            allAttr = baseAttr + upgradeAttr + gemAttr;
        } else if (attrIbutte.length) {
            //公式2
            let beforeNum: number = initialAttr[1];
            let afterNum: number = cureAttr[1];
            let attr: excel.IAttr_AttrRow = excel.Attr_Attr[initialAttr[0]];
            if (attr.IsTime) {
                beforeNum = beforeNum / attr.IsTime;
                afterNum = afterNum / attr.IsTime;
            } else {
                beforeNum = attr.valuetype == 1 ? beforeNum : beforeNum / 100;
                afterNum = attr.valuetype == 1 ? afterNum : afterNum / 100;

            }
            //基础属性
            let baseAttr: number = beforeNum;
            //升级属性
            let upgradeAttr: number = afterNum - beforeNum;
            //宝石加成属性
            let gemBaseAttr: number = 0
            for (let i = 0; i < attrIbutte[2].length; ++i) {
                let tempGemUpgrade = excel.Attr_Attr[attrIbutte[2][i]];
                if (tempGemUpgrade) {
                    //存在
                    let tempBase: number = tempGemUpgrade.Default;
                    if (tempGemUpgrade.IsTime) {
                        tempBase = tempBase / tempGemUpgrade.IsTime;
                    } else {
                        tempBase = tempGemUpgrade.valuetype == 1 ? tempBase : tempBase / 10000;

                    }
                    if (tempGemUpgrade.AddValue) {
                        gemUpgrade *= tempGemUpgrade.AddValue;
                    }
                    gemBaseAttr += tempBase;
                }
            }
            for (let i = 0; i < attrIbutte[1].length; ++i) {
                let tempGemUpgrade = excel.Attr_Attr[attrIbutte[1][i]];
                if (tempGemUpgrade) {
                    //存在
                    let tempBase: number = tempGemUpgrade.Default;
                    if (tempGemUpgrade.IsTime) {
                        tempBase = tempBase / tempGemUpgrade.IsTime;
                    } else {
                        tempBase = tempGemUpgrade.valuetype == 1 ? tempBase : tempBase / 10000;

                    }
                    if (tempGemUpgrade.AddValue) {
                        gemUpgrade *= tempGemUpgrade.AddValue;
                    }
                    gemBaseAttr += tempBase;
                }
            }
            let gemAttr: number = gemUpgrade * beforeNum - gemBaseAttr * beforeNum;
            if (updateAttr) {
                this.skillAttr[childId][0] = Number(baseAttr.toFixed(1));
                this.skillAttr[childId][1] = Number(upgradeAttr.toFixed(1));
                this.skillAttr[childId][2] = Number(gemAttr.toFixed(1));

            }
            allAttr = baseAttr + upgradeAttr + gemAttr;
        }
        return Number(allAttr.toFixed(1));
    }
    //增加该技能属性的节点
    AddSkillAttrNode(skillAttr: number[], nextSkillAttr: number[], childId: number, initialAttr: number[], round: boolean = false): void {
        let tempNode: Node = this.skillAttrSet.children[childId];
        if (!tempNode) {
            tempNode = instantiate(this.skillAttrChildNode);
            tempNode.setParent(this.skillAttrSet)
            tempNode.on(Button.EventType.CLICK, () => {
                let dynamicCurAttr: number[];
                //动态捕获
                switch (childId) {
                    case 0:
                        dynamicCurAttr = this.skillAttr[0];
                        break;
                    case 1:
                        dynamicCurAttr = this.skillAttr[1];
                        break;
                    case 2:
                        dynamicCurAttr = this.skillAttr[2];
                        break;
                    case 3:
                        dynamicCurAttr = this.skillAttr[3];
                        break;
                }
                GM.UIMgr.Open(UIEnum.UICoreAttrDetail, {
                    skillAttr: dynamicCurAttr
                } as UICoreAttrDetailUIArg)
            })
        }
        //属性名称
        let attrName: Label = tempNode.getChildByName("name").getComponent(Label);

        let attr: excel.IAttr_AttrRow = excel.Attr_Attr[skillAttr[0]];
        // let replaceValue: string = "";
        // if (attr.IsTime) {
        //     replaceValue = (skillAttr[1] / 1000).toString();
        // } else {
        //     replaceValue = attr.valuetype == 1 ? skillAttr[1].toString() : skillAttr[1] / 100 + '%';
        // }

        attrName.string = attr.name;
        //属性值

        let curValue = this.CountValueAttr(skillAttr, initialAttr, childId);
        let attrData: Label = tempNode.getChildByName("attribute").getComponent(Label);
        if (round) {
            attrData.string = curValue.toFixed(1);
        } else {
            attrData.string = curValue.toFixed(0);
        }
        let futureIncreaseNode: Node = tempNode.getChildByName("change");
        if (nextSkillAttr) {
            let nextValue = this.CountValueAttr(nextSkillAttr, initialAttr, childId, false);
            let change: number = nextValue - curValue;
            if (change) {
                // if (attr.IsTime) {
                //     change = change / 1000;
                // } else {
                //     change = attr.valuetype == 1 ? change : change / 100;
                // }
                //存在变化才显示
                futureIncreaseNode.active = true;
                let futureIncreaseLabel: Label = futureIncreaseNode.getComponent(Label);
                if (change < 0) {
                    futureIncreaseLabel.string = change.toFixed(1);
                    return;
                }
                if (!this.futureIncreaseString) {
                    this.futureIncreaseString = futureIncreaseLabel.string;
                }
                if (round) {
                    futureIncreaseLabel.string = this.futureIncreaseString.replace("%d", change.toFixed(1));
                } else {
                    futureIncreaseLabel.string = this.futureIncreaseString.replace("%d", change.toFixed(0));

                }
                return;
            }
        }
        futureIncreaseNode.active = false;;
    }
    //技能解锁初始化
    InitCoreSkill(): void {
        let pos = 0;
        let coreId: number = this.coreId;
        let coreSkillRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[coreId];
        //当不存在可迭代的等级时结束
        while (coreSkillRow) {
            if (coreSkillRow.EffectShow.length > 0) {
                let tempNode: Node = this.skillSet.children[pos];
                if (!tempNode) {
                    tempNode = instantiate(this.skillChildNode);
                    tempNode.setParent(this.skillSet)
                }
                this.SkillLevel(coreSkillRow, tempNode);
                //分为有按钮和没按钮
                if (coreSkillRow.EffectShow[0] == 1) {
                    this.SkillShowofButton(coreSkillRow, tempNode);
                }
                if (coreSkillRow.EffectShow[0] == 2) {
                    this.NormalSkillshow(coreSkillRow, tempNode);
                }
                this.UnlockOrNot(coreSkillRow, tempNode);
                ++pos;
            }
            coreSkillRow = excel.Core_CoreLevel[++coreId];
        }
    }
    //设置技能等级
    SkillLevel(skillRow: excel.ICore_CoreLevelRow, tempNode: Node): void {
        let skillLevelLabel: Label = tempNode.getChildByPath("di/level").getComponent(Label);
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
        let actionCard: excel.IActionCard_BuildRow = excel.ActionCard_Build[skillRow.UnlockEffect[0][1]];
        skillText2.string = skillRow.EffectName.replace("%s", actionCard.SkillName);
        skillText3.string = skillRow.EffectDesc2 ? skillRow.EffectDesc2 : "";
        skillText2Node.on(Button.EventType.CLICK, () => {
            //技能详情
            //GM.UIMgr.Open(UIEnum.UICoreDetail, { skillName: actionCard.SkillName, skillIcon: this.coreRow.Res, skillDetail: actionCard.SkillDesc1 } as any);
            GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: this.coreId, level: skillRow.Level } as UISkillDescTipUIArg)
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
        let bg: Node = tempNode.getChildByPath("di/bg");
        if (skillRow.Level > this.coreLevel) {
            maskNode.active = true;
            // bg.active = false;
        }
        this.maskNodeNumber[skillRow.Level] = { maskNode: maskNode, bgNode: bg };//保存遮罩，在升级的时候去取消
    }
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
        let haveGood: number = GM.player.bagMap[costId] ? GM.player.bagMap[costId].itemNum : 0;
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
            fightUp.title = "升级成功";
            GM.Network.SendMsg(11700, {
                function: 4,
                id: this.coreId,
                num: 0
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.lackOfMatrial = false;//货币状态刷新
                    this.InitCoreData();
                    this.SetCoreLevel();
                    this.InitCoreSkillAttr();
                    this.InitUpCoreCost();
                    this.InitUpgradeBonus();
                    this.AddGeInfo();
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
    //增加到gas数组
    AddGeInfo(): void {
        let effect: number[][] = this.coreDataRow.UnlockEffect;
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
                        PlayerCultivateInfo.AddStartGeInfo(geInfo);
                    } else {
                        PlayerCultivateInfo.AddstaticGeInfo(geInfo);
                    }
                }
            }
        }
    }
}

