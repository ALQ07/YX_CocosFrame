import { _decorator, Button, color, Component, instantiate, Label, math, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIConfirm } from '../Common/UIConfirm';
const { ccclass, property } = _decorator;

@ccclass('UIMechaChipOne')
export class UIMechaChipOne extends Component {
    private CurMechaChipName: Label = null;
    private CurMechaChipStage: Label = null;
    private CurMechaChipLv: Label = null;
    private CurMechaChipType: Node = null;
    private CurMechaChipGoods: Node;
    private BaseAttr: Node;
    private AddAttr: Node;
    private SuitNum: Label;
    private CurSuitNode: Node;
    private BtnGroup: Node;
    private ResollveBtn: Node;
    private BuildBtn: Node;
    private LockBtn: Node;
    private DischargeBtn: Node;

    private MechaId: number;//机甲ID
    private ChipUid: number;//芯片Uid
    private Type: number; //是否展示按钮 0不显示，1显示

    protected onLoad(): void {
        let utils = CocosUtils.getInstance();

        this.CurMechaChipName = utils.getObj('Top/Name/nameLab', this.node, Label);
        this.CurMechaChipStage = utils.getObj('Top/quailty/quailty_label', this.node, Label);
        this.CurMechaChipLv = utils.getObj('Top/lv/quailty_label', this.node, Label);
        this.CurMechaChipType = utils.getObj('Top/type/Node', this.node);
        this.CurMechaChipGoods = utils.getObj('Top/Goods', this.node);
        this.LockBtn = utils.getObj('Top/btn_lock', this.node);
        this.BaseAttr = utils.getObj('effect/effectLayout', this.node);
        this.AddAttr = utils.getObj('effect/effectSub/effectLayout', this.node);
        this.SuitNum = utils.getObj('effect/suitSub/effectBg/label', this.node, Label);
        this.CurSuitNode = utils.getObj('effect/suitSub/effectLayout', this.node);
        this.ResollveBtn = utils.getObj('btnGroup/btn_resolve', this.node);
        this.BtnGroup = utils.getObj('btnGroup', this.node);
        this.BuildBtn = utils.getObj('btnGroup/btn_built', this.node);
        this.DischargeBtn = utils.getObj('btnGroup/btn_discharge', this.node);

        this.MechaId = this.node.getComponent(UIComponent).arg.mechaId;
        this.ChipUid = this.node.getComponent(UIComponent).arg.chipUid;
        this.Type = this.node.getComponent(UIComponent).arg.type;

        this.BtnGroup.active = this.Type == 1;

        this.LockBtn.on(Button.EventType.CLICK, this.lockBtnClick, this);
        this.ResollveBtn.on(Button.EventType.CLICK, this.resolveBtnCliK, this);
        this.BuildBtn.on(Button.EventType.CLICK, this.builtBtnClick, this);
        this.DischargeBtn.on(Button.EventType.CLICK, this.dischargeBtnClick, this);
    }

