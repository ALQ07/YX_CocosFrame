import { _decorator, Button, Component, instantiate, Label, math, Node, ScrollView, Sprite, UITransform } from 'cc';
import SuperScrollView from '../Common/SuperScrollView/SuperScrollView';
import { Dropdown } from '../Common/Item/Dropdown';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import GM from '../../../GM/GM';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Mecha3 } from '../RedPointList/Mecha3';
import { Mecha4 } from '../RedPointList/Mecha4';
import { Mecha5 } from '../RedPointList/Mecha5';
import { Mecha6 } from '../RedPointList/Mecha6';
import { Mecha8 } from '../RedPointList/Mecha8';
import { Mecha7 } from '../RedPointList/Mecha7';
import { SuccessPageIndex } from '../Common/Item/UIGreatItemRiseSuccess';
import { ChipItemData } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipSystem';
const { ccclass, property } = _decorator;

@ccclass('UIMechaUP')
export class UIMechaUP extends Component {
    private CloseBtn: Node;
    private SuperScroll: SuperScrollView;
    private LeftBtn: Node;
    private RightBtn: Node;

    private HaveNode: Node;
    private BtnGroup: Node;
    private HaveContent: Node;
    private UpLevel: Node;
    private UpLvBtn: Node;
    private UpStage: Node;
    private UpStageBtn: Node;
    private StageAttrBtn: Node;
    private UpSkill: Node;
    private Chip: Node;
    private ChipAttrBtn: Node;
    private EquipmentChip: Node;
    private SuitNode: Node;
    private ChipBag: Node;
    private BagBtn: Node;
    private Dropdown: Dropdown;

    private NoNode: Node;
    private Attr: Node;
    private NoSkill: Node;
    private LockBtn: Node;
    private CoinIcon: Node;
    private CoinHaveNum: Label;
    private CoinNeedNum: Label;

    private LockRed: Node;
    private UpLvRed: Node;
    private UpStageRed: Node;
    private UpSkillRed: Node;
    private MechaChipRed: Node;

    private SelectId: number = 0;   //当前选择的机甲ID
    private MechaIds: Array<number> = [];   //所有机甲ID集合
    private ChipType: number = 0;    //当前筛选的芯片类型
    private NowIndex = 0;
    private ChipArray: ChipItemData[] = []; // 所有的芯片
    private ShowChipArray: ChipItemData[] = []; // 满足筛选条件的芯片

    private suit_format: string;
    private two_format: string;
    private four_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.SuperScroll = this.node.getChildByPath('bg/mechaModel').getComponent(SuperScrollView);
        this.LeftBtn = this.node.getChildByPath('bg/btn_left');
        this.RightBtn = this.node.getChildByPath('bg/btn_right');

        this.HaveNode = this.node.getChildByPath('bg/have');
        this.HaveContent = this.HaveNode.getChildByPath('content');
        this.BtnGroup = this.HaveNode.getChildByPath('btnGroup');
        this.UpLevel = this.HaveContent.getChildByPath('riseLevel');
        this.UpLvBtn = this.UpLevel.getChildByPath('btn_rise');
        this.UpStage = this.HaveContent.getChildByPath('riseStar');
        this.UpStageBtn = this.UpStage.getChildByPath('btn_rise');
        this.StageAttrBtn = this.UpStage.getChildByPath('btn_detail');
        this.UpSkill = this.HaveContent.getChildByPath('skill');
        this.Chip = this.HaveContent.getChildByPath('chip');
        this.ChipAttrBtn = this.Chip.getChildByPath('btn_detail');
        this.EquipmentChip = this.Chip.getChildByPath('equipmentChip');
        this.SuitNode = this.Chip.getChildByPath('suitDetail');
        this.ChipBag = this.Chip.getChildByPath('chipBag');
        this.BagBtn = this.Chip.getChildByPath('btn_bag');
        this.Dropdown = this.ChipBag.getChildByPath('Dropdown').getComponent(Dropdown);

