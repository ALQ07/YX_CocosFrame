import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIMechaChipDetails')
export class UIMechaChipDetails extends Component {
    private curMechaChipName: Label = null;
    private curMechaChipStage: Label = null;
    private curMechaChipType: Node = null;
    private curTopBgSpr: Sprite = null;
    private curMechaChipIconSpr: Sprite = null;
    private curMechaChipIconBgSpr: Sprite = null;
    private curSuitNode: Node = null;

    private MechaId: number;

    protected onLoad(): void {
        let utils = CocosUtils.getInstance();

        this.curMechaChipName = utils.getObj('mechaChip_details/Top/Name/nameLab', this.node, Label);
        this.curMechaChipStage = utils.getObj('mechaChip_details/Top/quailty/quailty_label', this.node, Label);
        this.curTopBgSpr = utils.getObj('mechaChip_details/Top/bg', this.node, Sprite);
        this.curMechaChipType = utils.getObj('mechaChip_details/Top/type/Node', this.node);
        this.curMechaChipIconSpr = utils.getObj('mechaChip_details/Top/icon/icon', this.node, Sprite);
        this.curMechaChipIconBgSpr = utils.getObj('mechaChip_details/Top/icon/Box', this.node, Sprite);
        this.curSuitNode = utils.getObj('mechaChip_details/effect/suitSub/effectLayout', this.node);

        this.MechaId = this.node.getComponent(UIComponent).arg;
    }

    protected start(): void {
        let itemConfig = excel.Item_item[this.MechaId];
        let quailtyConfig = Utils.getQualityInfo(itemConfig.Item_id);
        Utils.setSpriteFrame(this.curMechaChipIconSpr, itemConfig.Icon);
        Utils.setSpriteFrame(this.curMechaChipIconBgSpr, quailtyConfig.QualityBg, SpriteType.quailityIcon);
        this.curMechaChipName.string = itemConfig.Name;
        this.curMechaChipStage.string = quailtyConfig.Name;
        this.curMechaChipType.children[itemConfig.position - 1].active = true;

        this.curSuitNode.children.forEach((item, index) => {
            item.getChildByPath('label').getComponent(Label).string = index == 0 ? itemConfig.SuitDesc1 : itemConfig.SuitDesc2;
        })
    }

}