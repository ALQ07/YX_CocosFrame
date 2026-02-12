import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { UIComponent } from '../../../../GM/UIMgr/UIComponent';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import { UIArg } from '../../../../GM/UIMgr/UIMgr';
import { CoreItemSuccuss, UICoreItemSuccess } from '../../Core/CoreItemSuccuss';
import { SoldierRIseSuccess, UISoldierItemSuccess } from '../../Soldier/SoldierRIseSuccess';
import { PlayerSkinRiseSuccess, UIPlayerSkinItemSuccess } from '../../PlayerSkin/PlayerSkinRiseSuccess';
import { UIWallSkinItemSuccess, WallSkinRiseSuccess } from '../../Wall/WallSkinRiseSuccess';
import { SpearSkinRiseSucess, UISpearSkinItemSuccess } from '../../Spear/SpearSkinRiseSucess';
import { MechaRiseSucess, UIMechaRiseSuccess } from '../../Mecha/MechaRiseSucess';
const { ccclass, property } = _decorator;
export enum SuccessPageIndex {
    core,
    soldier,
    playerSkin,
    wallSkin,
    spearSkin,
    mecha,
}
export interface UIGreatItemRiseSuccessUIarg extends UIArg {
    itemId: number;//物品Id
    lastChangeId;//上一等级id
    curChangeId;//当前等级id
    pageIndex;//页面索引
}
@ccclass('UIGreatItemRiseSuccess')
export class UIGreatItemRiseSuccess extends Component {
    private itemId: number;
    private lastChangeId: number;
    private curChangeId: number;
    private pageIndex: number;
    protected onLoad(): void {
        this.itemId = this.node.getComponent(UIComponent).arg.itemId;
        this.lastChangeId = this.node.getComponent(UIComponent).arg.lastChangeId;
        this.curChangeId = this.node.getComponent(UIComponent).arg.curChangeId;
        this.pageIndex = this.node.getComponent(UIComponent).arg.pageIndex;
    }
    start() {
        if (!this.lastChangeId) {
            //激活
            this.node.getChildByPath("image/title1").active = true;
            this.OpenPage()
            return;
        }
        this.node.getChildByPath("image/title2").active = true;
        this.OpenPage()
    }
    //打开对应页面
    OpenPage(): void {
        switch (this.pageIndex) {
            case SuccessPageIndex.core:
                let core: Node = this.node.getChildByPath("image/core");
                core.active = true;
                core.getComponent(CoreItemSuccuss).Init({ coreId: this.itemId, lastCoreLevelId: this.lastChangeId, curCoreLevelId: this.curChangeId } as UICoreItemSuccess)
                break;
            case SuccessPageIndex.soldier:
                let soldier: Node = this.node.getChildByPath("image/soldier");
                soldier.active = true;
                soldier.getComponent(SoldierRIseSuccess).Init({ soldierId: this.itemId, lastSoldierLevelId: this.lastChangeId, curSoldierLevelId: this.curChangeId } as UISoldierItemSuccess)
                break;
            case SuccessPageIndex.playerSkin:
                let playSkin: Node = this.node.getChildByPath("image/playerSkin");
                playSkin.active = true;
                playSkin.getComponent(PlayerSkinRiseSuccess).Init({ PlayerSkinId: this.itemId, lastPlayerSkinLevelId: this.lastChangeId, curPlayerSkinLevelId: this.curChangeId } as UIPlayerSkinItemSuccess)
                break;
            case SuccessPageIndex.wallSkin:
                let wallSkin: Node = this.node.getChildByPath("image/wallSkin");
                wallSkin.active = true;
                wallSkin.getComponent(WallSkinRiseSuccess).Init({ WallSkinId: this.itemId, lastWallSkinLevelId: this.lastChangeId, curWallSkinLevelId: this.curChangeId } as UIWallSkinItemSuccess)
                break;
            case SuccessPageIndex.spearSkin:
                let spearSkin: Node = this.node.getChildByPath("image/spearSkin");
                spearSkin.active = true;
                spearSkin.getComponent(SpearSkinRiseSucess).Init({ spearSkinId: this.curChangeId, lastSkinLevelId: this.lastChangeId } as UISpearSkinItemSuccess);
                break;
            case SuccessPageIndex.mecha:
                let mecha: Node = this.node.getChildByPath("image/mecha");
                mecha.active = true;
                mecha.getComponent(MechaRiseSucess).Init({ mechaId: this.itemId, nowMechaStarId: this.curChangeId, lastMechaStarId: this.lastChangeId } as UIMechaRiseSuccess);
            default:
                break;
        }
    }
}