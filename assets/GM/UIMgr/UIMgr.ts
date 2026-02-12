import { Camera, Component, error, instantiate, Label, Node, NodePool, Prefab, Size, UITransform, Widget } from "cc";
import GM from "../GM";
import { eUIType, UIComponent } from "./UIComponent";

export class UIResult {
    public data: any = null;
    public ui: any = null;
    public completed(ui: UIComponent) {

    }
}

export interface UIArg {
    closeCB?: (data: UIArg) => void;   //关闭回调
    openCB?: (ui: UIComponent) => void; //打开回调
    closeData?: any;                   //关闭时传递的数据
};

export interface UIResult {
    onCompleted?: (error: string | null, node: Node, arg: UIArg, ui: UIComponent) => void;
}

/**
 * UI管理
 */
export default class UIMgr {
    //记录当前ui信息
    private uiInfos: { [key: string]: Node } = {};
    private uiList: { [key: string]: { [key: string]: Node } } = {};

    private layers: Node[] = [];

    private uiRoot: Node;
    private uiCache: { [key: string]: NodePool } = {};
    private maskForUIOpening: Node;
    private loadingNode: Node;

    private uiCamera: Camera;


    private static instance: UIMgr;

    public static getInstance(): UIMgr {
        if (!UIMgr.instance) {
            UIMgr.instance = new UIMgr();
        }
        return UIMgr.instance;
    }

    //构造方法
    protected constructor() {

    }

    //初始化
    public init(mianNode: Node): void {
        const canvas = mianNode.getChildByName("Canvas");
        this.uiRoot = canvas.getChildByName("UIRoot");
        this.uiCamera = canvas.getChildByName("Camera").getComponent(Camera);
        this.maskForUIOpening = canvas.getChildByName("MaskForUIOpening");
        this.loadingNode = canvas.getChildByName("Loading");
        const screenSize = GM.SDKMgr.System.GetScreenInfo();
        this.uiRoot.getComponent(UITransform).contentSize = new Size(screenSize.width, screenSize.height);
        //
        Object.keys(eUIType).forEach((one, index) => {
            console.assert(parseInt(eUIType[one]) == index, "UIMgr error: eUIType 不是连续的枚举！");
            const uiTypeNode = new Node();
            uiTypeNode.name = one;
            this.layers.push(uiTypeNode);
            this.uiRoot.addChild(uiTypeNode);
            let wid = uiTypeNode.addComponent(Widget);
            wid.isAlignTop = true;
            wid.isAlignBottom = true;
            wid.isAlignLeft = true;
            wid.isAlignRight = true;
            wid.top = 0;
            wid.bottom = 0;
            wid.left = 0;
            wid.right = 0;
        });
    }
    public isIdle(): boolean {
        return !Object.keys(eUIType).some((one, index) =>
            this.layers[parseInt(eUIType[one])].children.some(child => child.name != "UIBgFight" && child.name != "UIHome" && child.name != "UIFightClickTips")
        );
    }

    /**
     * 获取UI相机
     */
    public getCamera(): Camera {
        return this.uiCamera;
    }

    /**
     * 获取顶层UI节点仅包括eUIType.UI和eUIType.UI2优先获取UI2
     */
    public getTopUI() {
        let top: Node = null;
        let uiTypeNode = this.layers[eUIType.UI2];
        if (uiTypeNode.active) {
            uiTypeNode.children.forEach(child => {
                if (child.active) {
                    top = child;
                    return;
                }
            });
        }
        if (top) {
            return top;
        }
        uiTypeNode = this.layers[eUIType.UI];
        if (uiTypeNode.active) {
            uiTypeNode.children.forEach(child => {
                if (child.active) {
                    top = child;
                    return;
                }
            });
        }
        // console.log(top);
        return top;
    }

    /**
     * 判断UI类型的UI是否为空
     * @param type 
     * @returns 
     */
    public IsUIEmpty(type: number) {
        let state = true;
        let uiTypeNode: Node = this.layers[type];
        if (uiTypeNode.active) {
            uiTypeNode.children.forEach(child => {
                if (child.active) {
                    state = false;
                    return;
                }
            });
        }
        return state;
    }

