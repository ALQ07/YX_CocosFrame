import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import GM from '../../../GM/GM';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { it } from 'node:test';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { fightUp } from '../LvUpeffect/fightUp';
const { ccclass, property } = _decorator;

@ccclass('UIWallUp')
export class UIWallUp extends Component {

    private wallName: Node;//防线名字
    private wallLevel: Node;//防线等级

    private wallAttr1Num: Node;//防线耐久数值
    private wallAttr1AddNum: Node;//防线升级增加的耐久数值
    private wallAttr2Num: Node;//受到伤害固定值
    private wallAttr2AddNum: Node;//防线升级增加的受到伤害值

    private wallUpBtn: Node; //防线升级按钮
    private wallUpCostNum: Node; //防线升级所需材料数值
    private wallUpCostIcon: Sprite; //防线升级所需材料图标

    private hasnum: number = 0;//当前拥有材料数
    private costnum: number = 0;//当前升级所需材料数

    private effectList: Node;//城墙效果列表
    private effectItem: Node;//城墙效果条目
    private costId: number;

    protected onLoad(): void {
        this.wallName = this.node.getChildByPath("Top/titlebg/WallName");
        this.wallLevel = this.node.getChildByPath("Top/titlebg/levelbg/Level");
        this.wallAttr1Num = this.node.getChildByPath("Top/titlebg/AttrList/Attr1/Num");
        this.wallAttr1AddNum = this.node.getChildByPath("Top/titlebg/AttrList/Attr1/AddNum");
        this.wallAttr2Num = this.node.getChildByPath("Top/titlebg/AttrList/Attr2/Num");
        this.wallAttr2AddNum = this.node.getChildByPath("Top/titlebg/AttrList/Attr2/AddNum");
        this.wallUpBtn = this.node.getChildByPath("WallUp");
        this.wallUpCostNum = this.node.getChildByPath("costbg/costnum");
        this.wallUpCostIcon = this.node.getChildByPath("costbg/itembg").getComponent(Sprite);
        this.effectList = this.node.getChildByPath("effectbg/EffectList/ScrollView/view/content");
        this.effectItem = this.node.getChildByPath("effectbg/EffectList/ScrollView/view/content/List1");


    }

    start() {
        this.initAttr();
        this.initList();
        this.initClick();
    }

