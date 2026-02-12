import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { CocosUtils } from 'db://assets/GM/Utils/CocosUtils';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIEquipmentDetailsSelf')
export class UIEquipmentDetailsSelf extends Component {

    private otherEquipNameLab: Label = null;
    private otherEquipLvLab: Label = null;
    private otherEquipLv1Lab: Label = null;
    private otherEquipQuailtyLab: Sprite = null;
    private otherTopBgSpr: Sprite = null;
    private otherEquipIconSpr: Sprite = null;
    private otherEquipIconBgSpr: Sprite = null;
    private otherAttrsNode: Node = null;
    private otherSubAttrsNone: Node = null;
    private otherSubAttrsRoot: Node = null;
    private otherSubAttrsNode: Node = null;   //附加属性
    private otherEquipIcon: Sprite = null;
    private otherEquipLabel: Label = null;

    protected onLoad(): void {
        this.initNode();
        let arg = this.node.getComponent(UIComponent).arg;
        this.showUI(arg.uuid);
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.otherEquipNameLab = utils.getObj('equipment_details/Top/Name/nameLab', this.node, Label);
        this.otherEquipLvLab = utils.getObj('equipment_details/Top/icon/Lv', this.node, Label);
        this.otherEquipLv1Lab = utils.getObj('equipment_details/Top/amount/quailty_label', this.node, Label);
        this.otherEquipQuailtyLab = utils.getObj('equipment_details/Top/quailty/quailty', this.node, Sprite);
        this.otherTopBgSpr = this.node.getChildByPath('equipment_details').getComponent(Sprite);
        this.otherEquipIconSpr = utils.getObj('equipment_details/Top/icon/Icon', this.node, Sprite);
        this.otherEquipIconBgSpr = utils.getObj('equipment_detailsTop/icon/Box', this.node, Sprite);
        this.otherAttrsNode = utils.getObj('equipment_details/effect/effectLayout', this.node);
        this.otherSubAttrsRoot = utils.getObj('equipment_details/effect/effectSub', this.node);
        this.otherSubAttrsNode = utils.getObj('equipment_details/effect/effectSub/effectLayout', this.node);
        this.otherEquipIcon = utils.getObj('equipment_details/Top/type/Icon', this.node, Sprite);
        this.otherEquipLabel = utils.getObj('equipment_details/Top/type/rd_label_type', this.node, Label);
    }

    showUI(otherUuId: number) {
        const other_attrs = GM.player.equipSystem.getEquipAttr(otherUuId);
        this.showTopUI(GM.player.equipSystem.equipInfoMap.Get(otherUuId).equipCsvId, [this.otherEquipNameLab, this.otherEquipLvLab, this.otherEquipLv1Lab, this.otherEquipQuailtyLab, this.otherTopBgSpr, this.otherEquipIconBgSpr, this.otherEquipIconSpr, this.otherEquipIcon, this.otherEquipLabel]);
        this.showAttrUI(this.otherAttrsNode, other_attrs.base_attrs);
        if (other_attrs.attach_attrs.length > 0) {
            this.otherSubAttrsRoot.active = true;
        } else {
            this.otherSubAttrsRoot.active = false;
        }
    }

    showTopUI(goodId: number, [EquipNameLab, EquipLvLab, EquipLv1Lab, EquipQuailtyLab, TopBgSpr, EquipIconBgSpr, EquipIconSpr, equipIcon, equipLabel]) {
        let itemInfo: excel.IItem_itemRow = Utils.getItemInfo(goodId);
        let qualityInfo = Utils.getQualityInfo(itemInfo.Item_id);
        EquipNameLab.string = itemInfo.Name;
        EquipLvLab.string = `${itemInfo.stage}阶`;
        EquipLv1Lab.string = `${itemInfo.stage}阶`
        Utils.setSpriteFrame(EquipQuailtyLab, qualityInfo.QualityString, SpriteType.quaility);

        Utils.setSpriteFrame(TopBgSpr, qualityInfo.QualityDiFrame, SpriteType.quaility);
        Utils.setSpriteFrame(EquipIconBgSpr, qualityInfo.QualityFrame, SpriteType.quaility);
        Utils.setSpriteFrame(EquipIconSpr, itemInfo.Icon, SpriteType.equip);
        const positionInfo = Utils.getPositionInfo(itemInfo.position);
        Utils.setSpriteFrame(equipIcon, positionInfo.path);
        equipLabel.string = positionInfo.name;

    }

    showAttrUI(attrsNode: Node, data: { attr: string, value: number }[]) {
        attrsNode.children.forEach(one => one.active = false);
        data.forEach((value, index) => {
            let item = attrsNode.children[index];
            if (!item) {
                item = instantiate(attrsNode.children[0]);
                item.parent = attrsNode;
            }
            item.active = true;
            item.getChildByPath('label').getComponent(Label).string = value.attr;
            item.getChildByPath('Num').getComponent(Label).string = value.value.toString();
        });
    }

    start() {

    }

    update(deltaTime: number) {

    }
}