    dischargeBtnClick() {
        GM.Network.SendMsg(12906, { mechaId: this.MechaId, uniteId: this.ChipUid }, (proto: number, data: any) => {
            if (data.code === 0) {
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    resolveBtnCliK() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        if (chipInfo.lock == 1) {
            Utils.ShowTip('当前芯片已锁定，请解锁后尝试分解！');
            return;
        }
        Utils.showConfirm({
            title: '分解确认',
            txt: '是否分解此芯片，确认后直接转化为对应数量分解道具',
            onConfirm: () => {
                GM.Network.SendMsg(12908, [this.ChipUid], (proto, data: any) => {
                    if (data.code === 0) {
                        GM.UIMgr.Close(GM.UIMgr.FindByClass(UIConfirm));
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    }
                }, this);
            },
            showCancel: true,
        })
    }

    builtBtnClick() {
        GM.UIMgr.Open(UIEnum.UIMechaChipUP, { NowSelectId: this.ChipUid, NowMechaId: this.MechaId } as any);
        GM.UIMgr.Close(this.node);
    }

    lockBtnClick() {
        GM.Network.SendMsg(12909, { uniteId: this.ChipUid }, (proto: number, data: any) => {
            if (data.code === 0) {
                this.updateLock();
            }
        }, this);
    }

    protected start(): void {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        let itemConfig = excel.Item_item[chipInfo.csvId];
        let quailtyConfig = Utils.getQualityInfo(itemConfig.Item_id);
        this.CurMechaChipName.string = itemConfig.Name;
        this.CurMechaChipStage.string = quailtyConfig.Name;
        this.CurMechaChipLv.string = chipInfo.lv + '';
        this.CurMechaChipGoods.getComponent(Goods).init(chipInfo.csvId, { num: false, level: chipInfo.lv });
        this.CurMechaChipType.children[itemConfig.position - 1].active = true;
        this.updateLock();
        this.ResollveBtn.active = chipInfo.isUp != 1;
        this.DischargeBtn.active = chipInfo.isUp == 1;

        Object.keys(chipInfo.basicsAttr).forEach((key, index) => {
            let attr = excel.Attr_Attr[key];
            let temp = this.BaseAttr.children[index];
            if (!temp) {
                temp = instantiate(this.BaseAttr.children[0]);
                temp.parent = this.BaseAttr;
            }

            let name = temp.getChildByPath('label').getComponent(Label);
            let num = temp.getChildByPath('Num').getComponent(Label);

            name.string = attr.name;
            if (attr.valuetype == 1) {
                num.string = chipInfo.basicsAttr[key];
            } else {
                num.string = `${chipInfo.basicsAttr[key] / 100}%`;
            }
        })

        let index = 0;
        chipInfo.extraAttr.ForEach((key, value) => {
            let attr = excel.Attr_Attr[value.AttrId];
            let temp = this.AddAttr.children[index];
            if (!temp) {
                temp = instantiate(this.AddAttr.children[0]);
                temp.parent = this.AddAttr;
            }
            let attrLabel = temp.getComponent(Label);
            if (attr.valuetype == 1) {
                attrLabel.string = `${attr.name}${value.AttrNum > 0 ? '+' : '-'}${Math.abs(value.AttrNum)}`;

            } else {
                attrLabel.string = `${attr.name}${value.AttrNum > 0 ? '+' : '-'}${Math.abs(value.AttrNum) / 100}%`;
            }

            if (chipInfo.lv >= itemConfig.AttrUnlockLevel[index]) {
                attrLabel.color = math.color('#050505');
            } else {
                attrLabel.color = math.color('#90897C');
                attrLabel.string += `(${itemConfig.AttrUnlockLevel[index]}级解锁)`;
            }
            index++;
            return true;
        })

        let haveNum = 0;
        if (this.MechaId != 0 && chipInfo.isUp == 1) {
            let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.MechaId);
            Object.values(mechaInfo.chip).forEach(id => {
                let info = GM.player.mechaSystem.chipInfo.Get(id);
                if (info && info.csvId != 0) {
                    let config = excel.Item_item[info.csvId];
                    if (config && config.SuitType == itemConfig.SuitType) {
                        haveNum++;
                    }
                }
            })
        }
        this.SuitNum.string = `套装属性(${haveNum}/4)`;
        this.CurSuitNode.children.forEach((item, index) => {
            item.getChildByPath('label').getComponent(Label).string = index == 0 ? itemConfig.SuitDesc1 : itemConfig.SuitDesc2;
            item.getChildByPath('label').getComponent(Label).color = haveNum >= (index + 1) * 2 ? math.color('050505') : math.color('#90897C');
        })
    }

    updateLock() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        this.LockBtn.children[0].active = chipInfo.lock == 1;
        this.LockBtn.children[1].active = chipInfo.lock == 0;
    }
}