    initClick() {
        this.wallUpBtn.on(Button.EventType.CLICK, () => {
            let curAttr = GM.player.attrMap[902].value;
            if (this.hasnum >= this.costnum) {
                fightUp.title = "法阵升级";
                GM.Network.SendMsg(12700, { i: 1 }, (proto, data: any) => {
                    if (data.code == 0) {
                        if (this.costId == 2011) {
                            let nextAttr = GM.player.attrMap[902].value;
                            GM.UIMgr.Open(UIEnum.WallLvUpEffect, {
                                curAttr: curAttr, nextAttr: nextAttr
                            } as any);
                        }
                        this.initAttr();
                    }
                }, this);
            } else {
                Utils.ShowTip("材料不足");
            }
        });

        GM.EventMgr.Listen(["player.bagMap." + 2010 + ".itemNum"], () => {
            this.hasnum = GM.player.bagMap[this.costId] ? GM.player.bagMap[this.costId].itemNum : 0;
            this.wallUpCostNum.getComponent(Label).string = this.hasnum + "/" + this.costnum;
        }, this);
        GM.EventMgr.Listen(["player.bagMap." + 2011 + ".itemNum"], () => {
            this.hasnum = GM.player.bagMap[this.costId] ? GM.player.bagMap[this.costId].itemNum : 0;
            this.wallUpCostNum.getComponent(Label).string = this.hasnum + "/" + this.costnum;
        }, this);
        this.wallUpCostIcon.node.on(Node.EventType.TOUCH_END, () => {
            let itemNum = GM.player.bagMap.Get(this.costId) ? GM.player.bagMap.Get(this.costId).itemNum : 0;
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: this.costId,
                num: itemNum,
            } as any);
        }, this)
    }


    initAttr() {
        let wallData = GM.player.wallSystem;
        let curWallRow: excel.IWall_WallLevelUpRow = excel.Wall_WallLevelUp[wallData.wallInfo.lv];
        let nextWallRow: excel.IWall_WallLevelUpRow = excel.Wall_WallLevelUp[wallData.wallInfo.lv + 1];
        let label = this.wallUpBtn.getChildByPath('Label').getComponent(Label);
        //基础属性
        let wallLifeNumber: number = curWallRow.Attr1[0][1];
        let wallResistNumber: number = curWallRow.Attr2[0][1];
        let costId: number = curWallRow.cost[0][0];
        Utils.setSpriteFrame(this.wallUpCostIcon, excel.Item_item[costId].Icon, SpriteType.icon);
        label.string = costId == 2010 ? '升级' : '突破';

        this.costId = costId;
        this.costnum = curWallRow.cost[0][1];
        this.hasnum = GM.player.bagMap[costId] ? GM.player.bagMap[costId].itemNum : 0;
        this.wallLevel.getComponent(Label).string = '(' + wallData.wallInfo.lv + "级)";
        this.wallAttr1Num.getComponent(Label).string = wallLifeNumber.toString();
        let lifeAddValue: number = nextWallRow ? nextWallRow.Attr1[0][1] - wallLifeNumber : 0;
        if (lifeAddValue) {
            this.wallAttr1AddNum.getComponent(Label).string = lifeAddValue < 0 ? "-" : "+" + `${lifeAddValue}`;
        } else {
            this.wallAttr1AddNum.active = false;
        }
        this.wallAttr2Num.getComponent(Label).string = '-' + curWallRow.Attr2[0][1].toString();
        let resistAddValue: number = nextWallRow ? nextWallRow.Attr2[0][1] - wallResistNumber : 0;
        if (resistAddValue) {
            this.wallAttr2AddNum.getComponent(Label).string = `(${resistAddValue})`;
        } else {
            this.wallAttr2AddNum.active = false;
        }
        this.wallUpCostNum.getComponent(Label).string = this.hasnum + "/" + this.costnum;

    }

    //初始化效果列表
    initList() {

        this.effectList.removeAllChildren();

        let wallData = GM.player.wallSystem;

        Object.values(excel.Wall_WallEffect).forEach((it, index) => {
            let copyItem = this.effectList.children[index];
            copyItem = instantiate(this.effectItem);
            this.effectList.addChild(copyItem);
            this.InitEffect(it, copyItem);



        });
    }
    //特效详情
    InitEffect(effectRow: excel.IWall_WallEffectRow, effect: Node): void {
        this.InitEffectLabel(effectRow, effect);
        this.InitEffectLevel(effectRow, effect);
        this.InitEffectButton(effectRow, effect);
    }
    //需求等级
    InitEffectLevel(effectRow: excel.IWall_WallEffectRow, effect: Node): void {
        effect.getChildByPath("Sprite/layout/level").getComponent(Label).string = effectRow.UnlockLevel + "级";
        //等级不够则开启灰度
        let wallLevl: number = GM.player.wallSystem.wallInfo.lv;
        let itemUpBtn = effect.getChildByPath("btn_up");
        itemUpBtn.active = true
        effect.getChildByPath("lock").active = false
        if (wallLevl < effectRow.UnlockLevel) {
            itemUpBtn.getComponent(Button).interactable = false;
            //开启灰度
            itemUpBtn.getComponent(Sprite).grayscale = true;
            itemUpBtn.getChildByName("Label").getComponent(Label).string = "未解锁";
            let mask: Node = effect.getChildByName("zhezhao");
            mask.active = true;
            itemUpBtn.active = false
            effect.getChildByPath("lock").active = true
            effect.getChildByPath("lock").getComponent(Label).string = '防线' + effectRow.UnlockLevel + "级解锁";
            GM.EventMgr.Listen(['player.wallSystem.wallInfo.lv'], (proto, data: any) => {
                if (wallLevl >= effectRow.UnlockLevel) {
                    itemUpBtn.getComponent(Button).interactable = true;
                    mask.active = false;
                    //关闭灰度
                    itemUpBtn.getComponent(Sprite).grayscale = false;
                    itemUpBtn.getChildByName("Label").getComponent(Label).string = "升级";
                }
            }, this)
        }

    }
    //特效按钮
    InitEffectButton(effectRow: excel.IWall_WallEffectRow, effect: Node): void {
        let itemUpBtn = effect.getChildByPath("btn_up");
        itemUpBtn.on(Button.EventType.CLICK, () => {

        });
    }
    //特效描述
    InitEffectLabel(effectRow: excel.IWall_WallEffectRow, effect: Node): void {
        let level = 1;
        let id = effectRow.ID;
        let desc = effectRow.Desc;
        desc = desc.replace(/%d/g, () => {
            let value = 0;
            Object.values(excel.Wall_WallEffectLevel).forEach(item => {
                if (item.WallAttr == id && item.Level == level) {
                    return value = item.ValueType == 1 ? item.Value : item.Value / 10000;
                }
            })
            return value.toString();
        })
        effect.getChildByPath("Label").getComponent(Label).string = desc;
    }
}