    /**
     * 显示loading
     */
    public ShowLoading(txt: string = '正在加载中...') {
        if (this.loadingNode && this.loadingNode.isValid) {
            this.loadingNode.getChildByPath('Node/label').getComponent(Label).string = txt;
            this.loadingNode.active = true;
        }
    }

    /**
     * 隐藏loading
     */
    public HideLoading() {
        if (this.loadingNode && this.loadingNode.isValid) {
            this.loadingNode.getChildByPath('Node/label').getComponent(Label).string = '';
            this.loadingNode.active = false;
        }
    }

    /**
     * 异步打开UI组件
     *
     * @param uiOpt 打开UI所需的选项，包括名称和预制体
     * @param data UI组件接收的数据
     * @param afterClose UI组件关闭后的回调函数
     * @param openCB UI组件打开时的回调函数，返回节点对象
     * @returns 返回一个UI组件对象
     */
    public async Open(uiOpt: { name: string, prefab: string }, data?: UIArg, afterClose?: Function, openCB?: (error: string, uiComp: UIComponent) => void): Promise<UIComponent> {
        console.log(`[UIMgr.Open]try open, name:${uiOpt.name} prefab:${uiOpt.prefab}`);
        const ret: UIResult = new UIResult();

        this.maskForUIOpening.active = true;

        let uiNode: Node = null;
        let uiComp: UIComponent = null;
        let errStr = null;
        if (this.uiCache[uiOpt.prefab]) {
            uiNode = this.uiCache[uiOpt.prefab].get();
        }

        do {
            if (!uiNode) {
                let uiPrefab = GM.ResMgr.Res.get(uiOpt.prefab, Prefab);
                if (!uiPrefab) {
                    uiPrefab = await GM.ResMgr.AsyncRes.load(uiOpt.prefab) as Prefab;
                    if (!uiPrefab) {
                        errStr = "[UIMgr.Open]load ui prefab failed, prefab: " + uiOpt.prefab;
                        break;
                    }
                }

                uiNode = instantiate(uiPrefab);
                uiComp = uiNode.getComponent(UIComponent);
                if (uiComp && uiComp.cache) {
                    if (!this.uiCache[uiOpt.prefab]) {
                        this.uiCache[uiOpt.prefab] = new NodePool(uiOpt.prefab);
                    }
                    this.uiCache[uiOpt.prefab].put(uiNode);
                    console.log(`[UIMgr.Open] cache, name:${uiOpt.name} prefab:${uiComp.prefabUrl}`);
                    return await this.Open(uiOpt, data);
                }
            }


            if (!uiComp) {
                uiComp = uiNode.getComponent(UIComponent);
            }

            if (!uiComp) {
                errStr = "[UIMgr.Open] error: invalid ui, have no UIComponent! " + uiComp.prefabUrl;
                break;
            }

            uiNode.name = uiOpt.name;
            uiComp.arg = data as UIArg;
            uiComp.prefabUrl = uiOpt.prefab;
            uiComp.afterClose = afterClose;

            if (this.layers[uiComp.uiType]) {
                let layer = this.layers[uiComp.uiType];
                this.CheckUIPropertyOnUIOpen(uiNode);//在UI打开时检查属性，并处理相应逻辑
                if (this.uiInfos[uiNode.uuid]) {
                    console.assert(!!uiNode.parent, "Must have parent node!");
                    console.assert(!uiComp.multipleInstance, "Must be false == multipleInstance !");
                } else {
                    this.uiInfos[uiNode.uuid] = uiNode;
                    if (!this.uiList[uiOpt.name]) {
                        this.uiList[uiOpt.name] = {};
                    }
                    this.uiList[uiOpt.name][uiNode.uuid] = uiNode;
                    let ui = null;
                    // if (uiOpt.script) {
                    //   ui = uiNode.addComponent(uiOpt.script);
                    // }
                    ui = uiNode.getComponent(UIComponent);
                    layer.addChild(uiNode);
                    ret.ui = ui;
                    ret.completed(ui);

                    GM.EventMgr.Emit(GM.EventMgr.EventList.UI_TYPE_UI_OPEN, uiNode);

                    if (GM.SDKMgr.AD.IsShowBanner() && ui.showBannerAD) {
                        GM.SDKMgr.AD.ShowBanner();
                    }
                }
                // this.uiInfos[uiNode.uuid] = uiNode;
                // let ui = null;
                // if (uiOpt.name) {
                //     ui = uiNode.getComponent(uiOpt.name);
                // }
                // layer.addChild(uiNode);
                console.log(`[UIMgr.Open] opened, name:${uiOpt.name} prefab:${uiComp.prefabUrl}`);
            } else {
                uiNode.destroy();
                uiNode = null;
                errStr = "[UIMgr.Open] error: invalid ui type! " + uiComp.prefabUrl;
                break;
            }
        } while (false);

        this.maskForUIOpening.active = false;
        if (openCB) {
            openCB(null, uiComp);
        }
        return uiComp;
    }

