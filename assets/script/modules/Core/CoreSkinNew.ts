import { _decorator, Button, color, Component, EventTouch, instantiate, Label, math, Node, NodeEventType, ScrollView, tween, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UICoreUPUIarg } from './UICoreUpgrade';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIGreatItemDetailUIarg } from '../Common/Item/UIGreatItemDetail';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import { CoreSaveActive } from './CoreSaveActive';
import { CoreSkinSignalRed } from './CoreSkinSignalRed';
const { ccclass, property } = _decorator;
interface skinAttr {
    posX: number,
    posNode: Node,
    nodeId: number,
    node: Node
};
@ccclass('CoreSkinNew')
export class CoreSkinNew extends Component {
    //节点
    private skinNode: Node;
    private skinShowSet: Node;
    private skinSelectSet: Node;
    private skinName: Label;
    private skinStar: Node;
    private leftArrow: Node;
    private rightArrow: Node;
    private attrname1: Label;
    private attrvalue1: Label;
    private attrname2: Label;
    private attrvalue2: Label;
    private onBtn: Node;
    private riseBtnRed: Node;
    private onBtnequipBtn: Node;
    private onBtnequipLabel1: Node;//穿戴
    private onBtnequipLabel2: Node;//卸下
    private onBtnriseBtn: Node;
    private onBtnLimit: Node;
    private offBtnPar: Node;
    private offBtn: Node;
    private activeBtnRed: Node;
    private offBtnCost1: Label;
    private offBtnCost2: Label;
    private coreSkinPar: Node;

    private curSkinIndex: number = 0;//当前皮肤索引
    private curSkinId: number = 0;//当前皮肤id
    private _data: any;

    protected onLoad(): void {
        this.skinNode = this.node;
        this.skinShowSet = this.skinNode.getChildByPath("rd_player/image-1");
        this.skinSelectSet = this.skinNode.getChildByPath("rd_list/ScrollView/view/content");
        this.skinName = this.skinNode.getChildByPath("title/rd_name").getComponent(Label);
        this.skinStar = this.skinNode.getChildByName("rd_star");
        this.leftArrow = this.skinNode.getChildByName("btn_left");
        this.rightArrow = this.skinNode.getChildByName("btn_right");
        let attrGroup1: Node = this.skinNode.getChildByPath("attrGroup/rd_attr1");
        let attrGroup2: Node = this.skinNode.getChildByPath("attrGroup/rd_attr2");
        this.attrname1 = attrGroup1.getChildByName("rd_type").getComponent(Label);
        this.attrvalue1 = attrGroup1.getChildByName("rd_value").getComponent(Label);
        this.attrname2 = attrGroup2.getChildByName("rd_type").getComponent(Label);
        this.attrvalue2 = attrGroup2.getChildByName("rd_value").getComponent(Label);
        this.onBtn = this.skinNode.getChildByName("btn_on");
        this.onBtnequipBtn = this.onBtn.getChildByName("btn_equip");
        this.onBtnequipLabel1 = this.onBtnequipBtn.getChildByName("Label1");
        this.onBtnequipLabel2 = this.onBtnequipBtn.getChildByName("Label2");
        this.onBtnLimit = this.onBtn.getChildByName("limit");
        this.onBtnriseBtn = this.onBtn.getChildByName("btn_rise");
        this.riseBtnRed = this.onBtnriseBtn.getChildByName('rd_red');
        this.offBtnPar = this.skinNode.getChildByName("offBtn");
        this.offBtn = this.offBtnPar.getChildByName("btn_buy");
        this.offBtnCost1 = this.offBtnPar.getChildByPath("costGroup/num1").getComponent(Label);
        this.offBtnCost2 = this.offBtnPar.getChildByPath("costGroup/num2").getComponent(Label);
        this.activeBtnRed = this.offBtnPar.getChildByPath('btn_buy/red');
        this.coreSkinPar = this.node.getChildByPath('rd_skill');
        this.initEvent()
        this._data = this.getCurSkinCfg()
        this.curSkinId = GM.player.coreInfo.coreSkin[0] == 51000 ? this._data[0].id : excel.Core_CoreSkinLevel[GM.player.coreInfo.coreSkin[0]].Skin_id;
    }

