import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

export interface UIWallSkinItemSuccess {
    WallSkinId: number
    lastWallSkinLevelId: number;
    curWallSkinLevelId: number;

}



@ccclass('WallSkinRiseSuccess')
export class WallSkinRiseSuccess extends Component {
    //节点
    private skillSet: Node;
    private leftIcon: Node;
    private rightIcon: Node;
    private leftIconLevel: Label;
    private rightIconLevel: Label;
    private attrSet: Node;
    private WallSkinId: number;

    private lastWallSkinLevelRow: excel.IWall_WallSkinUpRow;
    private curWallSkinLevelRow: excel.IWall_WallSkinUpRow;


    start() {

    }

    update(deltaTime: number) {

    }

    InitNode(): void {
        this.skillSet = this.node.getChildByPath("rise/skill");
        this.leftIcon = this.skillSet.getChildByPath("iconup/icon_b");
        this.rightIcon = this.skillSet.getChildByPath("iconup/icon_f");
        this.leftIconLevel = this.leftIcon.getChildByName("level").getComponent(Label);
        this.rightIconLevel = this.rightIcon.getChildByName("level").getComponent(Label);
        this.attrSet = this.node.getChildByPath("rise/attr")
    }

    Init(coreItemSuccuse: UIWallSkinItemSuccess) {
        this.InitData(coreItemSuccuse);
        if (!coreItemSuccuse.lastWallSkinLevelId) {
            this.node.getChildByName("on").active = true;
            this.node.getChildByName("rise").active = false;
            //激活
            this.InitCoreName();
            return;
        }
        //升级
        this.node.getChildByName("rise").active = true;
        this.InitNode();
        // this.InitIcon();
        this.InitAttrChange();
    }



    InitData(wallSkinItemSuccuse: UIWallSkinItemSuccess): void {
        this.WallSkinId = wallSkinItemSuccuse.WallSkinId;
        this.lastWallSkinLevelRow = excel.Wall_WallSkinUp[wallSkinItemSuccuse.lastWallSkinLevelId];
        this.curWallSkinLevelRow = excel.Wall_WallSkinUp[wallSkinItemSuccuse.curWallSkinLevelId];

    }

    InitCoreName(): void {
        this.node.getChildByPath("on/name").getComponent(Label).string = excel.Wall_WallSkin[this.WallSkinId].Name;
    }


    //设置属性变化
    InitAttrChange(): void {

        let wallSkinData = GM.player.wallSystem.wallSkinMap[this.WallSkinId];
        //初始化等级
        let newLv = wallSkinData.star;
        this.leftIconLevel.string = "Lv." + newLv;
        this.rightIconLevel.string = "Lv." + (newLv + 1);

        let i: number = 0;
        let j: number = 0;
        for (; i < this.lastWallSkinLevelRow.SkinAttr.length; ++i) {
            let attrNode: Node = this.attrSet.children[i];
            if (!attrNode) {
                attrNode = instantiate(this.attrSet.children[0]);
                this.attrSet.addChild(attrNode);
            }
            this.SetAttrChange(attrNode, this.lastWallSkinLevelRow.SkinAttr[i], this.curWallSkinLevelRow.SkinAttr[i]);
        }

    }


    //修改属性
    SetAttrChange(attrNode: Node, lastAttr: number[], afterAttr: number[]): void {
        let leftAttr: Label = attrNode.getChildByPath("attr_b").getComponent(Label);
        let rightAttr: Label = attrNode.getChildByPath("attr_f").getComponent(Label);
        //两边属性
        leftAttr.string = excel.Attr_Attr[lastAttr[0]].name + lastAttr[1];
        rightAttr.string = excel.Attr_Attr[afterAttr[0]].name + afterAttr[1];
    }
}


