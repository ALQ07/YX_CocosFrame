import { _decorator, Button, color, Component, instantiate, Label, Node, UITransform, Vec2, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { Goods } from '../Common/Item/Goods';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;
export interface UIPlayerSkinUpUIArg extends UIArg {
    //核心皮肤id
    skinId: number;
    //成功回调
    callBack: () => void;
}
@ccclass('PlayerSkinUp')
export class PlayerSkinUp extends Component {
    private SkinId: number;
    private curSkinId: number;
    private materialEnough: boolean = true;
    private callBack: () => void;
    //节点
    closeBtn: Node;
    private skinName: Label;
    private coreUpgradeNode: Node;
    private upgradeBtn: Node;
    private maxGradeBtn: Node;
    private leftStar: Node;
    private rightStar: Node;
    private iconLevelString: string = null;
    private leftIcon: Node;
    private leftIconLevel: Label;
    private rightIcon: Node;
    private rightIconLevel: Label;
    // private leftAttrSet: Node;
    // private leftAttr: Label;
    // private rightAttrSet: Node;
    private attrPar: Node;
    // private rightAttr: Label;
    private haveLabel1: Label;
    private costLabel1: Label;
    private haveLabel2: Label;
    private costLabel2: Label;
    protected onLoad(): void {
        this.SkinId = this.getComponent(UIComponent).arg.skinId;
        this.callBack = this.getComponent(UIComponent).arg.callBack;
        this.curSkinId = this.getComponent(UIComponent).arg.curSkinId;
        // this.coreUpgradeNode = this.node.getChildByPath("image/content");
        this.upgradeBtn = this.node.getChildByPath("bg/btn_modified");
        this.maxGradeBtn = this.node.getChildByPath("bg/btn_modified/rd_maxLabel")
        this.leftStar = this.node.getChildByPath("bg/effect/rd_upStar/rd_layout/rd_starsL");
        this.rightStar = this.node.getChildByPath("bg/effect/rd_upStar/rd_layout/rd_starsR");
        this.leftIcon = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_skill/rd_skill_L");
        this.leftIconLevel = this.leftIcon.getChildByName("rd_lv").getComponent(Label);
        this.rightIcon = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_skill/rd_skill_R");
        this.rightIconLevel = this.rightIcon.getChildByName("rd_lv").getComponent(Label);
        this.iconLevelString = this.rightIconLevel.string;
        // this.leftAttrSet = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/attrup/attr_l");
        // this.leftAttr = this.leftAttrSet.getChildByName("num").getComponent(Label);
        // this.rightAttrSet = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/attrup/attr_r");
        // this.rightAttr = this.rightAttrSet.getChildByName("num").getComponent(Label);
        this.attrPar = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_attr");
        this.closeBtn = this.node.getChildByPath("bg/title/btn_close");
        this.skinName = this.node.getChildByPath("bg/skin_icon/rd_goods/Name").getComponent(Label);
        this.haveLabel1 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_L/layout/rd_cost/rd_num/rd_label_1").getComponent(Label);
        this.costLabel1 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_L/layout/rd_cost/rd_num/rd_label_2").getComponent(Label);
        this.haveLabel2 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_R/layout/rd_cost/rd_num/rd_label_1").getComponent(Label);
        this.costLabel2 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_R/layout/rd_cost/rd_num/rd_label_2").getComponent(Label);
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node); }, this)
    }
    start() {
        this.IninUpgradeData();
        this.InitFixedStyle();
        this.InitAllButton();
    }
    //初始化升级相关数据
    IninUpgradeData(): void {
        let newSkinId = GM.player.characterSkin.skin[this.node.getComponent(UIComponent).arg.curSkinId];
        let level: number = excel.Skin_SkinLevel[newSkinId].Stage;
        let curSkinLevelRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[newSkinId];
        let nextcurSkinLevelRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[newSkinId + 1];
        let curAttr = []
        let nextAttr = []
        curAttr.push(curSkinLevelRow.BaseAttr[0])
        if (!nextcurSkinLevelRow) {
            this.setArrt(curAttr, false, null)
            this.leftStar.active = false;
            this.node.getChildByPath("bg/effect/rd_upStar/rd_layout/to").active = false;
            this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_skill/to").active = false;
            this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_attr/attr-1/to").active = false;
            this.upgradeBtn.active = false;
            this.maxGradeBtn.active = true;
            this.rightIcon.active = false;
            this.leftIcon.setPosition(new Vec3(0, 0, 0))
            this.SetAllStar(level, false);
            this.SetLevel(level, false)
            this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost").active = false;
            return;
        } else {
            nextAttr.push(nextcurSkinLevelRow.BaseAttr[0])
            this.SetAllStar(level, true);
            this.SetLevel(level, true)
            this.setArrt(curAttr, true, nextAttr)
        }
        let costId1: number = curSkinLevelRow.Cost[0][0];
        let costId2: number = curSkinLevelRow.CostReplace[0][0];
        let cost1: number = curSkinLevelRow.Cost[0][1];
        let cost2: number = curSkinLevelRow.CostReplace[0][1];
        this.SetCost(costId1, costId2, cost1, cost2);
    }
    //设定固定样式
    InitFixedStyle(): void {
        // let skinLevelRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.SkinId + 1];
        // let attrName: string = excel.Attr_Attr[skinLevelRow.BaseAttr[0][0]].name;
        // // this.leftAttrSet.getComponent(Label).string = attrName;
        //道具图片
        let skinId = this.node.getComponent(UIComponent).arg.curSkinId;
        let newCfg = Object.values(excel.Skin_SkinLevel).filter(item => item.Skin_id == skinId)
        this.skinName.string = excel.Skin_Skin[this.curSkinId].SkinName;
        this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_L/layout/rd_cost/rd_Goods").getComponent(Goods).init(newCfg[1].Cost[0][0], { showInfoNum: newCfg[1].Cost[0][1], num: false });
        this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_cost/rd_cost_R/layout/rd_cost/rd_Goods").getComponent(Goods).init(newCfg[1].CostReplace[0][0], { showInfoNum: newCfg[1].CostReplace[0][1], num: false });

    }
    //设置星级
    SetAllStar(level: number, showNext: boolean): void {
        this.SetStar(this.leftStar, level);
        this.rightStar.active = showNext
        if (showNext) {
            this.SetStar(this.rightStar, level + 1);
        }
    }
    //设置等级
    SetLevel(level: number, showNext: boolean): void {
        this.leftIconLevel.string = 'Lv.' + (level.toString());
        let skinCfg = excel.Skin_Skin[this.curSkinId];
        // let coreCfg = excel.Core_Core[coreSkinCfg.SkillID];
        let icon1 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_skill/rd_skill_L/rd_icon")
        Utils.setSpriteFrame(icon1, skinCfg.SkillIconRes, SpriteType.playerSkillSkin);
        if (showNext) {
            let icon2 = this.node.getChildByPath("bg/effect/rd_starEffect/layout/rd_skill/rd_skill_R/rd_icon")
            Utils.setSpriteFrame(icon2, skinCfg.SkillIconRes, SpriteType.playerSkillSkin);
            this.rightIconLevel.string = 'Lv.' + (level + 1).toString();
        }
        this.rightIconLevel.node.active = showNext
    }
    //设置属性
    setArrt(attr: number[], next: boolean, nextAttr: number[]): void {
        let temp = null
        let child = this.attrPar.children
        child.forEach(element => {
            element.active = false
        });
        for (let index = 0; index < attr.length; index++) {
            temp = child[index]
            if (!temp) {
                temp = instantiate(child[0])
                this.attrPar.addChild(temp)
            }
            temp.active = true
            temp.getChildByPath('rd_layout/rd_name').getComponent(Label).string = excel.Attr_Attr[attr[index][0]].name;
            temp.getChildByPath('rd_layout/rd_value').getComponent(Label).string = (attr[index][1] / 100).toString() + '%';
            temp.getChildByPath('to').active = next;
            temp.getChildByPath('rd_num').active = next;
            if (next) {
                temp.getChildByPath('rd_num').getComponent(Label).string = (nextAttr[index][1] / 100).toString() + '%';
            } else {
                let layout = temp.getChildByPath('rd_layout')
                layout.getComponent(UITransform).anchorPoint = new Vec2(0.5, 0.5);
                layout.setPosition(0, 0, 0);
            }
        }

    }
    //设置花费
    SetCost(costId1: number, costId2: number, cost1: number, cost2: number) {
        let haveCount1: number = GM.player.bagMap[costId1] ? GM.player.bagMap[costId1].itemNum : 0;
        let haveCount2: number = GM.player.bagMap[costId2] ? GM.player.bagMap[costId2].itemNum : 0;
        this.haveLabel1.string = haveCount1.toString();
        this.haveLabel2.string = haveCount2.toString();
        this.costLabel1.string = '/' + cost1.toString();
        this.costLabel2.string = '/' + cost2.toString();
        //判断材料是否足够
        let flag1 = true;
        let flag2 = true;
        if (haveCount1 < cost1) {
            //材料不够
            this.haveLabel1.color = color(255, 0, 0);
            flag1 = false;
        }
        else {
            //材料足够
            this.haveLabel1.color = color(0, 255, 127);;
        }
        if (haveCount2 < cost2) {
            //材料不够
            this.haveLabel2.color = color(255, 0, 0);
            flag2 = false;
        }
        else {
            //材料足够
            this.haveLabel2.color = color(0, 255, 127);;
        }
        this.materialEnough = flag1 || flag2;
    }
    //设置星级
    SetStar(starNode: Node, level: number): void {
        for (let i = 1; i <= 5; ++i) {
            let tempNode: Node = starNode.getChildByPath("Node_" + i.toString() + "/star");
            if (i <= level) {
                tempNode.active = true;
                continue;
            }
            tempNode.active = false;
        }
    }
    InitAllButton(): void {
        // this.SetClostButton();
        this.SetUpgradeButton();
    }
    SetClostButton(): void {
        let closeBtn: Node = this.node.getChildByName("clostBtn");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    SetUpgradeButton(): void {
        this.upgradeBtn.on(Button.EventType.CLICK, () => {
            if (this.materialEnough) {
                //材料足够
                let level: number = GM.player.characterSkin.skin[this.curSkinId];
                GM.Network.SendMsg(14301, {
                    id: level,
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                            itemId: this.SkinId,
                            lastChangeId: this.SkinId + level,
                            curChangeId: this.SkinId + level + 1,
                            pageIndex: SuccessPageIndex.playerSkin,
                        } as UIGreatItemRiseSuccessUIarg)
                        //刷新状态
                        this.materialEnough = true;
                        this.IninUpgradeData();
                        if (this.callBack) {
                            this.callBack();
                        }
                    }
                }, this)
            }
        })
    }
}


