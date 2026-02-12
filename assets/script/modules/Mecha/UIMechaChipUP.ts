import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, UITransform } from 'cc';
import { Dropdown } from '../Common/Item/Dropdown';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
import { pb } from '../../../GM/Protobuf/pb';
import SuperScrollView from '../Common/SuperScrollView/SuperScrollView';
const { ccclass, property } = _decorator;

@ccclass('UIMechaChipUP')
export class UIMechaChipUP extends Component {
    private CloseBtn: Node;
    private SelectGoods: Node;
    private Name: Label;
    private LevelNode: Node;
    private Exp: Label;
    private NextPB: ProgressBar;
    private NowPB: ProgressBar;
    private BaseAttr: Node;
    private AttachAttr: Node;
    private AttachLayout: Node;
    private PosDropDown: Dropdown;
    private SuperScroll: SuperScrollView;
    private Content: Node;
    private ItemChip: Node = null; // 符合机芯道具，永远在content第一个
    private No: Node;
    private SelectBtn: Node;
    private AddUpBtn: Node;
    private ChipGroup: Node;

    private NowSelectId: number; //当前选择的芯片
    private NowMechaId: number;  //当前选择的机甲ID
    private SelectChips: number[] = []; //当前选择要分解的芯片
    private NowPos: number = 0; //当前选择的的部位
    private TargetLvConfig: excel.IMecha_ChipLevelRow;
    private ShowMechaChips: number[] = [];   //需要展示出来的芯片碎片

    private readonly posList = [
        { label: '无', value: 0 },
        { label: '左臂芯片', value: 1 },
        { label: '右臂芯片', value: 2 },
        { label: '机体芯片', value: 3 },
    ];

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.SelectGoods = this.node.getChildByPath('bg/Top/Goods');
        this.Name = this.node.getChildByPath('bg/Top/name').getComponent(Label);
        this.LevelNode = this.node.getChildByPath('bg/Top/level');
        this.Exp = this.node.getChildByPath('bg/Top/num').getComponent(Label);
        this.NextPB = this.node.getChildByPath('bg/Top/next').getComponent(ProgressBar);
        this.NowPB = this.node.getChildByPath('bg/Top/now').getComponent(ProgressBar);
        this.BaseAttr = this.node.getChildByPath('bg/Top/ScrollView/view/content/baseAttr');
        this.AttachAttr = this.node.getChildByPath('bg/Top/ScrollView/view/content/attachAttr');
        this.AttachLayout = this.node.getChildByPath('bg/Top/ScrollView/view/content/attachAttr/Layout');
        this.PosDropDown = this.node.getChildByPath('bg/chip/di/Dropdown').getComponent(Dropdown);
        this.SuperScroll = this.node.getChildByPath('bg/chip/chipBag').getComponent(SuperScrollView);
        this.Content = this.node.getChildByPath('bg/chip/chipBag/view/content');
        this.ItemChip = this.Content.children[0];
        this.No = this.node.getChildByPath('bg/chip/no');
        this.SelectBtn = this.node.getChildByPath('bg/Down/btnGroup/btn_quickSelect');
        this.AddUpBtn = this.node.getChildByPath('bg/Down/btnGroup/btn_up');
        this.ChipGroup = this.node.getChildByPath('bg/Down/chipGroup');

        this.NowSelectId = this.node.getComponent(UIComponent).arg.NowSelectId;
        this.NowMechaId = this.node.getComponent(UIComponent).arg.NowMechaId;

