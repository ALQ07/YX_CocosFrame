import { _decorator, Button, color, Component, instantiate, Label, Node, RichText, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIItemtip')
export class UIItemtip extends Component {
    private nameLab: Label = null;
    private quailtyNameLab: Sprite = null;
    private numLab: Label = null;
    private useLvLab: Label = null;
    private descLab: RichText = null;
    private bgSpr: Sprite = null;
    private iconBgSpr: Sprite = null;
    private iconSpr: Sprite = null;
    private useNode: Node = null;
    private waysNode: Node = null;
    private getWayNode: Node = null;

    protected onLoad(): void {
        this.initNode();
        this.useNode.on(Button.EventType.CLICK, this.onUse, this);
        let arg = this.node.getComponent(UIComponent).arg;
        this.showUI(arg.id, arg.num, arg.showUse, arg.showName);
    }

    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.useNode = utils.getObj('equipment_details/effect/useBtn', this.node);
        this.getWayNode = utils.getObj('equipment_details/effect/getWay', this.node);
        this.waysNode = utils.getObj('ScrollView/view/content', this.getWayNode);
        this.nameLab = utils.getObj('equipment_details/Top/Name/rd_label_name', this.node, Label);
        this.quailtyNameLab = utils.getObj('equipment_details/Top/amount/quality/quailty', this.node, Sprite);
        this.numLab = utils.getObj('equipment_details/Top/num/Pinjie/numLab', this.node, Label);
        this.useLvLab = utils.getObj('equipment_details/Top/uselevel/Pinjie/lvLab', this.node, Label);
        this.descLab = utils.getObj('equipment_details/effect/Title/Desc/view/content/item', this.node, RichText);
        this.bgSpr = utils.getObj('equipment_details', this.node, Sprite);
        this.iconBgSpr = utils.getObj('equipment_details/Top/icon/Box', this.node, Sprite);
        this.iconSpr = utils.getObj('equipment_details/Top/icon/Icon', this.node, Sprite);
    }

    showUI(goodsId: number, num: number, showUse: boolean, showName: boolean = true) {
        let data = excel.Item_item[goodsId].Getway;
        let itemInfo = Utils.getItemInfo(goodsId);
        this.useNode.active = showUse;
        this.showTopUI(itemInfo, num, showName);
        this.showPropDesc(itemInfo.Desc ? itemInfo.Desc : '');
        this.showGainWayUI(data);
    }

    showTopUI(itemInfo: excel.IItem_itemRow, num: number, showName: boolean) {
        const qualityInfo = Utils.getQualityInfo(itemInfo.Item_id);
        let useLv = itemInfo.Uselevel;
        let selfLv = 1;

        this.nameLab.string = itemInfo.Name;
        // this.quailtyNameLab.string = qualityInfo.Name;
        // this.quailtyNameLab.color = color(qualityInfo.QualityColor);
        Utils.setSpriteFrame(this.quailtyNameLab, qualityInfo.QualityString, SpriteType.quaility);

        //不显示数量
        this.node.getChildByPath("equipment_details/Top/num").active = showName;
        this.numLab.string = `${num}`;

        this.useLvLab.string = `${useLv}`;
        this.useLvLab.color = selfLv < useLv ? color('#EE0000') : color('#000000');
        Utils.setSpriteFrame(this.bgSpr, qualityInfo.QualityDiFrame, SpriteType.quaility);
        Utils.setSpriteFrame(this.iconBgSpr, qualityInfo.QualityFrame, SpriteType.quaility);
        Utils.setSpriteFrame(this.iconSpr, itemInfo.Icon, SpriteType.icon);
    }

    showPropDesc(content: string) {
        this.descLab.string = content;
    }

    showGainWayUI(data: any[]) {
        let isShow = true;      //是否有获取途径

        this.getWayNode.active = isShow;
        if (isShow && data && data.length > 0) {
            let children = this.waysNode.children;
            let seedNode = children[0];
            seedNode.active = false;
            for (let index = 0; index < data.length; index++) {
                let item = children[index];
                if (!item) {
                    item = instantiate(seedNode);
                    item.parent = this.waysNode;
                }
                item.active = true;
                item.getChildByPath('desc').getComponent(Label).string = excel.Fuction_function[data[index][0]].FunctionName;
            }
            // data.forEach((value, index) => {
            //     let item = children[index];
            //     if (!item) {
            //         item = instantiate(seedNode);
            //         item.parent = this.waysNode;
            //     }
            //     item.active = true;
            //     item.getComponent(Label).string = value;
            // });
        }
    }

    onUse() {
        Utils.ShowTip('使用');
    }
}