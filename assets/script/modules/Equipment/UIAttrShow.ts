import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { CocosUtils } from 'db://assets/GM/Utils/CocosUtils';
const { ccclass, property } = _decorator;

@ccclass('UIAttrShow')
export class UIAttrShow extends Component {

    private content: Node = null;


    protected onLoad(): void {
        let utils = CocosUtils.getInstance();
        this.content = utils.getObj('bg/ScrollView/view/content', this.node);
    }

    start() {
        this.showInfo()
    }

    private showInfo() {
        let cfgData = Object.values(excel.Attr_Attr).filter(cfg => cfg.attr_type == 1);
        let sceneInfo = GM.player.attrMap
        let temp = null;
        let id = null;
        let num = null
        for (let index = 0; index < cfgData.length; index++) {
            temp = this.content.children[index];
            if (!temp) {
                temp = instantiate(this.content.children[0])
                temp.parent = this.content;
            }
            id = cfgData[index].ID;
            temp.getChildByPath('AttrName').getComponent(Label).string = `${cfgData[index].name}`
            if (sceneInfo[id]) {
                if (cfgData[index].valuetype == 1) {
                    num = sceneInfo[id].value.toString()
                } else {
                    num = sceneInfo[id].value / 100 + '%'
                }
                temp.getChildByPath('AttrNum').getComponent(Label).string = num
            } else {
                if (cfgData[index].valuetype == 1) {
                    num = 0
                } else {
                    num = 0 + '%'
                }
                temp.getChildByPath('AttrNum').getComponent(Label).string = num
            }
        }
        console.log(cfgData);
    }

    update(deltaTime: number) {

    }
}


