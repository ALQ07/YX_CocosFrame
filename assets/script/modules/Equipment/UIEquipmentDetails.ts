import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
/**
 * 装备详情页 (把当前装备属性界面拆分出来)
 */
@ccclass('UIEquipmentDetails')
export class UIEquipmentDetails extends Component {
    private forgeNode: Node = null;
    private replaceNode: Node = null;
    private decomposeNode: Node = null;

    private curEquipNameLab: Label = null;
    private curEquipLvLab: Label = null;
    private curEquipLv1Lab: Label = null;
    private curEquipQuailtyLab: Sprite = null;
    private curTopBgSpr: Sprite = null;
    private curEquipIconSpr: Sprite = null;
    private curEquipIconBgSpr: Sprite = null;
    private curAttrsNode: Node = null;
    private curSubAttrsNone: Node = null;
    private curSubAttrsRoot: Node = null;
    private curSubAttrsNode: Node = null;   //附加属性
    private curEquipIcon: Sprite = null;
    private curEquipLabel: Label = null;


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
        this.initEvent();
        let arg = this.node.getComponent(UIComponent).arg;
        this._otherId = arg.uuid;
        this.showUI(this.getCurUuid(arg.goodId), arg.uuid);
    }

    start() { }

    update(deltaTime: number) { }

    getCurUuid(goodId: number) {
        this._curPos = excel.Item_item[goodId].position;
        let uuid = GM.player.equipSystem.equipIdMap[this._curPos];
        return uuid;
    }

    initNode() {
        let utils = CocosUtils.getInstance();

        this.forgeNode = utils.getObj('equipment_details/effect/Btns/forgeBtn', this.node);
        this.replaceNode = utils.getObj('equipment_details_other/effect/Btns/replaceBtn', this.node);
        this.decomposeNode = utils.getObj('equipment_details_other/effect/Btns/decomposeBtn', this.node);

        this.curEquipNameLab = utils.getObj('equipment_details/Top/Name/nameLab', this.node, Label);
        this.curEquipLvLab = utils.getObj('equipment_details/Top/icon/Lv', this.node, Label);
        this.curEquipLv1Lab = utils.getObj('equipment_details/Top/amount/quailty_label', this.node, Label);
        this.curEquipQuailtyLab = utils.getObj('equipment_details/Top/quailty/quailty', this.node, Sprite);
        this.curTopBgSpr = utils.getObj('equipment_details', this.node, Sprite);
        this.curEquipIconSpr = utils.getObj('equipment_details/Top/icon/Icon', this.node, Sprite);
        this.curEquipIconBgSpr = utils.getObj('equipment_details/Top/icon/Box', this.node, Sprite);
        this.curAttrsNode = utils.getObj('equipment_details/effect/effectLayout', this.node);
        // this.curSubAttrsNone = utils.getObj('equipment_details/effect/effectSubNone', this.node);
        this.curSubAttrsRoot = utils.getObj('equipment_details/effect/effectSub', this.node);
        this.curSubAttrsNode = utils.getObj('equipment_details/effect/effectSub/effectLayout', this.node);
        this.curEquipIcon = utils.getObj('equipment_details/Top/type/Icon', this.node, Sprite);
        this.curEquipLabel = utils.getObj('equipment_details/Top/type/rd_label_type', this.node, Label);

        this.otherEquipNameLab = utils.getObj('equipment_details_other/Top/Name/nameLab', this.node, Label);
        this.otherEquipLvLab = utils.getObj('equipment_details_other/Top/icon/Lv', this.node, Label);
        this.otherEquipLv1Lab = utils.getObj('equipment_details_other/Top/amount/quailty_label', this.node, Label);
        this.otherEquipQuailtyLab = utils.getObj('equipment_details_other/Top/quailty/quailty', this.node, Sprite);
        this.otherTopBgSpr = utils.getObj('equipment_details_other', this.node, Sprite);
        this.otherEquipIconSpr = utils.getObj('equipment_details_other/Top/icon/Icon', this.node, Sprite);
        this.otherEquipIconBgSpr = utils.getObj('equipment_details_other/Top/icon/Box', this.node, Sprite);
        this.otherAttrsNode = utils.getObj('equipment_details_other/effect/effectLayout', this.node);
        // this.otherSubAttrsNone = utils.getObj('equipment_details_other/effect/effectSubNone', this.node);
        this.otherSubAttrsRoot = utils.getObj('equipment_details_other/effect/effectSub', this.node);
        this.otherSubAttrsNode = utils.getObj('equipment_details_other/effect/effectSub/effectLayout', this.node);
        this.otherEquipIcon = utils.getObj('equipment_details_other/Top/type/Icon', this.node, Sprite);
        this.otherEquipLabel = utils.getObj('equipment_details_other/Top/type/rd_label_type', this.node, Label);

    }

    initEvent() {
        this.forgeNode.on(Button.EventType.CLICK, this.onForge, this);
        this.replaceNode.on(Button.EventType.CLICK, this.onReplace, this);
        this.decomposeNode.on(Button.EventType.CLICK, this.onDecompose, this);
    }

    showUI(curUuid: number, otherUuId: number) {
        const cur_attrs = GM.player.equipSystem.getEquipAttr(curUuid, true);
        const other_attrs = GM.player.equipSystem.getEquipAttr(otherUuId);
        this.showTopUI(GM.player.equipSystem.equipInfoMap.Get(curUuid).equipCsvId, [this.curEquipNameLab, this.curEquipLvLab, this.curEquipLv1Lab, this.curEquipQuailtyLab, this.curTopBgSpr, this.curEquipIconBgSpr, this.curEquipIconSpr, this.curEquipIcon, this.curEquipLabel]);
        this.showTopUI(GM.player.equipSystem.equipInfoMap.Get(otherUuId).equipCsvId, [this.otherEquipNameLab, this.otherEquipLvLab, this.otherEquipLv1Lab, this.otherEquipQuailtyLab, this.otherTopBgSpr, this.otherEquipIconBgSpr, this.otherEquipIconSpr, this.otherEquipIcon, this.otherEquipLabel]);
        this.showAttrUI(this.curAttrsNode, cur_attrs.base_attrs);
        if (cur_attrs.attach_attrs.length > 0) {
            this.curSubAttrsRoot.active = true;
            // this.curSubAttrsNone.active = false;
            this.showAttrUI(this.curSubAttrsNode, cur_attrs.attach_attrs);
        } else {
            this.curSubAttrsRoot.active = false;
            // this.curSubAttrsNone.active = true;
        }
        this.showAttrUI(this.otherAttrsNode, other_attrs.base_attrs);
        if (other_attrs.attach_attrs.length > 0) {
            this.otherSubAttrsRoot.active = true;
            // this.otherSubAttrsNone.active = false;
            this.showAttrUI(this.otherSubAttrsNode, other_attrs.attach_attrs);
        } else {
            this.otherSubAttrsRoot.active = false;
            // this.otherSubAttrsNone.active = true;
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

    onForge() {
        GM.UIMgr.Open(UIEnum.UIEquipmentForge,)
        GM.UIMgr.Close(this.node);
    }

    onReplace() {
        GM.Network.SendMsg(10700, { pos: this._curPos, equipId: this._otherId }, (proto, data: any) => {
            if (data.code == 0) {
                Utils.ShowTip('替换成功');
                //更新背包装备页
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_EQUIP);
                //更新穿戴装备显示
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_WEAR_EQUIP, this._curPos);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    onDecompose() {
        GM.UIMgr.Open(UIEnum.Equipment_sell, this._otherId as any);
        GM.UIMgr.Close(this.node);
    }

    private _curPos: number;
    /**要替换或分解的装备实体id */
    private _otherId: number;
}