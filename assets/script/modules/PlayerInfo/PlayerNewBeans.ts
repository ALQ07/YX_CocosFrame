import { _decorator, Button, Component, instantiate, Label, Node, Prefab, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIMain } from '../Home/UIMain';
const { ccclass, property } = _decorator;

@ccclass('PlayerNewBeans')
export class PlayerNewBeans extends Component {

    private closeBtn: Node = null; //关闭按钮
    private beansName: Label = null; //豆子名称
    private beansDesc: Label = null; //豆子描述
    private beansIcon: Node = null; //豆子图标
    private beansInfoPar: Node = null; //豆子信息父节点
    private beansId: number[] = []; //豆子id
    private onclose: () => void;

    protected onLoad(): void {
        this.initNode()
    }

    private initNode() {
        this.closeBtn = this.node.getChildByPath('button')
        this.beansIcon = this.node.getChildByPath('image/rd_beans_png')
        this.beansInfoPar = this.node.getChildByPath('image/layout')
        this.beansName = this.node.getChildByPath('image/rd_name_txt').getComponent(Label)
        this.beansDesc = this.node.getChildByPath('image/rd_desc_txt').getComponent(Label)
        this.onclose = this.node.getComponent(UIComponent).arg.onclose;
        this.closeBtn.on(Button.EventType.CLICK, () => {
            if (this.beansId.length > 1) {
                //删除this.beansId
                this.beansId.splice(0, 1)
                GM.UIMgr.Open(UIEnum.PlayerNewBeans, { beansIdArr: this.beansId, onclose: () => { } } as any)
                UIMain.guidePage.set(UIEnum.PlayerNewBeans.name, true);
                GM.UIMgr.Close(this.node)
            } else {
                GM.UIMgr.Close(this.node)
            }
        }, this)
        this.beansId = this.node.getComponent(UIComponent).arg.beansIdArr
    }

    start() {
        this.showInfo()
    }

    private showInfo() {
        let coreCfg = excel.Core_Core[this.beansId[0]];
        this.beansName.string = coreCfg.Name;
        this.beansDesc.string = coreCfg.Detail;
        // this.beansInfoPar.removeAllChildren()
        let coreLevel = GM.player.coreInfo.coreAttr[this.beansId[0]];
        let coreLevelcfg = excel.Core_CoreLevel[this.beansId[0] + coreLevel - 1];
        this.SetSkeleton(this.beansIcon, coreCfg.Model)
        let attr1: number[][] = coreLevelcfg.Attr1;
        let attr2: number[][] = coreLevelcfg.Attr2;
        if (attr1.length == 0) {
            let i = 2;
            let coreDataRow = excel.Core_CoreLevel[this.beansId[0] + coreLevel - i];
            while (coreDataRow != null) {
                attr1 = coreDataRow.Attr1;
                attr2 = coreDataRow.Attr2;
                if (attr1.length != null) {
                    break;
                }
                ++i;
                coreDataRow = excel.Core_CoreLevel[this.beansId[0] + coreLevel - i];
            }
        }
        let childPos: number = 0;
        for (let i = 0; i < attr1.length; ++i, ++childPos) {
            let curAttrId = attr1[i][0];
            let attrNode: Node = this.beansInfoPar.children[childPos];
            let attrName = excel.Attr_Attr[curAttrId].name;
            attrNode.getChildByName("rd_attr_txt").getComponent(Label).string = attrName;
            attrNode.getChildByName("rd_num_txt").getComponent(Label).string = attr1[i][1].toString();
        }
        childPos = 2;
        for (let i = 0; i < attr2.length; ++i, ++childPos) {
            let curAttrId = attr2[i][0];
            let attrNode: Node = this.beansInfoPar.children[childPos];
            let attrName = excel.Attr_Attr[curAttrId].name;
            attrNode.getChildByName("rd_attr_txt").getComponent(Label).string = attrName;
            attrNode.getChildByName("rd_num_txt").getComponent(Label).string = attr2[i][1].toString();
        }
    }

    SetSkeleton(icon: Node, path: string, show: boolean = true) {
        if (!icon && icon.children.length > 0) return;
        GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(2.5, 2.5, 2.5); // 设置缩放比例 (例如，2.5倍放大)
            monster.setPosition(0, -200, 0);
            monster.parent = icon
        }
        )
    }

    protected onDestroy(): void {
        this.onclose();
    }
}


