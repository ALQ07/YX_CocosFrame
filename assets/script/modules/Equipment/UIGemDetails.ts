import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//**宝石总览弹窗界面 */
@ccclass('UIGemDetails')
export class UIGemDetails extends Component {
    private closeBtn: Node = null;
    private contentNode: Node = null;
    private noDataNode: Node = null;

    protected onLoad(): void {
        this.closeBtn = this.node.getChildByPath('bg/btn_close');
        this.noDataNode = this.node.getChildByPath('noData');
        this.contentNode = this.node.getChildByPath('ScrollView/view/content');
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.showUI();
    }

    start() { }

    update(deltaTime: number) { }

    showUI() {
        let data = GM.player.equipSystem.getCurSuitGems().getGemsAllEntry(), children = this.contentNode.children;
        children[0].active = false;
        this.noDataNode.active = data?.length == 0;
        let attrObj: { [key: number]: { value: number[][], desc: string } } = {};
        data.forEach((info, index) => {
            let desc = info.GemDesc;
            const attrs = info.Gem_Attr;
            // const id = info.ID;
            const id = info.Gem_Type;
            if (!attrObj[id]) {
                attrObj[id] = { value: attrs.map(attr => [...attr]), desc };
            } else {
                attrs.forEach((attrItem, idx) => {
                    if (attrObj[id].value[idx]) {
                        attrObj[id].value[idx][1] += attrItem[1];
                    } else {
                        attrObj[id].value.push([...attrItem]);
                    }
                });
            }
        });
        Object.values(attrObj).forEach((attr, index) => {
            let item = children[index];
            if (!item) {
                item = instantiate(children[0]);
                item.parent = this.contentNode;
            }
            item.active = true;
            let contentStr = item.getChildByPath('details/label').getComponent(Label);
            if (attr.value.length > 0) {
                let attrIndex = 0;
                attr.desc = attr.desc.replace(/%d/g, () => {
                    // const attrType = excel.Attr_Attr[attr.value[attrIndex][0]].valuetype;
                    // const replaceValue = attrType == 1 ? attr.value[attrIndex][1].toString() : attr.value[attrIndex][1] / 100 + '%';
                    let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[attr.value[attrIndex][0]];
                    let replaceValue: string = "";
                    if (attrRow.IsTime) {
                        replaceValue = attrRow.valuetype == 1 ? (attr.value[attrIndex][1] / attrRow.IsTime).toString() : (attr.value[attrIndex][1] / attrRow.IsTime) / 100 + '%';
                    } else {
                        replaceValue = attrRow.valuetype == 1 ? attr.value[attrIndex][1].toString() : attr.value[attrIndex][1] / 100 + '%';
                    }
                    attrIndex++;
                    return replaceValue;
                })
            }
            contentStr.string = attr.desc;
        })
    }
}