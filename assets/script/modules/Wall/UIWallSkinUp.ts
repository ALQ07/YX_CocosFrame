import { _decorator, Button, Component, Label, Node, UI } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
const { ccclass, property } = _decorator;

export interface UIWallSkinUpUIArg extends UIArg {
    //核心皮肤id
    skinId: number;
    //成功回调
    callBack: () => void;
}


@ccclass('UIWallSkinUp')
export class UIWallSkinUp extends Component {

    private SkinId: number;
    private callBack: () => void;

    private hasNum1: number;//图纸数量
    private hasNum2: number;//替代材料数量
    private okBtn: Node;//升级按钮

    private cadBtn1: Node;//图纸按钮
    private cadBtn2: Node;//替代材料按钮

    protected onLoad(): void {
        this.initNode();
    }

    initNode() {
        this.SkinId = this.getComponent(UIComponent).arg.skinId;
        this.callBack = this.getComponent(UIComponent).arg.callBack;
        let nowLvLable = this.node.getChildByPath("image/content/upstar/attrsCode/iconup/icon_b/level");//当前等级
        let nextLvLable = this.node.getChildByPath("image/content/upstar/attrsCode/iconup/icon_f/level");//下一等级
        let nowLifeNum = this.node.getChildByPath("image/content/upstar/attrsCode/attrup/attr_l/num");//当前防线耐久
        let nextLifeNum = this.node.getChildByPath("image/content/upstar/attrsCode/attrup/attr_r/num");//下一等级防线耐久
        let nowStarNumList = this.node.getChildByPath("image/content/upstar/starsL");//当前等级星星列表
        let nextStarNumList = this.node.getChildByPath("image/content/upstar/starsR");//下一等级星星列表
        let wallSkinCadNum = this.node.getChildByPath("image/content/consume/costLabel/Label1");//皮肤图纸数量
        let wallSkinCadNum2 = this.node.getChildByPath("image/content/consume/costLabel2/Label3");//替代材料数量
        this.okBtn = this.node.getChildByPath("btn_gaizhuang");
        this.cadBtn1 = this.node.getChildByPath("image/content/consume/GoodsL");
        this.cadBtn2 = this.node.getChildByPath("image/content/consume/GoodsR");

        let wallSkinData = GM.player.wallSystem.wallSkinMap[this.SkinId];

        //初始化等级
        let newLv = wallSkinData.star;
        nowLvLable.getComponent(Label).string = "Lv." + newLv;
        nextLvLable.getComponent(Label).string = "Lv." + (newLv + 1);
        //初始化防线耐久
        nowLifeNum.getComponent(Label).string = "" + excel.Wall_WallSkinUp[wallSkinData.starId].SkinAttr[0][1];
        nextLifeNum.getComponent(Label).string = "" + excel.Wall_WallSkinUp[wallSkinData.starId + 1].SkinAttr[0][1];

        for (let i = 0; i < newLv; i++) {
            let copyItem = nowStarNumList.children[i].getChildByName("star").active = true;
        }

        for (let i = 0; i < (newLv + 1); i++) {
            let copyItem = nextStarNumList.children[i].getChildByName("star").active = true;
        }

        this.hasNum1 = GM.player.bagMap[excel.Wall_WallSkinUp[wallSkinData.starId].Cost[0][0]]?.itemNum ?? 0;
        this.hasNum2 = GM.player.bagMap[excel.Wall_WallSkinUp[wallSkinData.starId].CostReplace[0][0]]?.itemNum ?? 0;

        //初始化材料数量
        wallSkinCadNum.getComponent(Label).string = this.hasNum1 + "";

        //初始化材料数量
        wallSkinCadNum2.getComponent(Label).string = this.hasNum2 + "";

        this.cadBtn1.getComponent(Goods).init(excel.Wall_WallSkinUp[wallSkinData.starId].Cost[0][0], { showInfoNum: 1, num: false });
        this.cadBtn2.getComponent(Goods).init(excel.Wall_WallSkinUp[wallSkinData.starId].CostReplace[0][0], { showInfoNum: 1, num: false });

    }


    start() {
        this.initClick();
    }


    initClick() {
        let wallSkinData = GM.player.wallSystem.wallSkinMap[this.SkinId];
        let closeBtn: Node = this.node.getChildByName("clostBtn");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        });

        this.okBtn.on(Button.EventType.CLICK, () => {
            if (this.hasNum1 >= 1 || this.hasNum2 >= 1) {
                GM.Network.SendMsg(12702, { skinId: this.SkinId }, (proto, data: any) => {
                    if (data.code == 0) {
                        this.callBack();
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                            itemId: this.SkinId,
                            lastChangeId: wallSkinData.starId,
                            curChangeId: wallSkinData.starId + 1,
                            pageIndex: SuccessPageIndex.wallSkin,
                        } as UIGreatItemRiseSuccessUIarg)
                    }
                }, this);
            } else {
                Utils.ShowTip("材料不足");
            }
        });



    }

    update(deltaTime: number) {

    }
}