        this.NoNode = this.node.getChildByPath('bg/notHave');
        this.Attr = this.NoNode.getChildByPath('ScrollView/view/content/attr');
        this.NoSkill = this.NoNode.getChildByPath('ScrollView/view/content/skill');
        this.LockBtn = this.NoNode.getChildByPath('btn_unlock');
        this.CoinIcon = this.NoNode.getChildByPath('coin/icon');
        this.CoinHaveNum = this.NoNode.getChildByPath('coin/have').getComponent(Label);
        this.CoinNeedNum = this.NoNode.getChildByPath('coin/need').getComponent(Label);

        this.LockRed = this.NoNode.getChildByPath('btn_unlock/red');
        this.UpLvRed = this.BtnGroup.getChildByPath('btn_riseLevel/red');
        this.UpStageRed = this.BtnGroup.getChildByPath('btn_riseStar/red');
        this.UpSkillRed = this.BtnGroup.getChildByPath('btn_skill/red');
        this.MechaChipRed = this.BtnGroup.getChildByPath('btn_chip/red');

        this.suit_format = this.SuitNode.getChildByPath('view/content/obj/suitNum').getComponent(Label).string;
        this.two_format = this.SuitNode.getChildByPath('view/content/obj/detail/suit2').getComponent(Label).string;
        this.four_format = this.SuitNode.getChildByPath('view/content/obj/detail/suit4').getComponent(Label).string;

        this.SelectId = this.node.getComponent(UIComponent).arg;

        Object.values(excel.Mecha_Mecha).forEach(item => this.MechaIds.push(item.ID));
        this.NowIndex = this.MechaIds.indexOf(this.SelectId);

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.LeftBtn.on(Button.EventType.CLICK, this.leftBtnClick, this);
        this.RightBtn.on(Button.EventType.CLICK, this.rightBtnClick, this);
        this.UpLvBtn.on(Button.EventType.CLICK, this.upLevelBtnClick, this);
        this.UpStageBtn.on(Button.EventType.CLICK, this.upStageBtnClick, this);
        this.StageAttrBtn.on(Button.EventType.CLICK, this.stageAttrBtnClick, this);
        this.BagBtn.on(Button.EventType.CLICK, this.bagBtnClick, this);
        this.ChipAttrBtn.on(Button.EventType.CLICK, this.chipAttrBtnClick, this);
        this.LockBtn.on(Button.EventType.CLICK, this.lockBtnClick, this);