    /**
     * 关闭一个UI Node
     * @param UIObject 继承自UIBase的对象
     */
    public Close(uiNode: Node) {
        if (!uiNode) return;

        const uiBase = uiNode.getComponent(UIComponent);
        if (uiBase) {
            this.CheckUIPropertyOnUIClose(uiNode);
            if (uiNode && uiNode.isValid && this.uiInfos[uiNode.uuid]) {
                delete this.uiInfos[uiNode.uuid];

                if (uiBase.cache) {
                    this.uiCache[uiBase.prefabUrl].put(uiNode);
                } else {
                    uiNode.removeFromParent();
                    uiNode.destroy();
                    uiNode = null;
                }
            }


            if (uiBase.afterClose) {
                uiBase.afterClose();
            }
        } else {
            error("UIMgr.Open error: invalid ui type! " + uiNode.name);
        }
    }

    /**
     * 查找UI
     * @param c 类型 如 UIHome
     */
    public FindByClass(c: { new(data: any): Component; }): Node {
        let retNode = this.uiRoot.getComponentInChildren(c)?.node;
        return retNode;
    }

    /**
     * 查找UI（只能查找单例UI，即UIComponent.multipleInstance = false的UI）
     * @param p 资源路径名 如 Module/Login/UILogin
     */
    public FindByClassByPrefabeUrl(p: string): Node {
        for (const key in this.uiInfos) {
            const uiNode = this.uiInfos[key];
            const uiBase = uiNode.getComponent(UIComponent);
            if (!uiBase.multipleInstance && uiBase.prefabUrl == p) {
                return uiNode;
            }
        }
        return null;
    }

    private CheckUIPropertyOnUIOpen(uiNode: Node) {
        //检查multipleInstance属性
        const uiBase = uiNode.getComponent(UIComponent);
        if (!uiBase.multipleInstance) {
            const uiNodeParent = uiNode.parent;
            if (uiNodeParent) {
                uiNode.setSiblingIndex(uiNodeParent.children.length - 1);//置顶
            }
            uiNode.active = true;//显示
        }
        if (uiBase.allInactive) {
            //需要隐藏所有的下级ui
            this.UpdateUIActiveByUIProperty(uiNode, false);
        }
        //todo...其他检查
    }

    private CheckUIPropertyOnUIClose(uiNode: Node) {
        const uiBase = uiNode.getComponent(UIComponent);
        if (uiBase.allInactive) {//需要显示下级ui
            this.UpdateUIActiveByUIProperty(uiNode, true);
        }
    }

    /**
     * 判断指定ui层是否为空
     */
    public CheckUIChildrenNum(uitype: eUIType) {
        let num = this.layers[uitype].children.length;
        return num == 0;
    }

