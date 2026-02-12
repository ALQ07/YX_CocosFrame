import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, Sprite } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UISkillDetail } from '../Core/UIcoreDetail';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import { UISkillDescTipUIArg } from '../Equipment/UISkillDescTip';
const { ccclass, property } = _decorator;
export interface SoldierShow extends UIArg {
    soldierId: number;//佣兵id
}
@ccclass('UISoldierShow')
export class UISoldierShow extends Component {
    private soldierId: number;
    private soldierQuailityRow: excel.ISoldier_SoldierQuityRow;
    private iconImg: Sprite = null;
    private haveFragment: number = 0;
    private needFragment: number = 0;
    protected onLoad(): void {
        this.soldierId = this.node.getComponent(UIComponent).arg.soldierId;
        this.soldierQuailityRow = excel.Soldier_SoldierQuity[this.soldierId + excel.Soldier_Soldier[this.soldierId].StartQuity];
    }
    start() {
        this.SetQuaility();
        this.SetExtendAck();
        this.SetAckAddition();
        this.SetProgress();
        this.SetSkill();
        this.SetUnlockButton();
    }
    //设置品质
    SetQuaility(): void {
        this.iconImg = this.node.getChildByPath("image/content/ProgressBar/btnlock").getComponent(Sprite);
        let itemId = excel.Soldier_SoldierQuity[this.soldierId].QuityCost[0][0];
        Utils.setSpriteFrame(this.iconImg, excel.Item_item[itemId].Icon, SpriteType.icon)
        this.iconImg.node.on(Node.EventType.TOUCH_END, () => {
            let itemNum = GM.player.bagMap.Get(this.soldierId).itemNum
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: itemId,
                num: itemNum,
            } as any);
        }, this)
        let quailityRow: excel.IQuality_qualityRow = excel.Quality_quality[this.soldierQuailityRow.QuityType * 1000 + this.soldierQuailityRow.Quity];
        let soldierNameSprite: Node = this.node.getChildByPath("image/bg/namebg");
        let soldierquailityNameSprite: Sprite = soldierNameSprite.getChildByName("quality").getComponent(Sprite);
        //品质底图
        Utils.setSpriteFrame(soldierquailityNameSprite, quailityRow.QualityBg, SpriteType.quailityIcon);
        //名称地图
        Utils.setSpriteFrame(soldierNameSprite.getComponent(Sprite), quailityRow.QuityBigPic, SpriteType.quailityIcon);
        let soldierName: Label = soldierNameSprite.getChildByName("Label").getComponent(Label);
        let soldierquailityName: Label = soldierNameSprite.getChildByPath("quality/Label").getComponent(Label);
        soldierName.string = this.soldierQuailityRow.Name;
        soldierquailityName.string = quailityRow.Name;
    }
    //设置继承攻击力
    SetExtendAck(): void {
        let extend: Node = this.node.getChildByPath("image/content/Attack");
        let extendStr: Label = extend.getChildByName("attr").getComponent(Label);
        let extendVal: Label = extend.getChildByName("attr-001").getComponent(Label);
        let attrName: string = excel.Attr_Attr[this.soldierQuailityRow.InheritAtk[0][0]].name;
        let attrType: number = excel.Attr_Attr[this.soldierQuailityRow.InheritAtk[0][0]].valuetype;
        extendStr.string = extendStr.string.replace("%s", excel.Attr_Attr[this.soldierQuailityRow.InheritAtk[0][0]].name)
        if (attrType == 1) {
            extendVal.string = this.soldierQuailityRow.InheritAtk[0][1].toString();
        } else {
            extendVal.string = (this.soldierQuailityRow.InheritAtk[0][1] / 100).toString() + '%';
        }
    }
    //加成攻击力
    SetAckAddition(): void {
        let attrSet: Node = this.node.getChildByPath("image/content/Add/attr")
        for (let i = 0; i < this.soldierQuailityRow.PlayerAttr.length; ++i) {
            let attr: Node = attrSet.children[i];
            if (!attr) {
                attr = instantiate(attrSet.children[0]);
                attr.setParent(attrSet);
            }
            let ackAdditionLabel: Label = attr.getChildByName("attr").getComponent(Label);
            let ackAdditionValue: Label = attr.getChildByName("attr-001").getComponent(Label);
            let attrName: string = excel.Attr_Attr[this.soldierQuailityRow.PlayerAttr[i][0]].name;
            let attrType: number = excel.Attr_Attr[this.soldierQuailityRow.PlayerAttr[i][0]].valuetype;
            if (attrType == 1) {
                //数值类型
                ackAdditionLabel.string = attrName;
                ackAdditionValue.string = this.soldierQuailityRow.PlayerAttr[i][1].toString();
            } else {
                ackAdditionLabel.string = attrName;
                ackAdditionValue.string = (this.soldierQuailityRow.PlayerAttr[i][1] / 100).toString();
            }
        }
    }
    //设置技能
    SetSkill(): void {
        let skillSet: Node = this.node.getChildByPath("image/content/ScrollView/view/content");
        let skillId: number = this.soldierQuailityRow.Skill[0];
        for (let i = 0; i < skillSet.children.length; ++i) {
            let skillDetail: excel.ISoldier_SoldierSkillRow = excel.Soldier_SoldierSkill[skillId + i];
            let skill: Node = skillSet.children[i];
            if (this.soldierQuailityRow.Skill[i]) {
                //存在该技能
                skill.getChildByName("zhezhao").active = false;
            }
            skill.on(Button.EventType.CLICK, () => {
                // GM.UIMgr.Open(UIEnum.UICoreDetail, {
                //     skillName: skillDetail.SkillName,
                //     skillDetail: skillDetail.SkillDesc
                // } as UISkillDetail)
                GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: skillDetail.ID } as UISkillDescTipUIArg)

            })
        }
    }
    //设置碎片进度条
    SetProgress(): void {
        let materialId: number = excel.Soldier_SoldierQuity[this.soldierId].QuityCost[0][0];
        this.needFragment = excel.Soldier_SoldierQuity[this.soldierId].QuityCost[0][1];
        this.haveFragment = GM.player.bagMap[materialId] ? GM.player.bagMap[materialId].itemNum : 0;
        let progress: Node = this.node.getChildByPath("image/content/ProgressBar");
        progress.getComponent(ProgressBar).progress = this.haveFragment / this.needFragment <= 1 ? this.haveFragment / this.needFragment : 1;
        progress.getChildByName("Label").getComponent(Label).string = this.haveFragment.toString() + '/' + this.needFragment.toString();
    }
    //设置解锁按钮
    SetUnlockButton(): void {
        let unlockBtn: Node = this.node.getChildByName("btn_jihuo");
        unlockBtn.on(Button.EventType.CLICK, () => {
            if (this.haveFragment >= this.needFragment) {
                //解锁
                GM.Network.SendMsg(12603, {
                    uniteId: this.soldierId
                }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                            itemId: this.soldierId,
                            lastChangeId: null,
                            curChangeId: this.soldierId + 1,
                            pageIndex: SuccessPageIndex.soldier,
                        } as UIGreatItemRiseSuccessUIarg)
                    }
                }, this)
                return;
            }
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        })
    }
}


