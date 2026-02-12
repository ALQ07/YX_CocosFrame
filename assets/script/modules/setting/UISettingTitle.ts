import { _decorator, Button, Component, Label, macro, Node } from 'cc';
import ScrollViewLoadUtils from '../../../GM/Utils/ScrollViewLoadUtils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISettingTitle')
export class UISettingTitle extends Component {
    private curTitle: number = null
    private funcs: Function[] = []

    private content: Node = null
    private titleLabel: Label = null
    private titleDes: Label = null
    private unlockBtn: Node = null
    private bottomNode: Node = null
    private bottomLabel: Label = null
    private bottomItemNum: Label = null
    private checkBtn: Node = null
    protected onLoad(): void {
        this.content = this.node.getChildByPath('bg-001/TitleList/ScrollView/view/content')
        this.titleLabel = this.node.getChildByPath('bg-001/TitleList/KuangBG/AvatarName').getComponent(Label)
        this.titleDes = this.node.getChildByPath('bg-001/TitleList/KuangBG/bg/Label').getComponent(Label)
        this.bottomNode = this.node.getChildByPath('bg-001/TitleList/bottom')
        this.bottomLabel = this.node.getChildByPath('bg-001/TitleList/bottom/Label').getComponent(Label)
        this.bottomItemNum = this.node.getChildByPath('bg-001/TitleList/bottom/Lock/bg/Label').getComponent(Label)
        this.checkBtn = this.node.getChildByPath('bg-001/TitleList/bottom/check')
        this.unlockBtn = this.node.getChildByPath('bg-001/TitleList/bottom/Lock/Btn_lock')
        this.unlockBtn.on(Button.EventType.CLICK, () => { this.btn_unlock() }, this)
        this.checkBtn.on(Button.EventType.CLICK, () => { this.btn_check() }, this)
        GM.EventMgr.Listen([12801, 12800], (proto, data: any) => {
            if (data.code == 0) {
                this.setData()
                this.setTitleInfo()
            }
            if (data.code == 500) {
                Utils.ShowTip('道具不足')
            }
        }, this)
    }

    start() {
        this.initData()
        this.setData()
        this.setTitleInfo()
    }

    initData() {
        const { nowUseRoleDress, titleMap } = GM.player.roleDressSystem
        let table = excel.Playerinfo_Title
        this.curTitle = nowUseRoleDress.title
        if (nowUseRoleDress.title == 0) {
            this.curTitle = Object.values(table)[0].AvatarId
        }
    }

    setData() {
        this.funcs.forEach(item => this.unschedule(item))
        this.funcs = []
        const { nowUseRoleDress, titleMap } = GM.player.roleDressSystem
        let scrollViewLoad = this.content.getComponent(ScrollViewLoadUtils)
        let table = excel.Playerinfo_Title
        let length = Object.values(table).length
        scrollViewLoad.Load(length, (itemNode, index) => {
            let curId = parseInt(`10${index + 1}`)
            itemNode.getChildByName('Label').getComponent(Label).string = `${table[curId].TitleName}`
            itemNode.getChildByName('lock').active = !titleMap[curId]
            itemNode.getChildByName('check').active = this.curTitle == curId
            itemNode.on(Node.EventType.TOUCH_END, () => {
                this.curTitle = curId
                this.setTitleInfo()
                this.content.children.forEach(item => item.getChildByName('check').active = item === itemNode)
            }, this)
            this.overTime(curId, () => {
                itemNode.getChildByName('lock').active = true
                this.setTitleInfo()
            })
        })
    }

    setTitleInfo() {
        let nowTime = Utils.getNowTime()
        const { nowUseRoleDress, titleMap } = GM.player.roleDressSystem
        let title = titleMap[this.curTitle]
        let duration = (title?.duration || 0) * 1000
        let useTime = (title?.useTime || 0) * 1000
        const itemNum = GM.player.bagMap[this.curTitle]?.itemNum || 0
        let table = excel.Playerinfo_Title
        let condition = table[this.curTitle].Condition[0][0] - 1
        this.titleLabel.string = `${table[this.curTitle].TitleName}`
        this.titleDes.string = `${table[this.curTitle].desc}`
        this.bottomNode.children.forEach(item => item.active = false)
        if (title && nowTime - useTime < duration) {
            if (this.curTitle != nowUseRoleDress.title) {
                this.bottomNode.children[2].active = true
            }
            return
        }
        this.bottomNode.children[condition].active = true
        this.bottomLabel.string = `${table[this.curTitle].desc}`
        this.bottomItemNum.string = `${itemNum}/1`
    }

    overTime(id: number, cb?: Function) {
        const { nowUseRoleDress, titleMap } = GM.player.roleDressSystem
        let title = titleMap[id]
        if (!title) return
        let { duration, useTime } = title
        const callback = () => {
            useTime *= 1000; duration *= 1000
            let nowTime = Utils.getNowTime()
            if (nowTime - useTime >= duration) {
                // 过期
                this.unschedule(callback)
                cb && cb()
            }
        }
        this.funcs.push(callback)
        this.schedule(callback, 1, macro.REPEAT_FOREVER, 0.01)
    }

    btn_unlock() {
        if (!this.curTitle) return
        GM.Network.SendMsg(12801, { roleDressType: 4, roleDressId: this.curTitle }, (proto: number, data: any) => {

        }, this);
    }

    btn_check() {
        GM.Network.SendMsg(12800, { roleDressType: 4, roleDressId: this.curTitle }, (proto: number, data: any) => {

        }, this);
    }
}


