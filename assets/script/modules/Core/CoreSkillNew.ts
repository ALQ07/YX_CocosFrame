import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import GM from 'db://assets/GM/GM';
import { CoreSkillWearableItem } from './CoreSkillWearableItem';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { CoreSkillEntryItem } from './CoreSkillEntryItem';
const { ccclass, property } = _decorator;

@ccclass('CoreSkillNew')
export class CoreSkillNew extends Component {

    private allSkinBtnPar: Node = null
    private upSkillPar: Node = null
    private planPar: Node = null
    private skillDesc: Node = null
    private skillUp: Node = null
    private selectSkillSort: Node = null
    private selectSkillSortName: Label = null
    private skillUpMaskBtn: Node = null
    private skillTypeSelectMaskBtn: Node = null

    private curPlanIndex: number = null
    private selectUpSkillIndex: number = null
    private selectSkillSortShow: boolean = false

    protected onLoad(): void {
        this.curPlanIndex = GM.player.coreInfo.coreSkill[0]
        this.initNode()
        this.initEvent()
    }

    private initNode() {
        this.allSkinBtnPar = this.node.getChildByPath('btn_layout')
        this.upSkillPar = this.node.getChildByPath('skill_group')
        this.planPar = this.node.getChildByPath('plan_layout')
        this.skillDesc = this.node.getChildByPath('sprite_box/rd_skillDesc')
        this.skillUp = this.node.getChildByPath('sprite_box/rd_skillUp')
        this.skillUpMaskBtn = this.node.getChildByPath('selectUpSkillNode')
        this.selectSkillSort = this.skillUp.getChildByPath('rd_sort')
        this.selectSkillSortName = this.selectSkillSort.getChildByPath('btn_sort/text').getComponent(Label)
        this.skillTypeSelectMaskBtn = this.node.getChildByPath('sprite_box/rd_skillUp/Node')
    }

    private initEvent() {
        let children = this.upSkillPar.children
        children.forEach((item, index) => {
            item.getChildByPath('rd_selected').active = false;
            item.on(Button.EventType.CLICK, () => {
                if (this.selectUpSkillIndex != index + 1) {
                    this.selectUpSkillIndex = index + 1
                    this.skillUpMaskBtn.active = true
                    this.skillUp.active = true
                    this.skillDesc.active = false
                    this.showHasSkillItem()
                    let children = this.upSkillPar.children
                    children.forEach((item1, index) => {
                        item1.getChildByPath('rd_selected').active = this.selectUpSkillIndex == index + 1
                    })
                }
            })
        })
        let planChildren = this.planPar.children
        planChildren.forEach((item, index) => {
            item.getChildByPath('btn_plan').on(Button.EventType.CLICK, () => {
                if (this.curPlanIndex == index + 1) { return }
                this.curPlanIndex = index + 1;
                this.showUpSkillInfo()
                this.showHasSkillItem()
                this.showPlanBtnInfo()
                this.showEntryInfo()
            })
        })
        this.selectSkillSort.getChildByPath('btn_sort').on(Button.EventType.CLICK, () => {
            this.selectSkillSort.getChildByPath('ScrollView').active = true
            this.skillTypeSelectMaskBtn.active = true
        })
        this.skillTypeSelectMaskBtn.on(Button.EventType.CLICK, () => {
            this.selectSkillSort.getChildByPath('ScrollView').active = false
            this.skillTypeSelectMaskBtn.active = false
        })
        this.skillUpMaskBtn.on(Button.EventType.CLICK, () => {
            this.selectUpSkillIndex = null
            this.skillUp.active = false
            this.skillUpMaskBtn.active = false
            this.skillDesc.active = true
            let children = this.upSkillPar.children
            children.forEach((item, index) => {
                item.getChildByPath('rd_selected').active = false;
            })
        })
        GM.EventMgr.Listen([14103], (proto: number, data: any) => {
            if (data.code == 0) {
                this.showHasSkillItem()
                this.showUpSkillInfo()
                this.showEntryInfo()
            }
        }, this);
    }

    start() {
        this.showEntryInfo()
        this.showPlanBtnInfo()
        this.showUpSkillInfo()
    }

    showUpSkillInfo() {
        let children = this.upSkillPar.children;
        let skillData = GM.player.coreInfo.coreSkill;
        let curPos = null
        for (let i = 0; i < children.length; i++) {
            for (let index = 0; index < 3; index++) {
                curPos = 100 * (this.curPlanIndex) + 10 * (i + 1) + (index + 1)
                let has = skillData[curPos] ? true : false;
                children[i].getChildByPath('stateGroup').children[index].getChildByPath('rd_on').active = has
                children[i].getChildByPath('rd_add').active = !has
                if (has) {
                    let coreSkinId = excel.Core_CoreSkinLevel[skillData[curPos]].Skin_id
                    let coreId = excel.Core_CoreSkin[coreSkinId].SkillID
                    Utils.setSpriteFrame(children[i].getChildByPath('rd_skill_icon'), excel.Core_Core[coreId].Res, SpriteType.coreIcon)
                } else {
                    children[i].getChildByPath('rd_skill_icon').getComponent(Sprite).spriteFrame = null
                }
            }
        }


    }