        this.PosDropDown.Init('全部', this.posList, (value: number) => {
            this.NowPos = value;

            this.updateContent();
            this.updateExp();
        });

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.SelectBtn.on(Button.EventType.CLICK, this.selectBtnClick, this);
        this.AddUpBtn.on(Button.EventType.CLICK, this.addUpBtnClick, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    selectBtnClick() {
        let Data = GM.player.mechaSystem.getIdelChipArray();
        let addNum = 0;
        Data.forEach((item, index) => {
            let chipInfo = GM.player.mechaSystem.chipInfo.Get(item.id);
            let chipConfig = excel.Item_item[item.goodsData.id];

            if ((this.NowPos == 0 || this.NowPos == chipConfig.position) && this.NowSelectId != item.id) {
                if (addNum < 20 && !this.SelectChips.includes(item.id)) {
                    this.SelectChips.push(item.id);
                    addNum++;
                }
            }
        })

        this.updateContent();
        this.updateExp();
        this.updateBase();
    }

    addUpBtnClick() {
        if (this.SelectChips.length == 0) {
            return;
        }
        let list: {
            itemId: number,
            itemNum: number
        }[] = [];
        this.SelectChips.forEach(id => {
            if (id == 2039) {
                list.push({ itemId: 2039, itemNum: GM.player.bagMap.Get(2039).itemNum });
            } else {
                list.push({ itemId: id, itemNum: 1 })
            }
        })
        let info = GM.player.mechaSystem.chipInfo.Get(this.NowSelectId);
        let maxLv = Object.values(excel.Mecha_ChipLevel).length;
        if (info.lv >= maxLv) {
            Utils.ShowTip('已到达最高等级');
            this.SelectChips = [];
            this.updateUI();
            return;
        }
        GM.Network.SendMsg(12907, { uniteId: this.NowSelectId, itemList: list }, (proto: number, data: any) => {
            if (data.code === 0) {
                this.SelectChips = [];
                Utils.ShowTip('强化成功');
                this.updateUI();
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.updateExp();
        this.updateBase();
        this.updateContent();
        this.updateChip();
    }

    updateBase() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.NowSelectId);
        let chipConfig = excel.Item_item[chipInfo.csvId];
        let maxLv = Object.values(excel.Mecha_ChipLevel).length;
        let lvConfig = excel.Mecha_ChipLevel[chipInfo.lv];

        this.SelectGoods.getComponent(Goods).init(chipConfig.Item_id, { num: false, level: chipInfo.lv });
        this.Name.string = chipConfig.Name;
        this.LevelNode.children[0].getComponent(Label).string = chipInfo.lv + '级';
        this.LevelNode.children[2].getComponent(Label).string = (this.TargetLvConfig?.Level || 0) + '级';
        this.LevelNode.children[1].active = chipInfo.lv != maxLv;
        this.LevelNode.children[2].active = chipInfo.lv != maxLv;

        if (chipInfo.lv == maxLv) {
            this.NowPB.progress = 1;
        } else {
            this.NowPB.progress = chipInfo.exp / lvConfig.NeedExp;
        }

        let bassKeys = Object.keys(chipInfo.basicsAttr);
        let attrConfig = excel.Attr_Attr[bassKeys[0]];

        if (attrConfig.valuetype == 1) {
            this.BaseAttr.children[0].getComponent(Label).string = attrConfig.name + lvConfig.Value;
            this.BaseAttr.children[2].getComponent(Label).string = attrConfig.name + (this.TargetLvConfig?.Value || 0);
        } else {
            this.BaseAttr.children[0].getComponent(Label).string = `${attrConfig.name}${(lvConfig.Value) / 100}%`;
            this.BaseAttr.children[2].getComponent(Label).string = `${attrConfig.name}${(this.TargetLvConfig?.Value || 0) / 100}%`;
        }

        this.BaseAttr.children[1].active = chipInfo.lv != maxLv;
        this.BaseAttr.children[2].active = chipInfo.lv != maxLv;


        let index = 0;
        this.AttachAttr.active = false;
        this.AttachLayout.children.forEach(item => item.active = false);
        for (let i = 0; i < chipConfig.AttrUnlockLevel.length; i++) {
            if (chipInfo.lv < chipConfig.AttrUnlockLevel[i] && chipConfig.AttrUnlockLevel[i] <= this.TargetLvConfig.Level) {
                this.AttachAttr.active = true;
                let temp = this.AttachLayout.children[index++];
                if (!temp) {
                    temp = instantiate(this.AttachLayout.children[0]);
                    temp.parent = this.AttachLayout;
                }
                temp.active = true;

                let attrData = chipInfo.extraAttr[i + 1];
                let attachAttr = excel.Attr_Attr[attrData.AttrId];
                if (attachAttr.valuetype == 1) {
                    temp.getComponent(Label).string = `${attachAttr.name}${attrData.AttrNum > 0 ? '+' : '-'}${Math.abs(attrData.AttrNum)}`;
                } else {
                    temp.getComponent(Label).string = `${attachAttr.name}${attrData.AttrNum > 0 ? '+' : '-'}${Math.abs(attrData.AttrNum) / 100}%`;
                }
            }
        }
    }

    updateContent() {
        this.ShowMechaChips = [];
        let HaveNum = GM.player.bagMap.Get(2039)?.itemNum as number || 0;
        if (HaveNum > 0 && this.NowPos == 0) {
            this.ShowMechaChips.push(2039);
        }

        let Data = GM.player.mechaSystem.getIdelChipArray();
        Data.forEach((item, index) => {
            let chipConfig = excel.Item_item[item.goodsData.id]
            let chipInfo = GM.player.mechaSystem.chipInfo.Get(item.id);
            if ((this.NowPos == 0 || this.NowPos == chipConfig.position) && chipInfo.lock != 1 && chipInfo.uniteId != this.NowSelectId) {
                this.ShowMechaChips.push(item.id);
            }
        })
        this.No.active = this.ShowMechaChips.length <= 0;
        this.SuperScroll.numItems = this.ShowMechaChips.length;
        this.SuperScroll.updateAll();
    }

    public updateMechaChip(item: Node, index: number) {
        let id = this.ShowMechaChips[index];
        if (id == 2039) {
            item.getComponent(Goods).init(2039, {
                num: GM.player.bagMap.Get(2039)?.itemNum as number, selected: this.SelectChips.includes(2039),
                onClick: () => {
                    if (this.SelectChips.includes(2039)) {
                        this.SelectChips = this.SelectChips.filter(item => item != 2039);
                    } else {
                        this.SelectChips.push(2039);
                    }
                    this.updateContent();
                    this.updateExp();
                    this.updateBase();
                }
            })
        } else {
            let chipInfo = GM.player.mechaSystem.chipInfo.Get(id);
            item.getComponent(Goods).init(chipInfo.csvId, {
                selected: this.SelectChips.includes(id),
                num: false,
                level: chipInfo.lv,
                onClick: () => {
                    if (this.SelectChips.includes(id)) {
                        this.SelectChips = this.SelectChips.filter(ids => ids != id);
                    } else {
                        this.SelectChips.push(id);
                    }
                    this.updateContent();
                    this.updateExp();
                    this.updateBase();
                }
            })
        }
    }

    updateExp() {
        let chipInfo = GM.player.mechaSystem.chipInfo.Get(this.NowSelectId);
        let lvConfig = excel.Mecha_ChipLevel[chipInfo.lv];
        let maxLv = Object.values(excel.Mecha_ChipLevel).length;
        this.TargetLvConfig = excel.Mecha_ChipLevel[chipInfo.lv + 1];//默认目标等级是下一等级
        if (chipInfo.lv == maxLv) {
            this.Exp.node.active = false;
        }
        let getNum = chipInfo.exp;
        if (this.SelectChips.length == 0) {
            this.NextPB.progress = 0;
            this.Exp.string = this.Exp.node.active ? chipInfo.exp + '/' + lvConfig.NeedExp : '';
        } else {
            this.SelectChips.forEach(id => {
                if (id == 2039) {
                    let haveNum = GM.player.bagMap.Get(2039)?.itemNum as number || 0;
                    getNum += haveNum;
                } else {
                    let chipInfo = GM.player.mechaSystem.chipInfo.Get(id);
                    for (let i = 1; i < chipInfo.lv; i++) {
                        let lvConfig = excel.Mecha_ChipLevel[i];
                        getNum += lvConfig.NeedExp;
                    }
                    let chipConfig = excel.Item_item[chipInfo.csvId];
                    getNum += chipConfig.ChipExp;
                }
            })
            let allGet = getNum;
            for (let i = chipInfo.lv; i < maxLv; i++) {
                let lvConfig = excel.Mecha_ChipLevel[i];
                if (lvConfig.NeedExp <= allGet) {
                    allGet -= lvConfig.NeedExp;
                    this.TargetLvConfig = excel.Mecha_ChipLevel[i + 1];
                } else {
                    break;
                }
            }
            this.Exp.string = this.Exp.node.active ? (getNum) + '/' + lvConfig.NeedExp : '';
            this.NextPB.progress = chipInfo.lv != maxLv ? (getNum) / lvConfig.NeedExp : 0;
        }
        this.LevelNode.children[2].getComponent(Label).string = (this.TargetLvConfig?.Level || 0) + '级';
    }



    updateChip() {
        if (this.NowMechaId == 0) {
            this.ChipGroup.active = false;
            let startSize = this.Content.parent.parent.getComponent(UITransform).contentSize;
            this.Content.parent.parent.getComponent(UITransform).setContentSize(startSize.width, 800);
            return;
        }
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.NowMechaId);
        this.ChipGroup.children.forEach((item, index) => {
            item.children.forEach((item2, index2) => {
                if (mechaInfo.chip[index * 2 + index2 + 1]) {
                    item2.getChildByPath('Goods').active = true;

                    let chipInfo = GM.player.mechaSystem.chipInfo.Get(mechaInfo.chip[index * 2 + index2 + 1]);
                    item2.getChildByPath('Goods').getComponent(Goods).init(chipInfo.csvId, {
                        num: false, level: chipInfo.lv, showLock: chipInfo.lock == 1, selected: chipInfo.uniteId == this.NowSelectId,
                        onClick: () => {
                            this.NowSelectId = chipInfo.uniteId;
                            this.ChipGroup.children.forEach((item3) => {
                                item3.children.forEach((item4) => {
                                    item4.children[0].getComponent(Goods).setSelected(false);
                                })
                            })
                            item2.getChildByPath('Goods').getComponent(Goods).setSelected(true);
                            this.updateExp();
                            this.updateBase();
                            this.updateContent();
                        }
                    });
                } else {
                    item2.getChildByPath('Goods').active = false;
                }
            })
        })
    }
}