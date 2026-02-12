import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('UIMechaChipAttrDetail')
export class UIMechaChipAttrDetail extends Component {
    private Content: Node;
    private CloseBtn: Node;
    private No: Node;

    private MechaId: number;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.No = this.node.getChildByPath('bg/no');

        this.MechaId = this.node.getComponent(UIComponent).arg;

        // this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    }

    protected start(): void {
        let info = GM.player.mechaSystem.mechaInfo.Get(this.MechaId);
        let attrMap: { [key: number]: number } = {};

        Object.values(info.chip).forEach(id => {
            if (id != 0) {
                let chipInfo = GM.player.mechaSystem.chipInfo.Get(id);
                Object.keys(chipInfo.basicsAttr).forEach((key, index) => {
                    if (attrMap[key]) {
                        attrMap[key] += chipInfo.basicsAttr[key];
                    } else {
                        attrMap[key] = chipInfo.basicsAttr[key];
                    }
                })
                Object.keys(chipInfo.extraAttr).forEach((key, index) => {
                    if (chipInfo.lv >= (index + 1) * 5) {
                        if (attrMap[chipInfo.extraAttr[key].AttrId]) {
                            attrMap[chipInfo.extraAttr[key].AttrId] += chipInfo.extraAttr[key].AttrNum;;
                        } else {
                            attrMap[chipInfo.extraAttr[key].AttrId] = chipInfo.extraAttr[key].AttrNum;
                        }
                    }
                })
            }
        })


        this.No.active = false;
        let have = false;
        this.Content.children.forEach(item => item.active = false);
        Object.keys(attrMap).forEach((key, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            have = true;
            let num = temp.getChildByPath('detail').getComponent(Label);

            let attrConfig = excel.Attr_Attr[key];
            if (attrConfig.valuetype == 1) {
                num.string = `${attrConfig.name}${attrMap[key] > 0 ? '+' : '-'}${Math.abs(attrMap[key])}`;
            } else {
                num.string = `${attrConfig.name}${attrMap[key] > 0 ? '+' : '-'}${Math.abs(attrMap[key]) / 100}%`;
            }
        })

        this.No.active = !have;
    }
}