import { _decorator, Animation, Component, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISpearLevelUp')
export class UISpearLevelUp extends Component {
    private spearId: number;
    protected onLoad(): void {
        this.spearId = this.node.getComponent(UIComponent).arg.spearId;
        let spearRow: excel.ISpear_TechUpRow = excel.Spear_TechUp[this.spearId];
        Utils.setSpriteFrame(this.node.getChildByPath("rd_icon_png").getComponent(Sprite), spearRow.Res, SpriteType.spear);
        if (spearRow.Attr[0]) {
            this.SetAttrChange(this.node.getChildByPath("Attr1"), spearRow.Attr[0][0], spearRow.Attr[0][1]);
        }
        if (spearRow.Attr[1]) {
            this.SetAttrChange(this.node.getChildByPath("Attr2"), spearRow.Attr[1][0], spearRow.Attr[1][1]);
        } else {
            this.node.getChildByPath("Attr2").active = false;
        }
    }
    SetAttrChange(attr: Node, attrId: number, attrChange: number): void {
        let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[attrId];
      //  let curAttr: number = GM.player.attrMap[attrId].value;
     //   curAttr=curAttr?curAttr?0;
        if (attrRow.IsTime) {
            attrChange = (attrChange / attrRow.IsTime);
          //  curAttr = (curAttr / attrRow.IsTime);
        } else {
            attrChange = attrRow.valuetype == 1 ? attrChange : attrChange / 100;
         //   curAttr = attrRow.valuetype == 1 ? curAttr : curAttr / 100;
        }
        if (attrRow.valuetype == 1) {
            attr.getChildByName("rd_attr_txt").getComponent(Label).string = attrRow.name;
            attr.getChildByName("rd_num_txt").getComponent(Label).string = `+${attrChange}`;
        } else {
            attr.getChildByName("rd_attr_txt").getComponent(Label).string = attrRow.name;
            attr.getChildByName("rd_num_txt").getComponent(Label).string = `+${attrChange}%`;
        }
    }
    start() {
        //  this.node.getComponent(Animation).play();
    }

    update(deltaTime: number) {

    }
}


