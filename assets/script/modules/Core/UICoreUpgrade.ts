import { _decorator, Button, color, Component, Label, Node, UITransform, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { Goods } from '../Common/Item/Goods';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
const { ccclass, property } = _decorator;
export interface UICoreUPUIarg extends UIArg {
    //核心皮肤id
    skinId: number;
    //成功回调
    callBack: () => void;
}
@ccclass('UICoreUpgrade')
export class UICoreUpgrade extends Component {
    private SkinId: number;
    private materialEnough: boolean = true;
    private callBack: () => void;
    //节点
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
    private leftAttrSet: Node;
    private leftAttr: Label;
    private rightAttrSet: Node;
    private rightAttr: Label;
    private haveLabel1: Label;
    private costLabel1: Label;
    private haveLabel2: Label;
    private costLabel2: Label;
    protected onLoad(): void {
        this.SkinId = this.getComponent(UIComponent).arg.skinId;
        this.callBack = this.getComponent(UIComponent).arg.callBack;
        this.coreUpgradeNode = this.node.getChildByPath("image/content");
        this.upgradeBtn = this.node.getChildByName("btn_gaizhuang");
        this.maxGradeBtn = this.node.getChildByName("maxNode")
        this.leftStar = this.coreUpgradeNode.getChildByPath("upstar/starsL");
        this.rightStar = this.coreUpgradeNode.getChildByPath("upstar/starsR");
        this.leftIcon = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/iconup/icon_b");
        this.leftIconLevel = this.leftIcon.getChildByName("level").getComponent(Label);
        this.rightIcon = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/iconup/icon_f");
        this.rightIconLevel = this.rightIcon.getChildByName("level").getComponent(Label);
        this.iconLevelString = this.rightIconLevel.string;
        this.leftAttrSet = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/attrup/attr_l");
        this.leftAttr = this.leftAttrSet.getChildByName("num").getComponent(Label);
        this.rightAttrSet = this.coreUpgradeNode.getChildByPath("upstar/attrsCode/attrup/attr_r");
        this.rightAttr = this.rightAttrSet.getChildByName("num").getComponent(Label);
        this.haveLabel1 = this.coreUpgradeNode.getChildByPath("consume/costLabel/Label1").getComponent(Label);
        this.costLabel1 = this.coreUpgradeNode.getChildByPath("consume/costLabel/Label2").getComponent(Label);
        this.haveLabel2 = this.coreUpgradeNode.getChildByPath("consume/costLabel2/Label3").getComponent(Label);
        this.costLabel2 = this.coreUpgradeNode.getChildByPath("consume/costLabel2/Label4").getComponent(Label);
    }
    start() {
        this.IninUpgradeData();
        this.InitFixedStyle();
        this.InitAllButton();
    }
    //初始化升级相关数据
    IninUpgradeData(): void {
        let level: number = GM.player.coreInfo.coreSkin[this.SkinId];
        let curSkinLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.SkinId + level];
        let nextcurSkinLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.SkinId + level + 1];
        if (!nextcurSkinLevelRow) {
            //满级,显示不同，将组件放在中心
            //星级删除箭头和左边的节点
            this.leftStar.active = false;
            this.coreUpgradeNode.getChildByPath("upstar/to").active = false;
            this.rightStar.setPosition(new Vec3(0, this.rightStar.getPosition().y, this.rightStar.getPosition().z));
            //技能图片，等级删除箭头和左边的节点,将右节点置中间
            this.leftIcon.active = false;
            this.coreUpgradeNode.getChildByPath("upstar/attrsCode/iconup/to").active = false;
            this.rightIcon.setPosition(new Vec3(0, this.rightIcon.getPosition().y, this.rightIcon.getPosition().z));
            //属性删除箭头和右边的节点
            this.rightAttrSet.active = false;
            this.coreUpgradeNode.getChildByPath("upstar/attrsCode/attrup/to").active = false;
            this.leftAttrSet.setPosition(new Vec3(-(0 + this.leftAttrSet.getComponent(UITransform).contentSize.x / 2), this.leftAttrSet.getPosition().y, this.leftAttrSet.getPosition().z));
            this.leftAttr.string = (curSkinLevelRow.BaseAttr[0][1] / 100).toString() + '%';
            this.upgradeBtn.active = false;
            this.maxGradeBtn.active = true;
            //隐藏花费
            // let costId1: number = curSkinLevelRow.Cost[0][0];
            // let costId2: number = curSkinLevelRow.CostReplace[0][0];
            // let cost1: number = curSkinLevelRow.Cost[0][1];
            // let cost2: number = curSkinLevelRow.CostReplace[0][1];
            // this.SetCost(costId1, costId2, cost1, cost2);
            this.coreUpgradeNode.getChildByPath("consume").active = false;
            return;
        }
        this.SetAllStar(level);
        //设置等级
        this.SetLevel(level);
        //设置属性
        this.SetAttr(curSkinLevelRow.BaseAttr[0][1], nextcurSkinLevelRow.BaseAttr[0][1]);
        //设置花费
        let costId1: number = curSkinLevelRow.Cost[0][0];
        let costId2: number = curSkinLevelRow.CostReplace[0][0];
        let cost1: number = curSkinLevelRow.Cost[0][1];
        let cost2: number = curSkinLevelRow.CostReplace[0][1];
        this.SetCost(costId1, costId2, cost1, cost2);
    }
    //设定固定样式
    InitFixedStyle(): void {
        let skinLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.SkinId + 1];
        let attrName: string = excel.Attr_Attr[skinLevelRow.BaseAttr[0][0]].name;
        this.leftAttrSet.getComponent(Label).string = attrName;
        this.rightAttrSet.getComponent(Label).string = attrName;
        //道具图片
        this.coreUpgradeNode.getChildByPath("consume/GoodsL").getComponent(Goods).init(skinLevelRow.Cost[0][0], { showInfoNum: skinLevelRow.Cost[0][1], num: false });
        this.coreUpgradeNode.getChildByPath("consume/GoodsR").getComponent(Goods).init(skinLevelRow.CostReplace[0][0], { showInfoNum: skinLevelRow.CostReplace[0][1], num: false });

    }
    //设置星级
    SetAllStar(level: number): void {
        this.SetStar(this.leftStar, level);
        this.SetStar(this.rightStar, level + 1);
    }
    //设置等级
    SetLevel(level: number): void {
        this.leftIconLevel.string = this.iconLevelString.replace("%d", level.toString());
        this.rightIconLevel.string = this.iconLevelString.replace("%d", (level + 1).toString());
    }
    //设置属性
    SetAttr(attr1: number, attr2: number): void {
        this.leftAttr.string = (attr1 / 100).toString() + '%';
        this.rightAttr.string = (attr2 / 100).toString() + '%';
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
            let tempNode: Node = starNode.getChildByPath("Node" + i.toString() + "/star");
            if (i <= level) {
                tempNode.active = true;
                continue;
            }
            tempNode.active = false;
        }
    }
    InitAllButton(): void {
        this.SetClostButton();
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
                let level: number = GM.player.coreInfo.coreSkin[this.SkinId];
                GM.Network.SendMsg(11700, {
                    function: 4,
                    id: this.SkinId,
                    num: 1
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                            itemId: this.SkinId,
                            lastChangeId: this.SkinId + level,
                            curChangeId: this.SkinId + level + 1,
                            pageIndex: SuccessPageIndex.core,
                        } as UIGreatItemRiseSuccessUIarg)
                        //刷新状态
                        this.materialEnough = true;
                        this.IninUpgradeData();
                        this.callBack();
                    }
                }, this)
            }
        })
    }
}


