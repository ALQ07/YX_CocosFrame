import { _decorator, Component, instantiate, Label, Node, Prefab, ProgressBar } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { PeopleIntoBattle } from './PeopleIntoBattle';
const { ccclass, property } = _decorator;

@ccclass('SodierUpEffect')
export class SodierUpEffect extends Component {
    private curCoreLevel: excel.ICore_CoreLevelRow;
    private curCoreRow: excel.ICore_CoreRow;
    protected onLoad(): void {
        this.curCoreLevel = this.getComponent(UIComponent).arg.curCoreLevel;
        this.curCoreRow = this.getComponent(UIComponent).arg.curCoreRow;
        this.node.getChildByPath("image/rd_name_txt").getComponent(Label).string = this.curCoreLevel.Name;
        this.node.getChildByPath("image/rd_level_txt").getComponent(Label).string = this.curCoreLevel.Level.toString();
        this.node.getChildByPath("image/ProgressBar").getComponent(ProgressBar).progress = this.curCoreLevel.Level / 10;
        this.node.getChildByPath("image/ProgressBar/layout/rd_exp1_txt").getComponent(Label).string = this.curCoreLevel.Level.toString();
        this.node.getChildByPath("image/ProgressBar/layout/rd_exp2_txt").getComponent(Label).string = "10";
        this.SetSkeleton(this.node.getChildByPath("image/image"), this.curCoreRow.Model);
        this.node.getChildByPath("image/layout/attr3/rd_label_txt").getComponent(Label).string = this.curCoreLevel.EffectDesc1;
        this.SetAttrChange();
    }
    SetAttrChange(): void {
        let beforeCoreRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[this.curCoreLevel.ID - 1];
        let attrLayout: Node = this.node.getChildByPath("image/layout");
        for (let i = 0; i < 4; ++i) {
            let curValue: number = this.curCoreLevel.Attr1[i][1];
            let beforeValue: number = beforeCoreRow.Attr1[i][1];
            let attrId: number = this.curCoreLevel.Attr1[i][0];
            if (curValue > beforeValue) {
                let attr = excel.Attr_Attr[attrId];
                let attrNode = attrLayout.children[i];
                if (attr.IsTime) {
                    curValue = (curValue / attr.IsTime);
                    beforeValue = (beforeValue / attr.IsTime);
                } else {
                    curValue = attr.valuetype == 1 ? curValue : curValue / 100;
                    beforeValue = attr.valuetype == 1 ? beforeValue : beforeValue / 100;
                }
                attrNode.getChildByName("rd_attr_txt").getComponent(Label).string = attr.name;
                attrNode.getChildByName("rd_num1_txt").getComponent(Label).string = beforeValue.toString();
                attrNode.getChildByName("rd_num2_txt").getComponent(Label).string = "+" + (curValue - beforeValue).toString();
            } else {
                attrLayout.children[i].active = false;
            }
        }
        let addNode: Node = this.node.getChildByPath("image/layout/attr4");
        let curAttr = excel.Attr_Attr[this.curCoreLevel.CriticalDamage[0][0]];
        addNode.getChildByName("rd_attr_txt").getComponent(Label).string = curAttr.name;
        let beforeNum: number = 0;
        if (beforeCoreRow.CriticalDamage.length) {
            beforeNum = (beforeCoreRow.CriticalDamage[0][1]);
        } else {
            beforeNum = 0;
        }
        let add: number = this.curCoreLevel.CriticalDamage[0][1] - beforeNum;
        addNode.getChildByName("rd_num_txt").getComponent(Label).string = ((PeopleIntoBattle.blastInjury - add) / 100).toFixed(0) + '%';
        addNode.getChildByName("rd_num1_txt").getComponent(Label).string = "+" + (Math.round((add) / 100)).toString() + "%";

    }
    start() {

    }

    update(deltaTime: number) {

    }
    SetSkeleton(icon: Node, path: string, show: boolean = true) {
        if (!icon && icon.children.length > 0) return;
        GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(2, 2, 2)
            // monster.getChildByPath('SoldierHpBar').active = false
            // let spine = monster.getChildByPath('Skin').getComponent(sp.Skeleton)
            // spine.animation = "idle";
            // spine.animation = "Idle";
            monster.setPosition(0, -50, 0);
            monster.parent = icon
        }
        )
    }
}


