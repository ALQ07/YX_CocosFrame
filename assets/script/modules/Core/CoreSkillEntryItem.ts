import { _decorator, Button, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('CoreSkillEntryItem')
export class CoreSkillEntryItem extends Component {

    private entryCount: Label = null
    private entryIcon: Sprite = null
    private entryDecPar: Node = null
    private entrystarPar: Node = null
    private addBtn: Node = null


    initNode() {
        this.entryCount = this.node.getChildByPath("btn_skill/img/num").getComponent(Label)
        this.entryIcon = this.node.getChildByPath("btn_skill/rd_skill_icon").getComponent(Sprite)
        this.entryDecPar = this.node.getChildByPath("layout")
        this.entrystarPar = this.node.getChildByPath("btn_skill/stateGroup")
        this.addBtn = this.node.getChildByPath("btn_skill/rd_add")
    }

    initEvent() {
        this.addBtn.on(Button.EventType.CLICK, () => { }, this)
    }

    init(itemData: Map<number, number>, index: number) {
        this.initNode()
        this.initEvent()
        let skillId = null
        let starCount = 0
        let skillIdArr = []
        for (let [key, value] of itemData) {
            if (!skillId && value != 0) {
                skillId = value
            }
            if (value != 0) {
                starCount++
            }
            skillIdArr.push(value)
        }
        let decChild = this.entryDecPar.children
        decChild.forEach((item: Node, index: number) => {
            item.getChildByPath('state/rd_choose').active = skillIdArr[index] != 0
            if (skillIdArr[index]) {
                let coreSkinLevelCfg = excel.Core_CoreSkinLevel[skillIdArr[index]]
                item.getChildByPath('rd_text').getComponent(Label).string = coreSkinLevelCfg.SkillDesc
            } else {
                item.getChildByPath('rd_text').getComponent(Label).string = '暂无效果'
            }
        })
        let child = this.entrystarPar.children
        child.forEach((item: Node, index: number) => {
            item.getChildByPath('rd_on').active = index < starCount
        })
        this.entryCount.string = index.toString()
        this.addBtn.active = !skillId
        if (skillId) {
            let coreSkinLevelCfg = excel.Core_CoreSkinLevel[skillId]
            let coreSkinCfg = excel.Core_CoreSkin[coreSkinLevelCfg.Skin_id]
            let coreCfg = excel.Core_Core[coreSkinCfg.SkillID]
            Utils.setSpriteFrame(this.entryIcon, coreCfg.Res, SpriteType.coreIcon)
        } else {
            this.entryIcon.spriteFrame = null
        }
    }


}


