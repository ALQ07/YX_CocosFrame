import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('UISpearAttrtips')
export class UISpearAttrtips extends Component {
    private attrNode: Node = null;
    private glossaryNode: Node = null;
    private emptyNode: Node = null;
    private TypeList: excel.ISpear_TechUpRow[] = [];
    private AttrMap: { [key: number]: number } = {};

    protected onLoad(): void {
        this.initNode();
    }

    start() {
        this.showUI();
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        let contentNode = utils.getObj('image/ScrollView/view/content', this.node);
        this.attrNode = utils.getObj('obj/attrlist', contentNode);
        this.glossaryNode = utils.getObj('glossaryObj/attrlist', contentNode);
        this.emptyNode = utils.getObj('empty', this.node);
    }

    showUI() {
        // let lv = this.getLevel()
        let unLockLv = GM.player.spearTrainingList[0];      //暂时测试          
        this.getData(unLockLv);
        this.attrNode.children.forEach(item => item.active = false);
        let length = Object.keys(this.AttrMap).length;
        if ((!length || length <= 0) && (!this.TypeList.length || this.TypeList.length <= 0)) {
            this.emptyNode.active = true
            this.node.getChildByPath('image/ScrollView/view/content').active = false
        }
        Object.keys(this.AttrMap).forEach((key, index) => {
            let item = this.attrNode.children[index];
            if (!item) {
                item = instantiate(this.attrNode.children[0]);
                item.parent = this.attrNode;
            }
            item.active = true;
            let attrConfig = excel.Attr_Attr[key];
            item.getChildByPath('attrname').getComponent(Label).string = attrConfig.name;

            item.getChildByPath('attrnum').getComponent(Label).string = attrConfig.valuetype == 1 ? `${this.AttrMap[key]}` : `${(this.AttrMap[key] / 100).toFixed(1)}%`;
        });

        this.glossaryNode.children.forEach(item => item.active = false);
        this.TypeList.forEach((value, index) => {
            let item = this.glossaryNode.children[index];
            if (!item) {
                item = instantiate(this.glossaryNode.children[0]);
                item.parent = this.glossaryNode;
            }
            item.active = true;
            item.getChildByPath('attrname').getComponent(Label).string = value.Desc;
        });
    }

    getData(unlockLv: number) {
        let data = [];
        for (let i = 1; i <= unlockLv; i++) {
            let config = excel.Spear_TechUp[i];
            if (config.Type == 1) {
                if (this.AttrMap[config.Attr[0][0]]) {
                    this.AttrMap[config.Attr[0][0]] += config.Attr[0][1];
                } else {
                    this.AttrMap[config.Attr[0][0]] = config.Attr[0][1];
                }
            } else {
                this.TypeList.push(config);
            }
        }
    }

    getLevel() {
        let lv = 0
        let data = GM.player.spearTrainingList
        for (const key in data) {
            if (data[key] != 0) {
                lv = +key
            }
        }
        return lv + 1
    }
}