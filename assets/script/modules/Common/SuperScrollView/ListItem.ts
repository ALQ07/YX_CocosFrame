
import { _decorator, Component, Enum, Node, UITransform, Sprite, SpriteFrame, Button, Tween, tween, Vec3 } from 'cc';


import SuperScrollView from './SuperScrollView';
import { DEV } from 'cc/env';

enum SelectedType {
    NONE = 0,
    TOGGLE = 1,
    SWITCH = 2,
}

const { ccclass, disallowMultiple, menu, executionOrder, property } = _decorator;

@ccclass('ListItem')
@disallowMultiple()
@menu('自定义组件/List Item')
@executionOrder(-5001)          //先于List

export default class ListItem extends Component {
    //图标
    @property({ type: Sprite, tooltip: DEV && '图标' })
    icon: Sprite = null;
    //标题
    @property({ type: Node, tooltip: DEV && '标题' })
    title: Node = null;
    //选择模式
    @property({
        type: Enum(SelectedType),
        tooltip: DEV && '选择模式'
    })
    selectedMode: SelectedType = SelectedType.NONE;
    //被选标志
    @property({
        type: Node, tooltip: DEV && '被选标志',
        visible() { return this.selectedMode > SelectedType.NONE }
    })
    selectedFlag: Node = null;
    //被选择的SpriteFrame
    @property({
        type: SpriteFrame, tooltip: DEV && '被选择的SpriteFrame',
        visible() { return this.selectedMode == SelectedType.SWITCH }
    })
    selectedSpriteFrame: SpriteFrame = null;
    //未被选择的SpriteFrame
    _unselectedSpriteFrame: SpriteFrame = null;
    //自适应尺寸
    @property({
        tooltip: DEV && '自适应尺寸（宽或高）',
    })
    adaptiveSize: boolean = false;
    //选择
    _selected: boolean = false;
    set selected(val: boolean) {
        this._selected = val;
        if (!this.selectedFlag)
            return;
        switch (this.selectedMode) {
            case SelectedType.TOGGLE:
                this.selectedFlag.active = val;
                break;
            case SelectedType.SWITCH:
                let sp: Sprite = this.selectedFlag.getComponent(Sprite);
                if (sp)
                    sp.spriteFrame = val ? this.selectedSpriteFrame : this._unselectedSpriteFrame;
                break;
        }
    }
    get selected() {
        return this._selected;
    }
    //按钮组件
    private _btnCom: any;
    get btnCom() {
        if (!this._btnCom)
            this._btnCom = this.node.getComponent(Button);
        return this._btnCom;
    }
    //依赖的List组件
    public list: SuperScrollView;
    //是否已经注册过事件
    private _eventReg = false;
    //序列id
    public listId: number;

    onLoad() {
        // //没有按钮组件的话，selectedFlag无效
        // if (!this.btnCom)
        //     this.selectedMode == SelectedType.NONE;
        //有选择模式时，保存相应的东西
        if (this.selectedMode == SelectedType.SWITCH) {
            let com: Sprite = this.selectedFlag.getComponent(Sprite);
            this._unselectedSpriteFrame = com.spriteFrame;
        }
    }

    onDestroy() {
        this.node.off(Node.EventType.SIZE_CHANGED, this._onSizeChange, this);
    }

    _registerEvent() {
        if (!this._eventReg) {
            if (this.btnCom && this.list.selectedMode > 0) {
                this.btnCom.clickEvents.unshift(this.createEvt(this, 'onClickThis'));
            }
            if (this.adaptiveSize) {
                this.node.on(Node.EventType.SIZE_CHANGED, this._onSizeChange, this);
            }
            this._eventReg = true;
        }
    }

    _onSizeChange() {
        this.list._onItemAdaptive(this.node);
    }
    /**
     * 创建事件
     * @param {Component} component 组件脚本
     * @param {string} handlerName 触发函数名称
     * @param {Node} node 组件所在node（不传的情况下取component.node）
     * @returns Component.EventHandler
     */
    createEvt(component: Component, handlerName: string, node: Node = null) {
        if (!component.isValid)
            return;//有些异步加载的，节点以及销毁了。
        component['comName'] = component['comName'] || component.name.match(/\<(.*?)\>/g).pop().replace(/\<|>/g, '');
        let evt = new Component.EventHandler();
        evt.target = node || component.node;
        evt.component = component['comName'];
        evt.handler = handlerName;
        return evt;
    }

    showAni(aniType: number, callFunc: Function, del: boolean) {
        let acts: any[];
        let act: Tween<any>;
        switch (aniType) {
            case 0: //向上消失
                act = tween().to(0.2, { scale: new Vec3(0.7, 0.7, 1) })
                act.then(tween().by(0.3, { position: new Vec3(0, this.node.getComponent(UITransform).height * 2) }))
                // acts = [
                //     scaleTo(.2, .7),
                //     moveBy(.3, 0, this.node.height * 2),
                // ];
                break;
            case 1: //向右消失
                act = tween().to(0.2, { scale: new Vec3(0.7, 0.7, 1) })
                act.then(tween().by(0.3, { position: new Vec3(this.node.getComponent(UITransform).width * 2, 0) }))
                // acts = [
                //     scaleTo(.2, .7),
                //     moveBy(.3, this.node.width * 2, 0),
                // ];
                break;
            case 2: //向下消失
                act = tween().to(0.2, { scale: new Vec3(0.7, 0.7, 1) })
                act.then(tween().by(0.3, { position: new Vec3(0, this.node.getComponent(UITransform).height * -2) }))
                // acts = [
                //     scaleTo(.2, .7),
                //     moveBy(.3, 0, this.node.height * -2),
                // ];
                break;
            case 3: //向左消失
                act = tween().to(0.2, { scale: new Vec3(0.7, 0.7, 1) })
                act.then(tween().by(0.3, { position: new Vec3(this.node.getComponent(UITransform).width * -2, 0) }))
                // acts = [
                //     scaleTo(.2, .7),
                //     moveBy(.3, this.node.width * -2, 0),
                // ];
                break;
            default: //默认：缩小消失
                act = tween().to(0.3, { scale: new Vec3(0.1, 0.1, 1) })
                // acts = [
                //     scaleTo(.3, .1),
                // ];
                break;
        }
        if (callFunc || del) {
            act.then(tween.call(() => {
                if (del) {
                    this.list._delSingleItem(this.node);
                    for (let n: number = this.list.displayData.length - 1; n >= 0; n--) {
                        if (this.list.displayData[n].id == this.listId) {
                            this.list.displayData.splice(n, 1);
                            break;
                        }
                    }
                }
                callFunc();
            }))
            // acts.push(callFunc(() => {
            //     if (del) {
            //         this.list._delSingleItem(this.node);
            //         for (let n: number = this.list.displayData.length - 1; n >= 0; n--) {
            //             if (this.list.displayData[n].id == this.listId) {
            //                 this.list.displayData.splice(n, 1);
            //                 break;
            //             }
            //         }
            //     }
            //     callFunc();
            // }));
        }
        act.clone(this.node).start()
        // this.node.runAction(sequence(acts));
    }

    onClickThis() {
        this.list.selectedId = this.listId;
    }

}
