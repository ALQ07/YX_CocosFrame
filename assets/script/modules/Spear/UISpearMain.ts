import { _decorator, Button, Component, instantiate, Node, Prefab } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;
export interface UISpearMainUIArg extends UIArg {
    //是否直接切换到枪械激活
    changetoCoat?: boolean;
}
/***枪械养成系统主界面 */
@ccclass('UISpearMain')
export class UISpearMain extends Component {
    private closeBtn: Node = null;
    private researchBtn: Node = null;
    private coatingBtn: Node = null;
    private contentNode: Node = null;
    private researchNode: Node = null;
    // private coatingNode: Node = null;
    private spearCoating: Node = null;


    protected onLoad(): void {
        this.initNode();
        this.initEvent();
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        this.loadViewByType('modules/Spear/prefab/UISpearResearch', 0);
        let arg = this.node.getComponent(UIComponent).arg;
        if (arg && arg.changetoCoat) {
            //切换到枪械解锁界面
            this.coatingCallback();
        }
    }

    start() { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.closeBtn = utils.getObj('BtnGroup/btn_tuichu', this.node);
        this.researchBtn = utils.getObj('BtnGroup/btn_yanfa', this.node);
        this.coatingBtn = utils.getObj('BtnGroup/btn_skin', this.node);
        this.contentNode = utils.getObj('Content', this.node);
        this.spearCoating = utils.getObj('UISpearCoating', this.node);
    }

    initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.researchBtn.on(Button.EventType.CLICK, () => {
            this.researchCallback();
        }, this);
        this.coatingBtn.on(Button.EventType.CLICK, () => {
            this.coatingCallback();
        }, this);
    }
    researchCallback(): void {
        this.spearCoating.active = false
        this.researchBtn.getChildByPath('spriteFrame').active = true; //显示选中状态
        this.coatingBtn.getChildByPath('spriteFrame').active = false; //隐藏选中状态
        if (!this.researchNode)
            this.loadViewByType('modules/Spear/prefab/UISpearResearch', 0);
        else {
            this.researchNode.active = true;
            // if (this.coatingNode)
            //     this.coatingNode.active = false;
        }
    }
    coatingCallback(): void {
        this.spearCoating.active = true
        this.researchBtn.getChildByPath('spriteFrame').active = false; //显示选中状态
        this.coatingBtn.getChildByPath('spriteFrame').active = true; //隐藏选中状态
        // if (!this.coatingNode)
        //     this.loadViewByType('modules/Spear/prefab/UISpearCoating', 1);
        // else {
        //     this.coatingNode.active = true;
        //     if (this.researchNode)
        //         this.researchNode.active = false;
        // }
    }

    loadViewByType(path: string, type: number) {
        GM.ResMgr.Res.load(path, Prefab, (err, prefab: Prefab) => {
            if (err) {
                Utils.ShowTip(path + '---加载失败')
            }
            else {
                if (type == 0) {        //研发界面
                    this.researchNode = instantiate(prefab);
                    this.researchNode.parent = this.contentNode;
                }
                else if (type == 1) {   //涂装库界面
                    // this.coatingNode = instantiate(prefab);
                    // this.coatingNode.parent = this.contentNode;
                }

            }
        })
    }

}


