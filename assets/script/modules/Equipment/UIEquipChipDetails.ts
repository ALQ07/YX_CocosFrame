import { _decorator, Button, Component, instantiate, Label, Node, Sprite, UITransform } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIEquipChipDetails')
export class UIEquipChipDetails extends Component {
    private makeNode: Node = null;
    private lockNode: Node = null;
    private stageNode: Node = null;
    private baseAttrsNode: Node = null;
    private subjoinAttrsNode: Node = null;
    private suitAttrsNode: Node = null;

    private nameLab: Label = null;
    private quailtyNameLab: Label = null;
    private levelLab: Label = null;
    private partNameLab: Label = null;
    private stageLab: Label = null;

    private lockSpr: Sprite = null;
    private bgSpr: Sprite = null;
    private iconBgSpr: Sprite = null;
    private iconSpr: Sprite = null;

    protected onLoad(): void {
        this.initNode();
        this.makeNode.on(Button.EventType.CLICK, this.onMake, this);
        this.lockNode.on(Button.EventType.CLICK, this.onLock, this);
    }
    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();

        this.makeNode = utils.getObj('', this.node);
        this.lockNode = utils.getObj('', this.node);
        this.stageNode = utils.getObj('', this.node);
        this.nameLab = utils.getObj('', this.node, Label);
        this.quailtyNameLab = utils.getObj('', this.node, Label);
        this.levelLab = utils.getObj('', this.node, Label);
        this.partNameLab = utils.getObj('', this.node, Label);
        this.stageLab = utils.getObj('', this.node, Label);
        this.lockSpr = utils.getObj('', this.node, Sprite);
        this.bgSpr = utils.getObj('', this.node, Sprite);
        this.iconBgSpr = utils.getObj('', this.node, Sprite);
        this.iconSpr = utils.getObj('', this.node, Sprite);
    }

    showUI() {
        let goodId;
        let cfg = excel.Item_item[goodId];
        let baseAttrs = [];
        let subjoinAttrs = [];
        let suitAttrs = [];

        this.showTopUI(cfg);
        this.setLockSprite();
        this.showBaseAttrsUI(baseAttrs);
        this.showOtherAttrsUI(subjoinAttrs, this.subjoinAttrsNode);
        this.showOtherAttrsUI(suitAttrs, this.suitAttrsNode);
    }

    showTopUI(itemInfo: excel.IItem_itemRow) {
        let chipLv = 0;
        const qualityInfo = Utils.getQualityInfo(itemInfo.Item_id);
        const positionInfo = Utils.getPositionInfo(itemInfo.Item_id);
        this.nameLab.string = itemInfo.Name;
        this.quailtyNameLab.string = qualityInfo.Name;
        this.levelLab.string = '' + chipLv;
        this.stageLab.string = chipLv + '级';
        this.setNumBgWidth(this.stageNode, chipLv);
        this.partNameLab.string = positionInfo.name;
        Utils.setSpriteFrame(this.bgSpr, qualityInfo.QualityBg, SpriteType.quailityIcon);
        Utils.setSpriteFrame(this.iconBgSpr, qualityInfo.QualityBg, SpriteType.quailityIcon);
        Utils.setSpriteFrame(this.iconSpr, itemInfo.Icon);
    }

    private setNumBgWidth(temp: Node, num: number) {
        let digit = Math.floor(num / 10) + 1;
        temp.getComponent(UITransform).width = digit * 20;
    }

    setLockSprite(isLock: boolean = true) {
        let path = isLock ? '' : '';
        Utils.setSpriteFrame(this.lockSpr, path);
    }

    showBaseAttrsUI(data: any[]) {
        let children = this.baseAttrsNode.children;
        let seedNode = children[0];
        seedNode.active = false;

        data.forEach((value, index) => {
            let item = children[index];
            if (!item) {
                item = instantiate(seedNode);
                item.parent = this.baseAttrsNode;
            }
            item.active = true;
            let attrName = item.getChildByPath('').getComponent(Label);
            let attrValue = item.getChildByPath('').getComponent(Label);
            attrName.string = value.name;
            attrValue.string = value.attr;
        });
    }

    showOtherAttrsUI(data: any[], temp: Node) {
        let children = temp.children;
        let seedNode = children[0];
        seedNode.active = false;

        data.forEach((value, index) => {
            let item = children[index];
            if (!item) {
                item = instantiate(seedNode);
                item.parent = temp;
            }
            item.active = true;
            item.getChildByPath('').getComponent(Label).string = value;
        });
    }

    onMake() {
        Utils.ShowTip('打造');
    }

    onLock() {
        Utils.ShowTip('上锁或解锁');
    }
}