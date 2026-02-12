import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('CoreSkillWearableItem')
export class CoreSkillWearableItem extends Component {

    private titleName: Label = null
    private wearableNumPar: Node = null;
    private desc: Label = null;
    private icon: Sprite = null;
    private equipmentBtn: Node = null
    private unloadBtn: Node = null

    private skinId: number = null;
    private planId: number = null;
    private selectUpSkillIndex: number = null;

    onLoad() {

    }

    initEvent() {
        this.equipmentBtn.off(Button.EventType.CLICK)
        this.equipmentBtn.on(Button.EventType.CLICK, () => {
            let opId = this.getOpId()
            if (opId == -1) {
                Utils.ShowTip('已经装满')
                return
            }
            console.log('opId', opId)
            let skinData = GM.player.coreInfo.coreSkin
            GM.Network.SendMsg(14103, { id: skinData[this.skinId], op1: opId, op2: 1 }, (proto, data: any) => { }, this)
        }, this)
        this.unloadBtn.off(Button.EventType.CLICK)
        this.unloadBtn.on(Button.EventType.CLICK, () => {
            let opId = this.getDownId()
            console.log('opId', opId)
            let skinData = GM.player.coreInfo.coreSkin
            GM.Network.SendMsg(14103, { id: skinData[this.skinId], op1: opId, op2: 0 }, (proto, data: any) => { }, this)
        }, this)
    }

    private initNode() {
        this.titleName = this.node.getChildByPath('rd_title').getComponent(Label)
        this.wearableNumPar = this.node.getChildByPath('stateGroup')
        this.desc = this.node.getChildByPath('rd_des').getComponent(Label)
        this.icon = this.node.getChildByPath('skill_sprite/rd_skill/rd_icon').getComponent(Sprite)
        this.equipmentBtn = this.node.getChildByPath('btn_equip')
        this.unloadBtn = this.node.getChildByPath('btn_unload')
    }

    init(skinId: number, planId: number, selectUpSkillIndex: number) {
        this.initNode()
        this.initEvent()
        this.skinId = skinId;
        this.planId = planId;
        this.selectUpSkillIndex = selectUpSkillIndex;
        this.showInfo();
    }

    showInfo() {
        let skinData = GM.player.coreInfo.coreSkin
        let skillData = GM.player.coreInfo.coreSkill;
        let skillId = skinData[this.skinId];
        let coreId = excel.Core_CoreSkin[this.skinId].SkillID
        Utils.setSpriteFrame(this.icon, excel.Core_Core[coreId].Res, SpriteType.coreIcon)
        this.desc.string = excel.Core_CoreSkinLevel[skillId].SkillDesc;
        let isEquip = this.getIsUp()
        this.titleName.node.active = isEquip
        this.wearableNumPar.active = isEquip
        let opId = this.planId * 100 + this.selectUpSkillIndex * 10;
        let opIdArr = []
        for (let i = 0; i < 3; i++) {
            opId += 1;
            opIdArr.push(opId)
        }
        if (isEquip) {
            let coreId = excel.Core_CoreSkin[this.skinId].SkillID
            let connt = 0
            for (let index = 0; index < opIdArr.length; index++) {
                if (skillData[opIdArr[index]]) {
                    let skillIdCfg = excel.Core_CoreSkinLevel[skillData[opIdArr[index]]];
                    let skinCfg = excel.Core_CoreSkin[skillIdCfg.Skin_id]
                    let newCoreId = skinCfg.SkillID
                    if (newCoreId == coreId) {
                        connt++
                    }
                }
            }
            this.wearableNumPar.children.forEach((item: Node, index: number) => {
                item.getChildByPath('rd_on').active = index < +connt;
            })
            this.titleName.string = this.selectUpSkillIndex.toString()
        }
        this.equipmentBtn.active = !isEquip;
        this.unloadBtn.active = isEquip;
    }

    getOpId() {
        let data = GM.player.coreInfo.coreSkill
        let opId = this.planId * 100 + this.selectUpSkillIndex * 10;
        let opIdArr = []
        let hasSkillId = []
        for (let i = 0; i < 3; i++) {
            opId += 1;
            opIdArr.push(opId)
            if (data[opId]) {
                hasSkillId.push(data[opId])
            }
        }
        for (let index = 0; index < opIdArr.length; index++) {
            if (!GM.player.coreInfo.coreSkill[opIdArr[index]]) {
                return opIdArr[index]
            } else {
                let newSkillId = data[opIdArr[index]]
                let newSkillCfg = excel.Core_CoreSkinLevel[newSkillId]
                let newSkinCfg = excel.Core_CoreSkin[newSkillCfg.Skin_id]
                let skinCfg = excel.Core_CoreSkin[this.skinId]
                if (skinCfg.SkillID == newSkinCfg.SkillID) {
                    if (index == opIdArr.length - 1) {
                        return -1;
                    } else {
                        return opIdArr[hasSkillId.length]
                    }
                } else {
                    return opIdArr[index]
                }
            }
        }
    }

    getDownId() {
        let skinData = GM.player.coreInfo.coreSkin
        let skillId = skinData[this.skinId];
        let skillData = GM.player.coreInfo.coreSkill;
        for (const key in skillData) {
            if (skillData[key] == skillId) {
                return +key
            }
        }
    }

    getIsUp() {
        let bool = false
        let skinData = GM.player.coreInfo.coreSkin
        let skillData = GM.player.coreInfo.coreSkill;
        let opId = this.planId * 100 + this.selectUpSkillIndex * 10;
        let opIdArr = []
        for (let i = 0; i < 3; i++) {
            opId += 1;
            opIdArr.push(opId)
        }
        for (const key in skillData) {
            if (skillData[key] == skinData[this.skinId] && opIdArr.indexOf(+key) != -1) {
                return true
            }
        }
        return bool
    }

}