        this.BtnGroup.children.forEach((item, index) => {
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                this.btnGroupClick(index);
            }, this);
        })

        this.SuperScroll.numItems = Object.values(excel.Mecha_Mecha).length;
        this.SuperScroll.node.on(ScrollView.EventType.SCROLLING, this.doSpecialEffect, this);
        this.SuperScroll.node.on(ScrollView.EventType.SCROLL_ENDED, this.onScrollEnd, this);

        const options = [
            { label: '全部', value: 0 },
            { label: '左臂芯片', value: 1 },
            { label: '右臂芯片', value: 2 },
            { label: '机体芯片', value: 3 },
        ];
        this.Dropdown.Init('全部', options, (value: number) => {
            this.ChipType = value;
            this.updateChipBag();
        });

        GM.EventMgr.Listen([12900, 12901, 12903, 12904], () => {
            this.updateUI();
            this.SuperScroll.updateAll();
        }, this);
        GM.EventMgr.Listen([12905, 12906, 12907, 12908, 12909], () => {
            this.updateChip();
        }, this);
    }

    changeIconClick() {
        let noHaveIcon = this.node.getChildByPath('bg/notHave/coin/icon').getComponent(Sprite)
        let itemID = excel.Mecha_MechaStarLevel[this.SelectId].StarCost[0][0];
        Utils.setSpriteFrame(noHaveIcon, excel.Item_item[itemID].Icon, SpriteType.icon)
        noHaveIcon.node.off(Node.EventType.TOUCH_END);
        noHaveIcon.node.on(Node.EventType.TOUCH_END, () => {
            let itemNum = GM.player.bagMap.Get(itemID).itemNum
            GM.UIMgr.Open(UIEnum.UIItemtip, {
                id: itemID,
                num: itemNum,
            } as any);
        }, this)
    }

    private doSpecialEffect(): void {
        //change the scale according to the distance to the middle
        var midX: number = -this.SuperScroll.content.position.x + this.SuperScroll.getComponent(UITransform).width / 2;
        var cnt: number = this.SuperScroll.content.children.length;
        for (var i: number = 0; i < cnt; i++) {
            var obj: Node = this.SuperScroll.content.children[i];
            // var dist: number = Math.abs(midX - obj.position.x - obj.getComponent(UITransform).width / 2);
            var dist: number = Math.abs(midX - obj.position.x);
            if (dist > obj.getComponent(UITransform).width) //no intersection
                obj.setScale(1, 1);
            else {
                var ss: number = 1 + (1 - dist / obj.getComponent(UITransform).width) * 0.3;
                obj.setScale(ss, ss);
            }
        }
    }

    onListRender(item: Node, idx: number) {
        let id = this.MechaIds[idx];
        item.name = id + '';
        let icon = item.getChildByPath('yes');
        let name = item.getChildByPath('name').getComponent(Label);
        let stars = item.getChildByPath('starGroup');

        let config = excel.Mecha_Mecha[id];
        let info = GM.player.mechaSystem.mechaInfo?.Get(id) || null;
        Utils.setSpriteFrame(icon, config.ResModel);
        name.string = config.Name;
        let star = info?.star || 0;
        stars.children.forEach((item, index) => {
            let on = item.getChildByPath('on');
            let secOn = item.getChildByPath('secOn');

            on.active = star <= 5 && (index + 1) <= star;
            secOn.active = star > 5 && (index + 1) <= (star % 5 == 0 ? 5 : star % 5);
        })
    }

    onScrollEnd() {
        this.SuperScroll.content.children.forEach(item => {
            if (item.scale.x > 1) {
                this.NowIndex = this.MechaIds.indexOf(parseInt(item.name));
            }
        })
        this.SelectId = this.MechaIds[this.NowIndex];
        this.updateUI();
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    leftBtnClick() {
        this.NowIndex = (this.NowIndex - 1) < 0 ? this.SuperScroll.numItems - 1 : this.NowIndex - 1;
        this.SuperScroll.scrollTo(this.NowIndex);
        this.Dropdown.selectFun(0);
        this.initBagBtn();
    }

    rightBtnClick() {
        this.NowIndex = this.NowIndex + 1 >= this.SuperScroll.numItems ? 0 : this.NowIndex + 1;
        this.SuperScroll.scrollTo(this.NowIndex);
        this.Dropdown.selectFun(0);
        this.initBagBtn();
    }

    btnGroupClick(index: number) {
        this.HaveContent.children.forEach(item => item.active = false);
        this.HaveContent.children[index].active = true;
        this.BtnGroup.children.forEach(item => item.getChildByPath('check').active = false);
        this.BtnGroup.children[index].getChildByPath('check').active = true;
    }

    upLevelBtnClick() {
        let info = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        let lvConfig = excel.Mecha_MechaLevel[info.lv];
        lvConfig.LevelCost.forEach(item => {
            if ((GM.player.bagMap.Get(item[0])?.itemNum || 0) < item[1]) {
                Utils.ShowTip('机甲升级，道具不足');
                return;
            }
        })

        GM.Network.SendMsg(12900, { mechaId: this.SelectId }, (proto: number, data: any) => {
            if (data.code === 0) {
                Utils.ShowTip('升级成功');
            }
        }, this);
    }

    upStageBtnClick() {
        let info = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        let starConfig = excel.Mecha_MechaStarLevel[info.star + this.SelectId];
        for (let i = 0; i < starConfig.StarCost.length; i++) {
            let item = starConfig.StarCost[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                GM.Network.SendMsg(12901, { mechaId: this.SelectId, itemId: item[0] }, (proto: number, data: any) => {
                    if (data.code === 0) {
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, { itemId: this.SelectId, curChangeId: starConfig.ID + 1, lastChangeId: starConfig.ID, pageIndex: SuccessPageIndex.mecha } as any);
                    }
                }, this);

                return;
            }
        }

        for (let i = 0; i < starConfig.CostReplace.length; i++) {
            let item = starConfig.CostReplace[i];
            if ((GM.player.bagMap.Get(item[0])?.itemNum as number || 0) >= item[1]) {
                GM.Network.SendMsg(12901, { mechaId: this.SelectId, itemId: item[0] }, (proto: number, data: any) => {
                    if (data.code === 0) {
                        Utils.ShowTip('升级成功');
                    }
                }, this);

                return;
            }
        }

        Utils.ShowTip('道具不足');
    }

    stageAttrBtnClick() {
        GM.UIMgr.Open(UIEnum.UIMechaUPDetail, this.SelectId as any);
    }

    lockBtnClick() {
        let info = GM.player.mechaSystem.mechaInfo?.Get(this.SelectId) || null;
        let starConfig = excel.Mecha_MechaStarLevel[this.SelectId];
        starConfig.StarCost.forEach(item => {
            if ((GM.player.bagMap.Get(item[0])?.itemNum || 0) < item[1]) {
                Utils.ShowTip('道具不足');
                return;
            }
        })

        GM.Network.SendMsg(12903, { mechaId: this.SelectId }, (proto: number, data: any) => {
            if (data.code === 0) {
                GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, { itemId: this.SelectId, curChangeId: starConfig.ID + 1, lastChangeId: 0, pageIndex: SuccessPageIndex.mecha } as any);
            }
        }, this);
    }

    bagBtnClick() {
        if (this.SuitNode.active) {
            this.SuitNode.active = false;
            this.ChipBag.active = true;
            this.BagBtn.getChildByPath('Label1').active = false;
            this.BagBtn.getChildByPath('Label2').active = true;
            this.updateChipBag();
        } else {
            this.SuitNode.active = true;
            this.ChipBag.active = false;
            this.BagBtn.getChildByPath('Label1').active = true;
            this.BagBtn.getChildByPath('Label2').active = false;
        }
    }

    chipAttrBtnClick() {
        GM.UIMgr.Open(UIEnum.UIMechaChipAttrDetail, this.SelectId as any);
    }

    protected start(): void {
        this.doSpecialEffect();
        this.SuperScroll.scrollTo(this.MechaIds.indexOf(this.SelectId));
        this.updateUI();
    }

    updateUI() {
        this.HaveNode.active = false;
        this.NoNode.active = false;
        let info = GM.player.mechaSystem.mechaInfo?.Get(this.SelectId) || null;
        if (info && info.mechaId) {
            this.HaveNode.active = true;
            this.updateHave();
        } else {
            this.NoNode.active = true;
            this.updateNo();
        }
        this.changeIconClick()
    }

    updateNo() {
        let config = excel.Mecha_Mecha[this.SelectId];
        let lvConfig = excel.Mecha_MechaLevel[1];
        let attrConfig = excel.Attr_Attr[lvConfig.Attr[config.Quality - 4][0]];
        this.Attr.getChildByPath('name').getComponent(Label).string = attrConfig.name;
        this.Attr.getChildByPath('num').getComponent(Label).string = lvConfig.Attr[config.Quality - 4][1] + '';
        this.NoSkill.children.forEach(item => item.active = false);
        let skillArray: Array<excel.IMecha_MechaSkillRow> = Object.values(excel.Mecha_MechaSkill).filter(item => item.MechaID == this.SelectId && item.SkillType == 1);
        skillArray.forEach((item, index) => {
            let temp = this.NoSkill.children[index];
            if (!temp) {
                temp = instantiate(this.NoSkill.children[0]);
                temp.parent = this.NoSkill;
            }
            temp.active = true;

            let name = temp.getChildByPath('Layout/name').getComponent(Label);
            let lv = temp.getChildByPath('Layout/level').getComponent(Label);
            let desc = temp.getChildByPath('detail').getComponent(Label);
            let lock = temp.getChildByPath('lock').getComponent(Label);

            name.string = item.SkillName;
            lv.string = 1 + '级';
            if (item.SkillValue1.length > 0) {
                desc.string = item.SkillDesc.replace('%d', `${item.SkillValue1[1] / 100}%`);
            } else {
                desc.string = item.SkillDesc
            }
            lock.string = `${item.UnlockLevel}星解锁`;
        })

        let stageConfig = excel.Mecha_MechaStarLevel[this.SelectId];
        let itemConfig = excel.Item_item[stageConfig.StarCost[0][0]];
        let haveNum = GM.player.bagMap.Get(stageConfig.StarCost[0][0])?.itemNum as number || 0;
        Utils.setSpriteFrame(this.CoinIcon, itemConfig.Icon);
        this.CoinHaveNum.string = haveNum.toString();
        this.CoinNeedNum.string = `/${stageConfig.StarCost[0][1]}`;
        this.CoinHaveNum.color = haveNum >= stageConfig.StarCost[0][1] ? math.color('#FFFFFF') : math.color('#FF0000')

        this.LockRed.getComponent(Mecha3).setId(this.SelectId);
    }

    updateHave() {
        this.updateUpLevel();
        this.updateUpStage();
        this.updateUpSkill();
        this.updateChip();
        this.updateHaveRed();
    }

    updateUpLevel() {
        let maxLv = Object.values(excel.Mecha_MechaLevel).length;

        let lv = this.UpLevel.getChildByPath('level');
        let attrContent = this.UpLevel.getChildByPath('attr/ScrollView/view/content');
        let cost = this.UpLevel.getChildByPath('cost');
        let goods = this.UpLevel.getChildByPath('cost/goods');
        let maxBtn = this.UpLevel.getChildByPath('btn_risefull');

        let info = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        let isGetMax = info.lv >= maxLv;
        lv.getChildByPath('level1').getComponent(Label).string = `${info.lv}级`;
        lv.getChildByPath('level2').getComponent(Label).string = `${info.lv + 1}级`;
        lv.getChildByPath('level2').active = !isGetMax;
        lv.getChildByPath('to').active = !isGetMax;

        let mechaConfig = excel.Mecha_Mecha[this.SelectId];
        let lvConfig = excel.Mecha_MechaLevel[info.lv];
        let nextLvConfig = excel.Mecha_MechaLevel[info.lv + 1];

        let attrConfig = excel.Attr_Attr[lvConfig.Attr[mechaConfig.Quality - 4][0]];
        attrContent.children[0].children[0].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
        attrContent.children[0].children[0].getChildByPath('num').getComponent(Label).string = lvConfig.Attr[mechaConfig.Quality - 4][1] + '';
        attrContent.children[0].children[2].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
        attrContent.children[0].children[2].getChildByPath('num').getComponent(Label).string = (nextLvConfig?.Attr[mechaConfig.Quality - 4][1] || 0) + '';
        attrContent.children[0].children[1].active = !isGetMax;
        attrContent.children[0].children[2].active = !isGetMax;

        if (isGetMax) {
            this.UpLvBtn.active = false;
            maxBtn.active = true;
            cost.active = false;
        } else {
            this.UpLvBtn.active = true;
            maxBtn.active = false;
            cost.active = true;
            lvConfig.LevelCost.forEach((item, index) => {
                let temp = goods.children[index];
                if (!temp) {
                    temp = instantiate(goods.children[0]);
                    temp.parent = goods;
                }

                let good = temp.getChildByPath('Goods');
                let num = temp.getChildByPath('num');

                good.getComponent(Goods).init(item[0], { num: false });
                let haveNum = GM.player.bagMap.Get(item[0])?.itemNum as number || 0;
                num.children[0].getComponent(Label).string = haveNum + '';
                num.children[2].getComponent(Label).string = item[1] + '';

                num.children[0].getComponent(Label).color = haveNum >= item[1] ? math.color('#FFFFFF') : math.color('#FF0000');
            })
        }
    }

    updateUpStage() {
        let maxStage = 10;

        let stars = this.UpStage.getChildByPath('star');
        let attrContent = this.UpStage.getChildByPath('attr/ScrollView/view/content');
        let cost = this.UpStage.getChildByPath('cost');
        let goods = this.UpStage.getChildByPath('cost/goods');
        let maxBtn = this.UpStage.getChildByPath('btn_risefull');

        let info = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        let isGetMax = info.star >= maxStage;
        let nowStar = stars.getChildByPath('starGroup1');
        let nextStar = stars.getChildByPath('starGroup2');
        nowStar.children.forEach((item, index) => {
            let on = item.getChildByPath('on');
            let secOn = item.getChildByPath('secOn');

            on.active = info.star <= 5 && (index + 1) <= info.star;
            secOn.active = info.star > 5 && (index + 1) <= (info.star % 5 == 0 ? 5 : info.star % 5);
        })
        if (!isGetMax) {
            nextStar.children.forEach((item, index) => {
                let on = item.getChildByPath('on');
                let secOn = item.getChildByPath('secOn');

                on.active = (info.star + 1) <= 5 && (index + 1) <= info.star + 1;
                secOn.active = (info.star + 1) > 5 && (index + 1) <= ((info.star + 1) % 5 == 0 ? 5 : (info.star + 1) % 5);
            })
        }

        stars.getChildByPath('starGroup2').active = !isGetMax;
        stars.getChildByPath('to').active = !isGetMax;

        let mechaConfig = excel.Mecha_Mecha[this.SelectId];
        let starConfig = excel.Mecha_MechaStarLevel[this.SelectId + info.star];
        let nextStarConfig = excel.Mecha_MechaStarLevel[this.SelectId + info.star + 1];

        attrContent.children.forEach(item => item.active = false);
        starConfig.MechaAttr.forEach((item, index) => {
            let temp = attrContent.children[index];
            if (!temp) {
                temp = instantiate(attrContent.children[0]);
                temp.parent = attrContent;
            }
            temp.active = true;

            let attrConfig = excel.Attr_Attr[item[0]];
            temp.children[0].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
            temp.children[2].getChildByPath('attr').getComponent(Label).string = attrConfig.name;
            if (index == 0) {
                temp.children[0].getChildByPath('num').getComponent(Label).string = `+${item[1]}秒`;
                temp.children[2].getChildByPath('num').getComponent(Label).string = `+${nextStarConfig?.MechaAttr[index][1] || 0}秒`;
            } else {
                temp.children[0].getChildByPath('num').getComponent(Label).string = item[1] + '';
                temp.children[2].getChildByPath('num').getComponent(Label).string = (nextStarConfig?.MechaAttr[index][1] || 0) + '';
            }

            temp.children[1].active = !isGetMax;
            temp.children[2].active = !isGetMax;
        })


        if (isGetMax) {
            this.UpStageBtn.active = false;
            maxBtn.active = true;
            cost.active = false;
        } else {
            this.UpStageBtn.active = true;
            maxBtn.active = false;
            cost.active = true;
            goods.children[0].getChildByPath('Goods').getComponent(Goods).init(starConfig.StarCost[0][0], { num: false });
            let haveNum = GM.player.bagMap.Get(starConfig.StarCost[0][0])?.itemNum as number || 0;
            goods.children[0].getChildByPath('num').children[0].getComponent(Label).string = haveNum + '';
            goods.children[0].getChildByPath('num').children[2].getComponent(Label).string = starConfig.StarCost[0][1] + '';
            goods.children[0].getChildByPath('num').children[0].getComponent(Label).color = haveNum >= starConfig.StarCost[0][1] ? math.color('#FFFFFF') : math.color('#FF0000');
            if (starConfig.CostReplace.length > 0) {
                goods.children[1].active = true;
                goods.children[2].active = true;
                goods.children[2].getChildByPath('Goods').getComponent(Goods).init(starConfig.CostReplace[0][0], { num: false });
                let haveNum = GM.player.bagMap.Get(starConfig.CostReplace[0][0])?.itemNum as number || 0;
                goods.children[2].getChildByPath('num').children[0].getComponent(Label).string = haveNum + '';
                goods.children[2].getChildByPath('num').children[2].getComponent(Label).string = starConfig.CostReplace[0][1] + '';
                goods.children[2].getChildByPath('num').children[0].getComponent(Label).color = haveNum >= starConfig.CostReplace[0][1] ? math.color('#FFFFFF') : math.color('#FF0000');
            } else {
                goods.children[1].active = false;
                goods.children[2].active = false;
            }
        }
    }

    updateUpSkill() {
        let info = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        let config = excel.Mecha_Mecha[this.SelectId];
        let lvConfig = excel.Mecha_MechaLevel[1];
        let attrConfig = excel.Attr_Attr[lvConfig.Attr[config.Quality - 4][0]];
        let skillContent = this.UpSkill.getChildByPath('ScrollView/view/content');
        skillContent.children.forEach(item => item.active = false);

        let skillArray: Array<excel.IMecha_MechaSkillRow> = Object.values(excel.Mecha_MechaSkill).filter(item => item.MechaID == this.SelectId && item.SkillType == 1);
        skillArray.forEach((item, index) => {
            let temp = skillContent.children[index];
            if (!temp) {
                temp = instantiate(skillContent.children[0]);
                temp.parent = skillContent;
            }
            temp.active = true;

            let name = temp.getChildByPath('Layout/name').getComponent(Label);
            let lv = temp.getChildByPath('Layout/level').getComponent(Label);
            let desc = temp.getChildByPath('detail').getComponent(Label);
            let lock = temp.getChildByPath('lock').getComponent(Label);
            let upLvBtn = temp.getChildByPath('btn_rise');
            let full = temp.getChildByPath('full');
            let red = temp.getChildByPath('btn_rise/red');

            red.getComponent(Mecha7).setId(item.ID);

            lock.node.active = false;
            upLvBtn.active = false;
            full.active = false;

            name.string = item.SkillName;
            let skillLv = info.kill[item.ID] || 0;
            lv.string = (skillLv == 0 ? 1 : skillLv) + '级';
            if (item.SkillValue1.length > 0) {
                desc.string = item.SkillDesc.replace('%d', `${item.SkillValue1[1] / 100}%`);
            } else {
                desc.string = item.SkillDesc;
            }

            if (item.UnlockLevel > info.star) {
                lock.node.active = true;
                lock.string = `${item.UnlockLevel}星解锁`;
            }

            if (skillLv == item.SkillLevelLimit) {
                full.active = true;
            }

            if (item.UnlockLevel <= info.star && skillLv < item.SkillLevelLimit) {
                upLvBtn.active = true;
                upLvBtn.off(Button.EventType.CLICK);
                upLvBtn.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIMechaSkillRise, { MechaId: this.SelectId, SkillId: item.ID } as any);
                }, this);
            }
        })
    }

    updateChip() {
        this.updateEquipmentChip();
        this.updateChipSuit();
        this.updateChipBag();
    }

    initBagBtn() {
        this.SuitNode.active = true;
        this.ChipBag.active = false;
        this.BagBtn.getChildByPath('Label1').active = true;
        this.BagBtn.getChildByPath('Label2').active = false;
    }

    updateEquipmentChip() {
        let mechaInfo = GM.player.mechaSystem.mechaInfo.Get(this.SelectId);
        this.EquipmentChip.children.forEach((item, index) => {
            item.children.forEach((item2, index2) => {
                if (mechaInfo.chip[index * 2 + index2 + 1]) {
                    item2.getChildByPath('Goods').active = true;

                    let chipInfo = GM.player.mechaSystem.chipInfo.Get(mechaInfo.chip[index * 2 + index2 + 1]);
                    item2.getChildByPath('Goods').getComponent(Goods).init(chipInfo.csvId, {
                        num: false, level: chipInfo.lv, showLock: chipInfo.lock == 1,
                        onClick: () => {
                            GM.UIMgr.Open(UIEnum.UIMechaChipOne, { mechaId: this.SelectId, chipUid: chipInfo.uniteId, type: 1 } as any);
                        }
                    });
                } else {
                    item2.getChildByPath('Goods').active = false;
                }
            })
        })
    }

    updateChipSuit() {
        let suitMap: {
            [key: number]: {
                haveNum: number,
                chipId: number,
            }
        } = {};

        let info = GM.player.mechaSystem.mechaInfo?.Get(this.SelectId) || null;
        Object.values(info.chip).forEach(id => {
            let chipInfo = GM.player.mechaSystem.chipInfo?.Get(id) || null;
            if (chipInfo && chipInfo.uniteId) {
                let chipConfig = excel.Item_item[chipInfo.csvId];
                if (suitMap[chipConfig.SuitType]) {
                    suitMap[chipConfig.SuitType].chipId = chipInfo.csvId;
                    suitMap[chipConfig.SuitType].haveNum++;
                } else {
                    suitMap[chipConfig.SuitType] = {
                        chipId: chipInfo.csvId,
                        haveNum: 1
                    };
                }
            }
        })

        let content = this.SuitNode.getChildByPath('view/content');
        content.children.forEach(item => item.active = false);

        Object.values(suitMap).forEach((item, index) => {
            let temp = content.children[index];
            if (!temp) {
                temp = instantiate(content.children[0]);
                temp.parent = content;
            }
            temp.active = true;

            let num = temp.getChildByPath('suitNum').getComponent(Label);
            let two = temp.getChildByPath('detail/suit2').getComponent(Label);
            let four = temp.getChildByPath('detail/suit4').getComponent(Label);

            let chipConfig = excel.Item_item[item.chipId];
            num.string = this.suit_format.replace('%d', item.haveNum.toString());
            two.string = this.two_format.replace('%d', chipConfig.SuitDesc1);
            two.color = item.haveNum >= 2 ? math.color('#FFFF00') : math.color('#B4A3A3');
            four.string = this.four_format.replace('%d', chipConfig.SuitDesc2);
            four.color = item.haveNum >= 4 ? math.color('#FFFF00') : math.color('#B4A3A3');
        })

        let noSuit = this.SuitNode.getChildByPath('noSuit');
        noSuit.active = Object.values(suitMap).length == 0;
    }

    updateChipBag() {
        this.ChipArray = GM.player.mechaSystem.getIdelChipArray();
        this.ShowChipArray = [];
        let SuperScroll = this.ChipBag.getChildByPath('chipBag').getComponent(SuperScrollView);
        let no = this.ChipBag.getChildByPath('noChip');
        let have = false;

        for (let i = 0; i < this.ChipArray.length; i++) {
            let item = this.ChipArray[i];
            let chipConfig = excel.Item_item[item.goodsData.id];
            if (this.ChipType == 0 || chipConfig.position == this.ChipType) {
                have = true;
                this.ShowChipArray.push(item);
            }
        }
        no.active = !have;

        SuperScroll.numItems = this.ShowChipArray.length;
        SuperScroll.updateAll();
    }

    public updateMechaChip(item: Node, index: number) {
        let info = this.ShowChipArray[index];
        item.getComponent(Goods).init(info.goodsData.id, {
            num: false,
            level: info.level,
            showLock: info.isLock,
            onClick: () => {
                GM.UIMgr.Open(UIEnum.UIMechaChipDetail, { mechaId: this.SelectId, chipUid: info.id } as any);
            }
        });
    }

    updateHaveRed() {
        this.UpLvRed.getComponent(Mecha4).setId(this.SelectId);
        this.UpStageRed.getComponent(Mecha5).setId(this.SelectId);
        this.UpSkillRed.getComponent(Mecha6).setId(this.SelectId);
        this.MechaChipRed.getComponent(Mecha8).setId(this.SelectId);
    }
}