    initEvent() {
        this.leftArrow.on(Button.EventType.CLICK, () => { this.changeIndex(-1) }, this)
        this.rightArrow.on(Button.EventType.CLICK, () => { this.changeIndex(1) }, this)
        GM.EventMgr.Listen([14102], (proto: number, data: any) => {
            if (data.code == 0) {
                this._data = this.getCurSkinCfg()
                this._data.forEach((cfgData, index) => {
                    if (cfgData.value.ID == this.curSkinId) {
                        this.curSkinIndex = index;
                    }
                })
                this.showInfo()
            }
        }, this);
        this.onBtnriseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UICoreCoatTip, { skinId: GM.player.coreInfo.coreSkin[this.curSkinId], curSkinId: this.curSkinId } as UICoreUPUIarg);
        })
        this.onBtnequipBtn.on(Button.EventType.CLICK, () => {
            let id = 0
            if (GM.player.coreInfo.coreSkin[0] == 51000 || excel.Core_CoreSkinLevel[GM.player.coreInfo.coreSkin[0]].Skin_id != this.curSkinId) {
                id = this.curSkinId
            }
            GM.Network.SendMsg(14100, { id: id, }, (proto, data: any) => {
                if (data.code == 0) {
                    this._data = this.getCurSkinCfg()
                    this.showInfo()
                }
            }, this)
        }, this)//穿戴
        //激活
        this.offBtn.on(Button.EventType.CLICK, () => {
            let skinRow: excel.ICore_CoreSkinLevelRow = Object.values(excel.Core_CoreSkinLevel).find(item => item.Skin_id == this.curSkinId)
            let itemId: number = skinRow.Cost[0][0];
            let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
            let costCount: number = skinRow.Cost[0][1];
            if (havematerial < costCount) {
                Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(14102, { id: skinRow.ID, }, (proto, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                        itemId: GM.player.coreInfo.coreSkin[this.curSkinId],
                        lastChangeId: null,
                        curChangeId: GM.player.coreInfo.coreSkin[this.curSkinId] + 1,
                        pageIndex: SuccessPageIndex.core,
                    } as UIGreatItemRiseSuccessUIarg)
                }
            }, this)
        }, this)//激活
    }

    changeIndex(index: number) {
        this.curSkinIndex += index;
        this.curSkinId = this._data[this.curSkinIndex].id;
        let children = this.skinSelectSet.children
        children.forEach((item, index) => {
            item.getChildByPath('rd_selectBox').active = index == this.curSkinIndex
        })
        this.showUpName()
        this.showUpStarAndAttr()
        this.showLeftAndRightBtn()
        this.showBtnType()
        this.showSkillInfo()
        this.showJiHuoInfo()
    }

    showInfo() {
        this.showItem()
        this.showLeftAndRightBtn()
        this.showUpStarAndAttr()
        this.showLeftAndRightBtn()
        this.showBtnType()
        this.showSkillInfo()
        let cfg = excel.Core_CoreSkin[this.curSkinId];
        Utils.setSpriteFrame(this.skinShowSet, cfg.SkinRes, SpriteType.CoreSkin);
        let starNum = this.getStar(this.curSkinId)
        this.skinStar.children.forEach((child, index) => {
            child.getChildByPath('rd_light').active = index < starNum
        })
    }

    start() {
        this.showUpName()
        this.showInfo()
        this.showJiHuoInfo()
    }

    showBtnType() {
        let curCoreSkinCfg = excel.Core_CoreSkin[this.curSkinId];
        let coreSkinLevelCfg = excel.Core_CoreSkinLevel[GM.player.coreInfo.coreSkin[this.curSkinId]] ? excel.Core_CoreSkinLevel[GM.player.coreInfo.coreSkin[this.curSkinId]] :
            Object.values(excel.Core_CoreSkinLevel).find((item: any) => item.Skin_id == this.curSkinId);
        let coreCurLevel = GM.player.coreInfo.coreSkin[this.curSkinId] ? excel.Core_CoreSkinLevel[GM.player.coreInfo.coreSkin[this.curSkinId]].Stage : 0;
        let coreSkinLevelArrCfg = Object.values(excel.Core_CoreSkinLevel).filter(cfg => cfg.Skin_id == curCoreSkinCfg.ID);
        let coreMaxLevle = coreSkinLevelArrCfg.length - 1;
        let hasCore = GM.player.coreInfo.coreSkin[this.curSkinId] ? true : false;
        this.onBtnLimit.active = coreCurLevel == coreMaxLevle;
        this.onBtnriseBtn.active = coreCurLevel < coreMaxLevle && hasCore;
        let hasItem = coreSkinLevelCfg.Cost.length > 0 ? GM.player.bagMap[coreSkinLevelCfg.Cost[0][0]]?.itemNum > 0 || GM.player.bagMap[coreSkinLevelCfg.Cost[0][0]]?.itemNum > 0 : false;
        this.riseBtnRed.active = coreCurLevel < coreMaxLevle && hasItem
        this.onBtnequipBtn.active = hasCore;
        this.offBtnPar.active = !hasCore
        this.onBtnequipLabel1.active = GM.player.coreInfo.coreSkin[0] != GM.player.coreInfo.coreSkin[this.curSkinId]
        this.onBtnequipLabel2.active = GM.player.coreInfo.coreSkin[0] == GM.player.coreInfo.coreSkin[this.curSkinId]
    }

    showJiHuoInfo() {
        let skinRow = Object.values(excel.Core_CoreSkinLevel).find(item => item.Skin_id == this.curSkinId)
        let itemId: number = skinRow.Cost[0][0];
        let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
        let costCount: number = skinRow.Cost[0][1];
        let icon = this.offBtnPar.getChildByPath('icon');
        let red = this.offBtnPar.getChildByPath('rd_red');
        red.active = havematerial >= costCount
        Utils.setSpriteFrame(icon, excel.Item_item[itemId].Icon, SpriteType.icon);
        this.offBtnCost1.string = havematerial.toString();
        this.offBtnCost2.string = '/' + costCount.toString();
        if (havematerial >= costCount) {
            //材料足够
            this.offBtnCost1.color = color(0, 255, 127);
            return;
        }
        //材料不够
        this.offBtnCost1.color = color(255, 0, 0);

    }

    showSkillInfo() {
        let skinCfg = excel.Core_CoreSkin[this.curSkinId];
        let skillId = skinCfg.SkillID;
        let hasSkin = GM.player.coreInfo.coreSkin[this.curSkinId] ? true : false;
        let icon = this.coreSkinPar.getChildByPath('img/rd_skill_icon');
        Utils.setSpriteFrame(icon, excel.Core_Core[skillId].Res, SpriteType.coreIcon);
        this.coreSkinPar.getChildByPath('rd_SkillName').getComponent(Label).string = excel.Core_Core[skillId].Name;
        this.coreSkinPar.getChildByPath('layout/rd_lv').getComponent(Label).string = this.getStar(this.curSkinId) + '级';
        this.coreSkinPar.getChildByPath('layout/rd_equip').active = GM.player.coreInfo.coreSkin[0] != GM.player.coreInfo.coreSkin[this.curSkinId];
        this.coreSkinPar.getChildByPath('layout/rd_equiped').active = GM.player.coreInfo.coreSkin[0] == GM.player.coreInfo.coreSkin[this.curSkinId];
        this.coreSkinPar.getChildByPath('layout').active = hasSkin;
        this.coreSkinPar.getChildByPath('Lock').active = !hasSkin;
    }

    showLeftAndRightBtn() {
        this.leftArrow.active = this.curSkinIndex > 0
        this.rightArrow.active = this.curSkinIndex < this._data.length - 1
    }

    showUpName() {
        this.skinName.string = excel.Core_CoreSkin[this.curSkinId].CoreName;
    }

    showUpStarAndAttr() {
        let cfg = this.getCoreSkinUpCfg(this.curSkinId);
        this.attrname1.string = excel.Attr_Attr[cfg.BaseAttr[0][0]].name;
        this.attrvalue1.string = '+' + cfg.BaseAttr[0][1] / 100 + '%'
        this.attrname2.node.parent.active = cfg.SPAttr.length > 0
        if (cfg.SPAttr.length > 0) {
            this.attrname2.string = excel.Attr_Attr[cfg.SPAttr[0][0]].name;
            this.attrvalue2.string = '+' + cfg.SPAttr[0][1] / 100 + '%';
        }
    }

    showItem() {
        let temp = null;
        let children = this.skinSelectSet.children;
        for (let index = 0; index < this._data.length; index++) {
            temp = children[index];
            if (!temp) {
                temp = instantiate(this.skinSelectSet.children[0])
            }
            temp.parent = this.skinSelectSet;
            this.showItemInfo(temp, this._data[index].value)
        }
    }

    showItemInfo(node: Node, cfg: excel.ICore_CoreSkinLevelRow) {
        let skinRow = Object.values(excel.Core_CoreSkinLevel).filter(item => item.Skin_id == cfg.Skin_id)
        let itemId: number = skinRow[1].Cost[0][0];
        let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
        let costCount: number = skinRow[1].Cost[0][1];
        let coreSkinCfg = excel.Core_CoreSkin[cfg.Skin_id];
        let starPar = node.getChildByPath('rd_star');
        let starNum = this.getStar(cfg.Skin_id);
        starPar.children.forEach((child, index) => {
            child.getChildByPath('rd_light').active = index < starNum;
        })
        let icon = node.getChildByPath('rd_skin');
        let red = node.getChildByPath('rd_red');
        red.active = starNum < 5 && havematerial >= costCount
        Utils.setSpriteFrame(icon, coreSkinCfg.SkinRes, SpriteType.CoreSkin);
        let selectImage = node.getChildByPath('rd_selectBox');
        selectImage.active = this.curSkinId == cfg.Skin_id;
        let rd_mark = node.getChildByPath('rd_mark');
        rd_mark.active = GM.player.coreInfo.coreSkin[0] == cfg.ID;
        let limit = node.getChildByPath('limit');
        let lock = GM.player.coreInfo.coreSkin[coreSkinCfg.ID] ? false : true
        limit.active = lock;
        node.off(Button.EventType.CLICK)
        node.on(Button.EventType.CLICK, () => {
            if (this.curSkinId == cfg.Skin_id) return;
            this._data.forEach((cfgData, index) => {
                if (cfgData.value.ID == cfg.Skin_id) {
                    this.curSkinIndex = index;
                }
            })
            this.curSkinId = cfg.Skin_id;
            this.showUpName()
            this.showJiHuoInfo()
            this.showInfo()
            let children = this.skinSelectSet.children;
            children.forEach(child => {
                child.getChildByPath('rd_selectBox').active = false;
            })
            node.getChildByPath('rd_selectBox').active = true;
        }, this)
    }


    getCurSkinCfg() {
        let hasKeys = [];
        let hasName = [];
        let unlockData = [];
        Object.values(GM.player.coreInfo.coreSkin).forEach((value, index) => {
            if (index != 0 && !hasKeys.includes(+value) && +value != 51000) {
                hasKeys.push(+value);
                let cfg = excel.Core_CoreSkinLevel[+value];
                hasName.push(cfg.CoreName);

                unlockData.push({ id: cfg.Skin_id, value: cfg });
            }

        });
        unlockData.sort((a, b) => {
            return a.id - b.id;
        })
        let lockData = [];
        Object.keys(excel.Core_CoreSkinLevel).forEach((key, index) => {
            let info = excel.Core_CoreSkinLevel[parseInt(key)];
            if (info.ID != 51000) {
                if (hasKeys.indexOf(parseInt(key)) == -1 && hasName.indexOf(info.CoreName) == -1) {
                    hasName.push(info.CoreName);
                    lockData.push({ id: info.Skin_id, value: info });
                }
            }
        })
        unlockData = unlockData.concat(lockData);

        return unlockData;
    }

    getStar(coreSkinId: number) {
        let data = GM.player.coreInfo.coreSkin[coreSkinId] ? GM.player.coreInfo.coreSkin[coreSkinId] : Object.values(excel.Core_CoreSkinLevel).find(item => item.Skin_id == coreSkinId).ID;
        return excel.Core_CoreSkinLevel[data].Stage
    }

    getCoreSkinUpCfg(coreSkinId: number) {
        let data = GM.player.coreInfo.coreSkin[coreSkinId] ? GM.player.coreInfo.coreSkin[coreSkinId] : Object.values(excel.Core_CoreSkinLevel).find((item: any) => item.Skin_id == coreSkinId).ID;
        let star = excel.Core_CoreSkinLevel[data].Stage;
        let cfg = null
        if (star < 5) {
            cfg = excel.Core_CoreSkinLevel[data + 1]
        } else {
            cfg = excel.Core_CoreSkinLevel[data]
        }
        return cfg
    }

}


