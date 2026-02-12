import { _decorator, Button, color, Component, EventTouch, instantiate, Label, Node, Prefab } from 'cc';
import { CocosUtils } from '../../../../GM/Utils/CocosUtils';
import GM from '../../../../GM/GM';
import { UIComponent } from '../../../../GM/UIMgr/UIComponent';
import Utils from '../../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface ShowTabData {
    /**标题切页不变则传string */
    titleNames: string | string[],
    tabNames: string[],
    views: { name: string, prefab: string }[];
    /**下标从0开始 */
    defaultSelectTabIndex?: number;
    otherData: any,//子页面打开需要的数据 不需要额外数据就赋值为null
}

export interface ShowTabView {
    changeView(tabName: string);
}

@ccclass('UIShowTab')
export class UIShowTab extends Component {
    private titleLab: Label = null;
    private closeBtn: Node = null;
    private contentNode: Node = null;
    private listNode: Node = null;

    private _showTabData: ShowTabData;
    private _selectTabIndex: number = 0;        //默认为0
    private _lastTabIndex: number;              //默认为未定义

    protected onLoad(): void {
        this._showTabData = this.node.getComponent(UIComponent).arg;
        this.initNode();
        this.initTabUI();
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.defaultTabIndexHandler();
        this.changeView(this._selectTabIndex);
    }

    defaultTabIndexHandler() {
        if (!!this._showTabData.defaultSelectTabIndex) {
            this._selectTabIndex = this._showTabData.defaultSelectTabIndex;
        }
    }

    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.titleLab = utils.getObj('bg/titleBg/title', this.node, Label);
        this.closeBtn = utils.getObj('bg/closeBtn', this.node);
        this.contentNode = utils.getObj('bg/content', this.node);
        this.listNode = utils.getObj('bg/tabScv/view/content', this.node);
    }

    getTitleName() {
        if (Array.isArray(this._showTabData.titleNames))
            return this._showTabData.titleNames[this._selectTabIndex];
        return this._showTabData.titleNames;
    }

    initTabUI() {
        let children = this.listNode.children;
        let seedNode = children[0];
        seedNode.active = false;

        this._showTabData.tabNames.forEach((value, index) => {
            let item = children[index];
            if (!item) {
                item = instantiate(seedNode);
                item.parent = this.listNode;
            }
            item.active = true;
            item.name = value;
            this.setTabItem(item, index, value);
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, this.changeView, this);
        });
    }

    setTabItem(item: Node, index: number, name?: string) {
        let selectBg = item.getChildByPath('select');
        let tabName = item.getChildByPath('tabName').getComponent(Label);
        selectBg.active = index === this._selectTabIndex;
        if (name) {
            tabName.string = name;
            let selectLabel: Node = selectBg.getChildByName('Label');
            if (selectLabel) {
                //字体不一样
                selectLabel.getComponent(Label).string = name;
            }
        }
        tabName.color = selectBg.active ? color('#ffffff') : color('#838181');
        if (this.node.name == 'UIShowTabBottom') tabName.color = selectBg.active ? color('#431F0D') : color('#CBD3DC');
    }

    changeView(selectIndex: number)
    changeView(e: EventTouch | number) {
        let index = typeof e === 'number' ? e : this.listNode.children.indexOf(e.target);
        if (index > -1) {
            this._selectTabIndex = index;
            this.titleLab.string = this.getTitleName();
            this.setTabsState();
            this.loadViewByIndex(this._selectTabIndex);
        }
    }

    setTabsState() {
        this.listNode.children.forEach((item, index) => { this.setTabItem(item, index) });
    }

    loadViewByIndex(index: number) {
        if (index === this._lastTabIndex) return;
        this._lastTabIndex = index;

        let overOne = this._showTabData.views.length > 1;
        let finalIndex = overOne ? index : 0;
        let view = this._showTabData.views[finalIndex];
        if (!view) return;
        if (!this[`_view${finalIndex}`]) {
            this.contentNode.children.forEach(item => item.active = false);
            GM.ResMgr.Res.load(view.prefab, Prefab, (err, prefab: Prefab) => {
                if (err) {
                    Utils.ShowTip(view.prefab + '---加载失败')
                }
                else {
                    this[`_view${finalIndex}`] = instantiate(prefab);
                    this[`_view${finalIndex}`].parent = this.contentNode;
                    this.subChangeView(this[`_view${finalIndex}`], view.name, this._showTabData.tabNames[index]);
                }
            })
        } else {
            this._showTabData.views.forEach((item, i) => {
                if (i === index || this._showTabData.views.length === 1) { /**脚本名与预制体名需一致 */
                    this[`_view${i}`].active = true;
                    this.subChangeView(this[`_view${i}`], item.name, this._showTabData.tabNames[index]);
                } else {
                    this[`_view${i}`] && (this[`_view${i}`].active = false);
                }
            });
        }
    }

    subChangeView(node: any, jsName: string, tabName: string) {
        if (node) {
            let obj = node.getComponent(jsName);
            if (obj?.changeView) {
                obj?.changeView(tabName);
            }
        }
    }
}


