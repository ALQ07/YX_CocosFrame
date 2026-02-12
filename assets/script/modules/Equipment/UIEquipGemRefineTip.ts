import { _decorator, Button, color, Component, Label, math, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
//**宝石洗练弹窗界面 */
@ccclass('UIEquipGemRefineTip')
export class UIEquipGemRefineTip extends Component {
    private closeBtn: Node = null;
    private refineBtn: Node = null;
    private gem: Goods = null;
    private entryLab: Label = null;
    private hasNumLab: Label = null;
    private limitNumLab: Label = null;
    private costIcon: Node = null;
    private uniteId: number = 0;

    protected onLoad(): void {
        this.initNode();
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.refineBtn.on(Button.EventType.CLICK, this.onRefine, this);
    }
    start() {
        this.uniteId = this.node.getComponent(UIComponent).arg;
        this.updateUI();
    }

    initNode() {
        this.closeBtn = this.node.getChildByPath('bg/btn_close');
        this.refineBtn = this.node.getChildByPath('btngroup/btn_xilian');
        this.gem = this.node.getChildByPath('Sprite/Goods').getComponent(Goods);
        this.entryLab = this.node.getChildByPath('entryBg/content').getComponent(Label);
        this.hasNumLab = this.node.getChildByPath('cost/Layout/hasNum').getComponent(Label);
        this.limitNumLab = this.node.getChildByPath('cost/Layout/limitNum').getComponent(Label);
        this.costIcon = this.node.getChildByPath('cost/Goods');
    }

    updateUI() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        const goodsinfo = excel.Item_item[gemItemDate.goodsData.id];
        const costitem = excel.Item_item[goodsinfo.GemWashCost[0][0]];
        const cost = goodsinfo.GemWashCost[0][1];
        const have = GM.player.getItemNum(costitem.Item_id);
        const geminfo = excel.Gem_GemSkill[gemItemDate.gemId];
        let attrData = excel.Gem_Gem[gemItemDate.gemId];
        const attrs = attrData.Gem_Attr;
        let desc = attrData.GemDesc;
        let index = 0;
        desc = desc.replace(/%d/g, () => {

            //const attrType =
            let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
            let replaceValue: string = "";
            if (attr.IsTime) {
                replaceValue = (attrs[index][1] / attr.IsTime).toString();
            } else {
                replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
            }
            index++;
            return replaceValue;
        })
        this.entryLab.string = desc;
        this.gem.init(gemItemDate.goodsData.id, {
            num: false,
            gemPos: gemItemDate.position,
            onClick: () => {
                GM.UIMgr.Open(UIEnum.UIGemDetailsTip, {
                    goodId: gemItemDate.goodsData.id,
                    num: GM.player.equipSystem.gemInfo.Get(this.uniteId).num,
                    gemId: gemItemDate.gemId,
                    position: gemItemDate.position,
                } as any)
            }
        });
        let itemID = excel.Item_item[goodsinfo.GemWashCost[0][0]].Item_id
        this.costIcon.getComponent(Goods).init(itemID, { num: false });
        //Utils.setSpriteFrame(this.costIconSpr, costitem.Icon);
        this.hasNumLab.string = have + '';
        this.hasNumLab.color = have >= cost ? math.color(108, 125, 140, 255) : color(excel.Constant_constant[8].Value5);
        this.limitNumLab.string = cost + '';
    }

    onRefine() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        const iteminfo = excel.Item_item[gemItemDate.goodsData.id];
        const cost = iteminfo.GemWashCost[0][1];
        const have = GM.player.getItemNum(iteminfo.GemWashCost[0][0]);
        if (have >= cost) {
            GM.Network.SendMsg(10706, { uniteId: this.uniteId }, (proto, data: pb.ISCRefineGem) => {
                if (data.code == 0) {
                    Utils.ShowTip('宝石洗练成功');
                    this.uniteId = Number(data.gemInfo.uniteId);
                    this.updateUI();
                }
            }, this);
        } else {
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        }
    }
}