    /**
     * 根据UI的属性来，在每次打开或者关闭时更新UI的遮挡关系，以优化显示性能。
     *      按照层级从顶层至底层的顺序开始搜索整个UI列表，找到目标节点的下一个节点开始处理每个UI是否要显示或者影藏。
     * @param targetUiNode 用来定位从什么节点开始执行active更新。
     * @param active 
     */
    private UpdateUIActiveByUIProperty(targetUiNode: Node, active: boolean) {
        let lastUIAllInactive = false;
        let findNode = targetUiNode.parent ? false : true;//如果是已经在显示队列的UI需要查找，新UI不需要查找。
        const uiBase = targetUiNode.getComponent(UIComponent);
        for (let layerIndex = uiBase.uiType; layerIndex >= 0; layerIndex--) {
            const uiTypeRootNode = this.layers[layerIndex];
            for (let nodeIndex = uiTypeRootNode.children.length - 1; nodeIndex >= 0; nodeIndex--) {
                const uiNode = uiTypeRootNode.children[nodeIndex];
                if (!findNode && uiNode == targetUiNode) {
                    findNode = true;
                    continue;
                }
                if (findNode) {
                    if (active) {
                        const uiBase = uiNode.getComponent(UIComponent);
                        uiNode.active = !lastUIAllInactive || uiBase.keepActive;
                        lastUIAllInactive = lastUIAllInactive || uiBase.allInactive;
                    }
                    else {
                        const uiBase = uiNode.getComponent(UIComponent);
                        uiNode.active = uiBase.keepActive || false;
                    }
                }
            }
        }
    }

    /**
     * 关闭所有二级UI
     */
    public CloseAllUI2() {
        const ui2Root = this.uiRoot.getChildByName('UI2');
        while (ui2Root.children.length > 0) {
            const ui = ui2Root.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid]) {
                delete this.uiInfos[ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
    }

    /**
     * 关闭所有三级UI
     */
    public CloseAllUI3() {
        const ui3Root = this.uiRoot.getChildByName('UI3');
        while (ui3Root.children.length > 0) {
            const ui = ui3Root.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid]) {
                delete this.uiInfos[ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
    }

    /**
    * 关闭所有UI，UI2, UI3,Tips
    */
    CloseAllUI(except: { name: string, prefab: string }[] = []) {
        const uiRoot = this.uiRoot.getChildByName('UI');
        const ui2Root = this.uiRoot.getChildByName('UI2');
        const ui3Root = this.uiRoot.getChildByName('UI3');
        const ui4Tips = this.uiRoot.getChildByName('Tips');
        while (uiRoot.children.length > 0) {
            const ui = uiRoot.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid] && except.findIndex(item => item.name == ui.name) == -1) {
                delete this.uiInfos[ui.uuid];
                delete this.uiList[ui.name][ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
        while (ui2Root.children.length > 0) {
            const ui = ui2Root.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid] && except.findIndex(item => item.name == ui.name) == -1) {
                delete this.uiInfos[ui.uuid];
                delete this.uiList[ui.name][ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
        while (ui3Root.children.length > 0) {
            const ui = ui3Root.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid] && except.findIndex(item => item.name == ui.name) == -1) {
                delete this.uiInfos[ui.uuid];
                delete this.uiList[ui.name][ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
        while (ui4Tips.children.length > 0) {
            const ui = ui4Tips.children[0];
            if (ui && ui.isValid && this.uiInfos[ui.uuid] && except.findIndex(item => item.name == ui.name) == -1) {
                delete this.uiInfos[ui.uuid];
                delete this.uiList[ui.name][ui.uuid];
                ui.removeFromParent();
                ui.destroy();
            }
        }
    }

    /**
     * 关闭所有的UI
     */
    public Clear() {
        console.log("UIMgr.Clear");
        for (const key in this.uiInfos) {
            const uiNode = this.uiInfos[key];
            uiNode.removeFromParent();
            uiNode.destroy();
        }
        this.uiInfos = {};
    }

    /**
     * 关闭指定UI上方的UI
     *
     * @param ui 需要关闭上方UI的Node对象
     * @returns 无返回值
     */
    CloseTo(ui: Node) {
        const uiBase = ui.getComponent(UIComponent);
        if (!uiBase) {
            error("UIMgr.CloseTo 错误：无效的UI类型！" + ui.name);
            return;
        }

        const uiType = uiBase.uiType;
        const uiTypeRootNode = this.layers[uiType];
        const index = uiTypeRootNode.children.indexOf(ui);

        if (index === -1) {
            error("UIMgr.CloseTo 错误：在其所在层中未找到UI！" + ui.name);
            return;
        }

        // 关闭指定UI上方的UI
        for (let i = uiTypeRootNode.children.length - 1; i > index; i--) {
            const uiNode = uiTypeRootNode.children[i];
            if (uiNode && uiNode.isValid && this.uiInfos[uiNode.uuid]) {
                this.Close(uiNode);
            }
        }
    }
} 