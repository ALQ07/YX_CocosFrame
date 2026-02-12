import { _decorator, Button, Component, Label, Node } from 'cc';
import { UIChatParticulars } from './UIChatParticulars';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import Utils from 'db://assets/GM/Utils/Utils';
import GM from 'db://assets/GM/GM';
const { ccclass, property } = _decorator;

export interface UIShowTabChatData {
    index?: number;//索引
    titleNames: string[],
    isLock: boolean[],//是否锁定ta
    otherData: any,
}

@ccclass('UIShowTabChat')
export class UIShowTabChat extends Component {
    private clickBtnPar: Node = null
    private UIChatParticulars: UIChatParticulars = null;
    private closeBtn: Node = null;
    private title: Label = null;
    private curIndex: number = 0

    protected onLoad(): void {
        let data = this.node.getComponent(UIComponent).arg as UIShowTabChatData;
        this.curIndex = data.index
        this.clickBtnPar = this.node.getChildByPath('btnGroup/view/content');
        this.closeBtn = this.node.getChildByPath('bg/title/Btn_close');
        this.title = this.node.getChildByPath('bg/title').getComponent(Label);
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this)
        this.UIChatParticulars = this.node.getChildByPath('UIChatParticulars').getComponent(UIChatParticulars);
        for (let index = 0; index < data.titleNames.length; index++) {
            // this.clickBtnPar.children[index].active = index != 1;
            this.clickBtnPar.children[index].getChildByPath('bg/layout/tltie').getComponent(Label).string = data.titleNames[index]
            this.clickBtnPar.children[index].getChildByPath('check/tltie').getComponent(Label).string = data.titleNames[index]
            this.clickBtnPar.children[index].getChildByPath('bg/layout/lock').active = !data.isLock[index]
            this.clickBtnPar.children[index].getChildByPath('red').active = index === 3
        }
        this.clickBtnPar.children.forEach((item, index) => {
            item.on(Button.EventType.CLICK, () => {
                if (this.curIndex == index) return
                this.curIndex = index;
                if (!data.isLock[index]) {
                    Utils.ShowTip('暂未解锁')
                    return
                }
                this.UIChatParticulars.changeView(index)
                this.showBtnInfo()
                this.showInfo()
            })
        }, this)
    }

    start() {
        this.showInfo()
        this.showBtnInfo()
    }

    showBtnInfo() {
        this.clickBtnPar.children.forEach((item, index) => {
            item.getChildByPath('check').active = this.curIndex == index;
        }, this)
    }

    showInfo() {
        let data = this.node.getComponent(UIComponent).arg
        this.UIChatParticulars.changeView(this.curIndex)
        this.title.string = data.titleNames[this.curIndex]
    }

    update(deltaTime: number) {

    }
}


