import { _decorator, Button, Component, instantiate, Label, math, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIMechaChipDetail')
export class UIMechaChipDetail extends Component {
    private Left: Node;
    private Right: Node;
    private Chips: Node;
    private BuiltBtn: Node;
    private UpBtn: Node;
    private LeftLockBtn: Node;
    private RightLockBtn: Node;

    private MechaId: number;//机甲ID
    private ChipUid: number;//芯片Uid
    private SelectChipUid: number;//当前左边选的新品Uid
    private SelectPos: number = 0; //当前选择的槽位

    protected onLoad(): void {
        this.Left = this.node.getChildByPath('Layout/left');
        this.Right = this.node.getChildByPath('Layout/right');
        this.Chips = this.node.getChildByPath('Layout/left/selectChip');
        this.BuiltBtn = this.node.getChildByPath('Layout/right/btnGroup/btn_built');
        this.UpBtn = this.node.getChildByPath('Layout/right/btnGroup/btn_equip');
        this.LeftLockBtn = this.node.getChildByPath('Layout/left/Top/btn_lock');
        this.RightLockBtn = this.node.getChildByPath('Layout/right/Top/btn_lock');

        this.MechaId = this.node.getComponent(UIComponent).arg.mechaId;
        this.ChipUid = this.node.getComponent(UIComponent).arg.chipUid;

        this.BuiltBtn.on(Button.EventType.CLICK, this.builtBtnClick, this);
        this.UpBtn.on(Button.EventType.CLICK, this.upBtnClick, this);
        this.LeftLockBtn.on(Button.EventType.CLICK, this.leftlockBtnClick, this);
        this.RightLockBtn.on(Button.EventType.CLICK, this.rightBtnClick, this);
    }

    upBtnClick() {
        GM.Network.SendMsg(12905, { uniteId: this.ChipUid, mechaId: this.MechaId, pos: this.SelectPos }, (proto: number, data: any) => {
            if (data.code === 0) {
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    builtBtnClick() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        GM.UIMgr.Open(UIEnum.UIMechaChipUP, { NowSelectId: this.ChipUid, NowMechaId: chipInfo.isUp == 1 ? this.MechaId : 0 } as any);
        GM.UIMgr.Close(this.node);
    }

    leftlockBtnClick() {
        GM.Network.SendMsg(12909, { uniteId: this.SelectChipUid }, (proto: number, data: any) => {
            if (data.code === 0) {
                this.updateLock(this.LeftLockBtn, this.SelectChipUid);
                this.updateChips();
            }
        }, this);
    }

    rightBtnClick() {
        GM.Network.SendMsg(12909, { uniteId: this.ChipUid }, (proto: number, data: any) => {
            if (data.code === 0) {
                this.updateLock(this.RightLockBtn, this.ChipUid);
            }
        }, this);
    }

    protected start(): void {
        this.updateChips();
        this.updateContent(this.Right, this.ChipUid);
        if (this.Left.active) {
            this.updateContent(this.Left, this.SelectChipUid);
        }
        this.updatePos();
    }

    updateContent(content: Node, chipUid: number) {
        let CurMechaChipName: Label = null;
        let CurMechaChipStage: Label = null;
        let CurMechaChipLv: Label = null;
        let CurMechaChipType: Node = null;
        let CurMechaChipGoods: Node;
        let BaseAttr: Node;
        let AddAttr: Node;
        let SuitNum: Label;
        let CurSuitNode: Node;
        let Lock: Node;

        let utils = CocosUtils.getInstance();

        CurMechaChipName = utils.getObj('Top/Name/nameLab', content, Label);
        CurMechaChipStage = utils.getObj('Top/quailty/quailty_label', content, Label);
        CurMechaChipType = utils.getObj('Top/type/Node', content);
        CurMechaChipGoods = utils.getObj('Top/Goods', content);
        Lock = utils.getObj('Top/btn_lock', content);
        BaseAttr = utils.getObj('effect/effectLayout', content);
        AddAttr = utils.getObj('effect/effectSub/effectLayout', content);
        SuitNum = utils.getObj('effect/suitSub/effectBg/label', content, Label);
        CurSuitNode = utils.getObj('effect/suitSub/effectLayout', content);
        CurMechaChipLv = utils.getObj('Top/lv/quailty_label', content, Label);

        let chipInfo = GM.player.mechaSystem.chipInfo.Get(chipUid);
        let itemConfig = excel.Item_item[chipInfo.csvId];
        let quailtyConfig = Utils.getQualityInfo(itemConfig.Item_id);
        CurMechaChipName.string = itemConfig.Name;
        CurMechaChipStage.string = quailtyConfig.Name;
        CurMechaChipLv.string = chipInfo.lv + '';
        CurMechaChipGoods.getComponent(Goods).init(chipInfo.csvId, { num: false, level: chipInfo.lv });
        CurMechaChipType.children[itemConfig.position - 1].active = true;
        Lock.children[0].active = chipInfo.lock == 1;
        Lock.children[1].active = chipInfo.lock == 0;

        Object.keys(chipInfo.basicsAttr).forEach((key, index) => {
            let attr = excel.Attr_Attr[key];
            let temp = BaseAttr.children[index];
            if (!temp) {
                temp = instantiate(BaseAttr.children[0]);
                temp.parent = BaseAttr;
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
            let temp = AddAttr.children[index];
            if (!temp) {
                temp = instantiate(AddAttr.children[0]);
                temp.parent = AddAttr;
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
        SuitNum.string = `套装属性(${haveNum}/4)`;
        CurSuitNode.children.forEach((item, index) => {
            item.getChildByPath('label').getComponent(Label).string = index == 0 ? itemConfig.SuitDesc1 : itemConfig.SuitDesc2;
            item.getChildByPath('label').getComponent(Label).color = haveNum >= (index + 1) * 2 ? math.color('050505') : math.color('#90897C');
        })
    }

    updateChips() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        let chipConfig = excel.Item_item[chipInfo.csvId];
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.MechaId);
        let chipsArry: number[] = [];
        if (mechaInfo.chip[chipConfig.position * 2 - 1] != 0) {
            chipsArry.push(mechaInfo.chip[chipConfig.position * 2 - 1]);
        }
        if (mechaInfo.chip[chipConfig.position * 2] != 0) {
            chipsArry.push(mechaInfo.chip[chipConfig.position * 2]);
        }

        if (chipsArry.length == 0) {
            this.Left.active = false;
        } else if (chipsArry.length == 1) {
            this.SelectChipUid = chipsArry[0];
            this.Chips.active = false;
        } else {
            this.SelectChipUid = chipsArry[0];
            this.Chips.active = true;
            this.Chips.children.forEach((item, index) => {
                let chip = GM.player.mechaSystem.chipInfo.Get(chipsArry[index])
                let goods = item.getChildByPath('Goods');
                let num = item.getChildByPath('num').getComponent(Label);
                num.string = (chipConfig.position * 2 - 1 + index) + '';
                goods.getComponent(Goods).init(chip.csvId, {
                    num: false, level: chip.lv, selected: this.SelectChipUid == chipsArry[index], showLock: chip.lock == 1,
                    onClick: () => {
                        this.SelectChipUid = chipsArry[index];
                        this.updateContent(this.Left, this.SelectChipUid);
                        this.Chips.children.forEach(item2 => {
                            item2.getChildByPath('Goods/selected').active = false;
                        })
                        goods.getChildByPath('selected').active = true;
                        this.updatePos();
                    }
                })
            })
        }
    }

    updateLock(lock: Node, uid: number) {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(uid);
        lock.children[0].active = chipInfo.lock == 1;
        lock.children[1].active = chipInfo.lock == 0;
    }

    updatePos() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.ChipUid);
        let chipConfig = excel.Item_item[chipInfo.csvId];
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.MechaId);
        if (mechaInfo.chip[chipConfig.position * 2 - 1] == 0) {
            this.SelectPos = chipConfig.position * 2 - 1;
            return;
        }
        if (mechaInfo.chip[chipConfig.position * 2] == 0) {
            this.SelectPos = chipConfig.position * 2;
            return;
        }

        if (mechaInfo.chip[chipConfig.position * 2 - 1] == this.SelectChipUid) {
            this.SelectPos = chipConfig.position * 2 - 1;
            return;
        }
        if (mechaInfo.chip[chipConfig.position * 2] == this.SelectChipUid) {
            this.SelectPos = chipConfig.position * 2;
            return;
        }
    }
}