    showPlanBtnInfo() {
        let children = this.planPar.children
        children.forEach((item, index) => {
            item.getChildByPath('rd_text').active = this.curPlanIndex == index + 1
            item.getChildByPath('btn_set').active = this.curPlanIndex == index + 1
            item.getChildByPath('btn_plan/rd_choosed').active = this.curPlanIndex == index + 1
        })
    }

    showEntryInfo() {
        let data = GM.player.coreInfo.coreSkill;
        let children = this.skillDesc.getChildByPath('view/content').children
        children.forEach((item, index) => {
            item.active = false
        })
        let temp = null
        let key = null
        let skillId = null
        for (let i = 0; i < 3; ++i) {
            temp = children[i]
            if (!temp) {
                temp = instantiate(children[0])
                temp.parent = this.skillDesc.getChildByPath('view/content')
            }
            temp.active = true
            let itemInfoData: Map<number, number> = new Map<number, number>();
            for (let j = 0; j < 3; ++j) {
                key = this.curPlanIndex * 100 + (i + 1) * 10 + (j + 1);
                if (data[key]) {
                    skillId = data[key]
                } else {
                    skillId = 0;
                }
                if (!itemInfoData.has(key)) {
                    itemInfoData
                }
                itemInfoData.set(key, skillId)
            }
            temp.getComponent(CoreSkillEntryItem).init(itemInfoData, i + 1)
        }
    }

    showHasSkillItem() {
        let skinData = GM.player.coreInfo.coreSkin
        let skillData = GM.player.coreInfo.coreSkill;
        let temp = null
        let children = this.skillUp.getChildByPath('ScrollView/view/content').children;
        children.forEach((item, index) => {
            item.active = false;
        })
        let skinList: number[] = []
        let opIdArr = [];
        let opId = this.curPlanIndex * 100 + this.selectUpSkillIndex * 10;
        for (let i = 0; i < 3; i++) {
            opId += 1;
            opIdArr.push(opId)
        }
        for (const key in skinData) { if (+key > 0 && 5100 != +key) { skinList.push(+key) } }
        for (let i = 0; i < 3; i++) {
            let selectUpSkillKey = null;
            for (let j = 0; j < 3; j++) {
                selectUpSkillKey = this.curPlanIndex * 100 + (i + 1) * 10 + (j + 1);
                if (skillData[selectUpSkillKey]) {
                    let newKey = null
                    for (const key in skinData) {
                        if (skinData[key] == skillData[selectUpSkillKey]) {
                            newKey = +key
                            let index = skinList.indexOf(newKey)
                            if (opIdArr.indexOf(selectUpSkillKey) == -1) {
                                skinList.splice(index, 1)
                                let skinCfg = excel.Core_CoreSkin[newKey]
                                let arr = []
                                for (let k = 0; k < skinList.length; k++) {
                                    let newSkinCfg = excel.Core_CoreSkin[skinList[k]]
                                    if (newSkinCfg.SkillID == skinCfg.SkillID) {
                                        arr.push(skinList[k])
                                    }
                                }
                                for (let l = 0; l < arr.length; l++) {
                                    let newIndex = skinList.indexOf(arr[l])
                                    skinList.splice(newIndex, 1)
                                }
                            } else {
                                let temp = skinList.splice(index, 1)[0]
                                skinList.unshift(temp)
                            }
                        }
                    }
                }
            }
        }
        let curPlanAndIndexUpSkillIdArr = []
        for (let index = 0; index < opIdArr.length; index++) {
            if (skillData[opIdArr[index]]) {
                curPlanAndIndexUpSkillIdArr.push(excel.Core_CoreSkinLevel[skillData[opIdArr[index]]].Skin_id)
            }
        }
        if (curPlanAndIndexUpSkillIdArr.length > 0) {
            let coreSkinCfg = excel.Core_CoreSkin[curPlanAndIndexUpSkillIdArr[0]].SkillID
            skinList.sort((a, b) => {
                let skinCfgA = excel.Core_CoreSkin[a].SkillID == coreSkinCfg ? 0 : 1
                let skinCfgB = excel.Core_CoreSkin[b].SkillID == coreSkinCfg ? 0 : 1
                if (skinCfgA == skinCfgB) {
                    return excel.Core_CoreSkin[a].ID - excel.Core_CoreSkin[b].ID
                } else {
                    return skinCfgA - skinCfgB
                }
            })
        }
        this.skillUp.getChildByPath('rd_title/rd_count').getComponent(Label).string = curPlanAndIndexUpSkillIdArr.length.toString() + '/' + skinList.length.toString()
        for (let index = 0; index < skinList.length; index++) {
            temp = children[index]
            if (!temp) {
                temp = instantiate(children[0])
                temp.parent = this.skillUp.getChildByPath('ScrollView/view/content')
            }
            temp.active = true
            temp.getComponent(CoreSkillWearableItem).init(skinList[index], this.curPlanIndex, this.selectUpSkillIndex)
        }
    }

    private removeDiscontinuousIndexes(arr: any[], indexes: number[]) {
        // 1. 索引降序排列避免删除错位
        indexes.sort((a, b) => b - a);

        // 2. 遍历删除指定索引
        indexes.forEach(index => {
            if (index >= 0 && index < arr.length) {
                arr.splice(index, 1);
            }
        });
    }


}



