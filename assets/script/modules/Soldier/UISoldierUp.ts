import { _decorator, Button, Component, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { UiSoldierRiseStar } from './UiSoldierRiseStar';
import { UISoldierRiseLevel } from './UISoldierRiseLevel';
import { riseLevelRed } from './riseLevelRed';
import { riseStarRed } from './riseStarRed';
const { ccclass, property } = _decorator;
export interface SoldierUpUIArg extends UIArg {
    soldierId: number;//佣兵id
}
@ccclass('UISoldierUp')
export class UISoldierUp extends Component {
    private soldierId: number;
    private curPage: number = 0;
    private riseLevelPageInit: boolean = false;

    private riseStarLayer: Node;
    private riseLevelLayer: Node;
    private riseStarBtn: Node;
    private riseStarBtnCheck: Node;
    private riseLevelBtn: Node;
    private riseLevelBtnCheck: Node;
    protected onLoad(): void {
        this.soldierId = this.node.getComponent(UIComponent).arg.soldierId;
        this.riseStarLayer = this.node.getChildByName("riseStar");
        this.riseLevelLayer = this.node.getChildByName("riseLevel");
        this.riseStarBtn = this.node.getChildByName("btn_riseStar");
        this.riseLevelBtn = this.node.getChildByName("btn_riseLevel");
        this.riseStarBtn.getChildByName('red').getComponent(riseStarRed).id = this.soldierId;
        this.riseLevelBtn.getChildByName('red').getComponent(riseLevelRed).id = this.soldierId;
        this.riseStarBtnCheck = this.riseStarBtn.getChildByName("check");
        this.riseLevelBtnCheck = this.riseLevelBtn.getChildByName("check");
    }
    start() {
        this.riseStarLayer.getComponent(UiSoldierRiseStar).Init(this.soldierId);
        this.SetButton();
    }
    SetButton(): void {
        this.SetCloseButton();
        this.SetSwitchButton();
    }
    //关闭按钮
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath("title/btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //切换页面
    SetSwitchButton(): void {
        this.riseStarBtn.on(Button.EventType.CLICK, () => {
            if (this.curPage == 0) {
                return;
            }
            this.curPage = 0;
            this.riseLevelLayer.active = false;
            this.riseStarLayer.active = true;
            this.riseLevelBtnCheck.active = false;
            this.riseStarBtnCheck.active = true;
        })
        this.riseLevelBtn.on(Button.EventType.CLICK, () => {
            if (this.curPage == 1) {
                return;
            }
            this.curPage = 1;
            if (!this.riseLevelPageInit) {
                //初始化页面
                this.riseLevelLayer.getComponent(UISoldierRiseLevel).Init(this.soldierId)
                this.riseLevelPageInit = true;
            }
            this.riseLevelLayer.active = true;
            this.riseStarLayer.active = false;
            this.riseLevelBtnCheck.active = true;
            this.riseStarBtnCheck.active = false;
        })
    }
}


