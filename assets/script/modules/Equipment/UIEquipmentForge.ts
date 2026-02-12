import { _decorator, Button, color, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from './../../../GM/UIMgr/UIList';
import { fightUp } from '../LvUpeffect/fightUp';
import { RedEquipUp_pos } from '../RedPacket/RedEquipUp_pos';
import { RedEquipUp_pos2 } from '../RedPacket/RedEquipUp_pos2';
const { ccclass, property } = _decorator;

export enum eEquipForgeType {
    lv = 0, //强化
    up = 1, //升品
}

@ccclass('UIEquipmentForge')
export class UIEquipmentForge extends Component {
    private closeBtn: Node = null;
    private lvBtn: Node = null;
    private lvBtnCheckNode = null;
    private lvBtnUnCheckNode = null;
    private upBtn: Node = null;
    private upBtnCheckNode = null;
    private upBtnUnCheckNode = null;
    private equipGroupNode: Node = null;
    private iconGood: Goods = null;
    private equipPortNameLab: Label = null;

    private lvNode: Node = null;
    private enhanceBtn: Node = null;        //强化
    private autoEnhanceBtn: Node = null;    //一键强化
    private costNode: Node = null;
    private lvCost1Num: Node = null;
    private lvCost2Num: Node = null;
    private lvCost1: Goods = null;
    private lvCost2: Goods = null;
    private curLvLab: Label = null;
    private nextLvLab: Label = null;
    private baseAttrLab: Label = null;
    private nextBaseAttrLab: Label = null;
    private tishiNode: Node = null;

    private upNode: Node = null;
    private upStageBtn: Node = null;        //升品
    private refineBtn: Node = null;         //洗练
    private contentNode: Node = null;
    private upCostNum: Node = null;
    private refineCostNum: Node = null;
    private curQualityLab: Label = null;
    private nextQualityLab: Label = null;
    private otherBaseAttrLab: Label = null;
    private otherNextAttrLab: Label = null;
    private upCost: Goods = null;
    private refineCost: Goods = null;

    private attr_formate: string;

    private _forgeType: eEquipForgeType;
    private _selectIndex: number;
    private _lastIndex: number = -1;
    private readonly _port: number[] = [5, 2, 4, 6, 3, 1]; //裤子、头盔、衣服、护臂、鞋子、手套

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
    }

    start() {
        const pos = this.node.getComponent(UIComponent).arg;
        this._selectIndex = Math.max(this._port.findIndex(v => v == pos), 0);
        this.initEquipGroup();
        this.changeViewByType(eEquipForgeType.lv);
        this.enhanceBtn.getChildByPath('red').getComponent(RedEquipUp_pos).Init(this._port[this._selectIndex]);
    }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.closeBtn = utils.getObj('Buttom/btn_close', this.node);
        this.lvBtn = utils.getObj('Buttom/btn_lv', this.node);
        this.lvBtnCheckNode = utils.getObj('check', this.lvBtn);
        this.lvBtnUnCheckNode = utils.getObj('uncheck', this.lvBtn);
        this.upBtn = utils.getObj('Buttom/btn_up', this.node);
        this.upBtnCheckNode = utils.getObj('check', this.upBtn);
        this.upBtnUnCheckNode = utils.getObj('uncheck', this.upBtn);
        this.lvNode = utils.getObj('lv', this.node);
        this.upNode = utils.getObj('up', this.node);
        this.equipGroupNode = utils.getObj('Buttom/Equip_group', this.node);
        this.iconGood = utils.getObj('Top/icon', this.node, Goods);
        this.equipPortNameLab = utils.getObj('Top/frame/text', this.node, Label);
        this.curLvLab = utils.getObj('lv/lv/Layout/label', this.node, Label);
        this.nextLvLab = utils.getObj('lv/lv/Layout/label-001', this.node, Label);
        this.baseAttrLab = utils.getObj('lv/baseAttr/titlebg/Layout/label', this.node, Label);
        this.nextBaseAttrLab = utils.getObj('lv/baseAttr/titlebg/Layout/label-001', this.node, Label);
        this.costNode = utils.getObj('lv/Cost', this.node);
        this.lvCost1 = utils.getObj('lv/Cost/cost1', this.node, Goods);
        this.lvCost2 = utils.getObj('lv/Cost/cost2', this.node, Goods);
        this.lvCost1Num = utils.getObj('lv/Cost/cost1Num', this.node);
        this.lvCost2Num = utils.getObj('lv/Cost/cost2Num', this.node);
        this.upCostNum = utils.getObj('up/btnGroups/up/cost1Num', this.node);
        this.refineCostNum = utils.getObj('up/btnGroups/refine/cost2Num', this.node);
        this.enhanceBtn = utils.getObj('lv/btn_up', this.node);
        this.autoEnhanceBtn = utils.getObj('lv/btn_upall', this.node);
        this.upStageBtn = utils.getObj('up/btnGroups/up/btn_up', this.node);
        this.refineBtn = utils.getObj('up/btnGroups/refine/btn_re', this.node);
        this.contentNode = utils.getObj('up/effectLayout/ScrollView/view/content', this.node);
        this.curQualityLab = utils.getObj('up/quality/label', this.node, Label);
        this.nextQualityLab = utils.getObj('up/quality/label-001', this.node, Label);
        this.otherBaseAttrLab = utils.getObj('up/baseAttr/Layout/label', this.node, Label);
        this.otherNextAttrLab = utils.getObj('up/baseAttr/Layout/label-001', this.node, Label);
        this.upCost = utils.getObj('up/btnGroups/up/upStageCost', this.node, Goods);
        this.refineCost = utils.getObj('up/btnGroups/refine/refineCost', this.node, Goods);
        this.tishiNode = this.node.getChildByPath("lv/baseAttr/tishi");

        this.attr_formate = this.baseAttrLab.string;
    }

    initEvent() {
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) });

        this.lvBtn.on(Button.EventType.CLICK, () => this.changeViewByType(eEquipForgeType.lv));
        this.enhanceBtn.on(Button.EventType.CLICK, () => this.onEnhance());
        this.autoEnhanceBtn.on(Button.EventType.CLICK, () => this.onAutoEnhance());

        this.upBtn.on(Button.EventType.CLICK, () => this.changeViewByType(eEquipForgeType.up));
        this.upStageBtn.on(Button.EventType.CLICK, () => this.onUpStage());
        this.refineBtn.on(Button.EventType.CLICK, () => this.onRefine());

        GM.EventMgr.Listen([10713], () => {
            this.changeEquipPort(this._selectIndex);
        }, this);

    }

    initEquipGroup() {
        let children = this.equipGroupNode.children,
            data = GM.player.equipSystem?.equipInfoMap;

        this._port.forEach((value, index) => {
            let equipId = GM.player.equipSystem.equipIdMap[value];
            let info = data.Get(equipId);
            let stage = excel.Item_item[info.equipCsvId].stage;
            children[index].getComponent(Goods).init(info.equipCsvId, { num: false, stage, onClick: () => this.changeEquipPort(index) }).setSelected(index === this._selectIndex);
        });
    }

    onEnhance() {
        let nextcfg = this.getNextForgeConfig(this.getCurForgeId());
        let cfg = excel.Equip_Forge[this.getCurForgeId()]
        if (!nextcfg || !this.canForge(cfg)) {
            Utils.ShowTip('材料不足');
            return;
        }
        let canEnhance = this.canForge(cfg);
        if (!canEnhance) {
            // Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
            Utils.ShowTip('材料不足');
            return;
        }
        fightUp.title = "升级成功";
        GM.Network.SendMsg(10703, { pos: [this._port[this._selectIndex]] }, (proto, data: any) => {
            if (data.code == 0) {
                this.changeEquipPort(this._selectIndex);
            }
        }, this)
    }

    onAutoEnhance() {
        const enhanceablePorts = this._port
            .map((pos, index) => ({ pos, index }))
            .filter(({ pos, index }) => {
                const curForgeId = this.getCurForgeId(index);
                const nextConfig = this.getNextForgeConfig(curForgeId);
                const curConfig = excel.Equip_Forge[curForgeId];
                return nextConfig && this.canForge(curConfig);
            });

        if (enhanceablePorts.length === 0) {
            Utils.ShowTip('没有可强化的装备');
            return;
        }

        // 遍历强化所有可用部位
        fightUp.title = "升级成功";
        enhanceablePorts.forEach(({ pos, index }) => {
            GM.Network.SendMsg(10704, { pos: [pos] }, (proto, data: any) => {
                if (data.code == 0) {
                    this.initEquipGroup(); // 刷新装备列表
                    this.changeEquipPort(index);
                }
            }, this);
        });
    }

    requesForge(index: number = this._selectIndex) {
        GM.Network.SendMsg(10703, { pos: [this._port[index]] }, (proto, data: any) => {
            if (data.code == 0) {
                this.requesForge();
            }
        }, this)
    }

    onUpStage() {       //升品 
        const info = this.getInfoBySelectIndex();
        const curEquipInfo = excel.Item_item[info.equipCsvId];
        let canUp = this.canUp(curEquipInfo);
        if (!canUp) {
            return;
        }
        fightUp.title = "升品成功";
        GM.Network.SendMsg(10702, { pos: this._port[this._selectIndex], equipId: this.getEquipId() }, (proto, data: any) => {
            if (data.code == 0) {
                let info = this.getInfoBySelectIndex();
                let stage = excel.Item_item[info.equipCsvId].stage;
                this.iconGood.init(info.equipCsvId, { num: false, stage, onClick: false });
                this.changeEquipPort(this._selectIndex);
                this.initEquipGroup();
            }
        }, this);
    }

    onRefine() {        //淬炼
        const info = this.getInfoBySelectIndex();
        const curEquipInfo = excel.Item_item[info.equipCsvId];
        let can = this.canRefine(curEquipInfo);
        if (!can) {
            Utils.ShowTip('没有足够的道具进行洗练');
            return;
        }
        GM.Network.SendMsg(10712, { equipId: info.equipId }, (proto, data: pb.ISCRefineEquip) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIEquipRefine, {
                    equipId: info.equipId,
                    oldAttrs: info.refine,
                    newAttrs: data.tempAttr,
                } as any);
            }
        }, this);


    }

    /**获取装备的实体id */
    getEquipId() {
        return GM.player.equipSystem?.equipIdMap[this._port[this._selectIndex]];
    }

    getInfoBySelectIndex() {
        return GM.player.equipSystem.equipInfoMap.Get(this.getEquipId());
    }

    showTop() {
        let info = this.getInfoBySelectIndex();
        let cfg = excel.Item_item[info.equipCsvId];
        this.equipPortNameLab.string = cfg.Name;
        let stage = excel.Item_item[info.equipCsvId].stage;
        this.iconGood.init(info.equipCsvId, { num: false, stage, onClick: false });
    }

    changeEquipPort(index: number) {
        if (index != this._lastIndex) {
            this._selectIndex = index;
            this.setEquipSelect();
            this.showTop();
            this._lastIndex = this._selectIndex;
            let red = this.enhanceBtn.getChildByPath('red');
            red.getComponent(RedEquipUp_pos)?.destroy();
            red.active = true;
            red.addComponent(RedEquipUp_pos).Init(this._port[this._selectIndex]);
            let red2 = this.upStageBtn.getChildByPath('red');
            red2.getComponent(RedEquipUp_pos2)?.destroy();
            red.active = true;
            red2.addComponent(RedEquipUp_pos2).Init(this._port[this._selectIndex]);
        }

        if (this._forgeType == eEquipForgeType.lv) {
            let children = this.equipGroupNode.children
            children.forEach((item, index) => {
                let red = item.getChildByPath('red');
                red.getComponent(RedEquipUp_pos)?.destroy();
                red.getComponent(RedEquipUp_pos2)?.destroy();
                red.active = true;
                red.addComponent(RedEquipUp_pos).Init(this._port[index]);
            })
            this.showLvUI();
        }
        if (this._forgeType == eEquipForgeType.up) {
            let children = this.equipGroupNode.children
            children.forEach((item, index) => {
                let red = item.getChildByPath('red');
                red.getComponent(RedEquipUp_pos2)?.destroy();
                red.getComponent(RedEquipUp_pos)?.destroy();
                red.active = true;
                red.addComponent(RedEquipUp_pos2).Init(this._port[index]);
            })
            this.showUpUI();
        }
    }

    showLvUI() {
        let equipForgeId = this.getCurForgeId();
        let cfg = excel.Equip_Forge[equipForgeId];
        let nextCfg = this.getNextForgeConfig(+equipForgeId);

        this.curLvLab.string = cfg.level + '级';
        if (cfg.property.length == 0) {

            this.baseAttrLab.string = "";
        } else {
            let attrConfig = excel.Attr_Attr[cfg.property[0][0]];
            this.baseAttrLab.string = this.attr_formate.replace('%s', attrConfig.name).replace('%d', attrConfig.valuetype == 1 ? cfg.property[0][1].toString() : `${cfg.property[0][1] / 100}%`);
        }

        if (nextCfg) {
            this.nextLvLab.node.parent.children[1].active = true;
            this.nextLvLab.node.active = true;
            this.nextBaseAttrLab.node.parent.children[1].active = true;
            this.nextBaseAttrLab.node.active = true;
            this.costNode.active = true;
            this.tishiNode.active = false;
            this.nextLvLab.string = nextCfg ? nextCfg.level + '级' : '满级';
            let nextConfig = excel.Attr_Attr[nextCfg.property[0][0]];
            this.nextBaseAttrLab.string = this.attr_formate.replace('%s', nextConfig.name).replace('%d', nextConfig.valuetype == 1 ? nextCfg.property[0][1].toString() : `${nextCfg.property[0][1] / 100}%`);
            this.setCostUI(this.lvCost1, this.lvCost1Num, cfg.expenseitem[0][0], cfg.expenseitem[0][1]);
            this.setCostUI(this.lvCost2, this.lvCost2Num, cfg.expenseitem[1][0], cfg.expenseitem[1][1]);
        } else {
            this.nextLvLab.node.parent.children[1].active = false;
            this.nextLvLab.node.active = false;
            this.nextBaseAttrLab.node.parent.children[1].active = false;
            this.nextBaseAttrLab.node.active = false;
            this.costNode.active = false;
            this.tishiNode.active = true;
        }
    }

    getCurForgeId(selectIndex: number = this._selectIndex) {
        let pos = this._port[selectIndex];
        return +GM.player.equipSystem.equipLvMap[pos];
    }

    getNextForgeConfig(curId: number): excel.IEquip_ForgeRow {
        let nextId = ++curId;
        if (!excel.Equip_Forge[nextId]) return null;
        if (excel.Equip_Forge[curId].position == excel.Equip_Forge[nextId].position) {
            return excel.Equip_Forge[nextId];
        }
    }

    canForge(cfg: excel.IEquip_ForgeRow) {
        if (cfg) {
            let [cost1Id, cost1Num, cost2Id, cost2Num] = [cfg.expenseitem[0][0], cfg.expenseitem[0][1], cfg.expenseitem[1][0], cfg.expenseitem[1][1]];
            let has1Num = GM.player.getItemNum(cost1Id);
            if (has1Num >= cost1Num) {
                let has2Num = GM.player.getItemNum(cost2Id);
                return has2Num >= cost2Num;
            }
        }
        return false;
    }

    canUp(equipInfo: excel.IItem_itemRow) {
        if (equipInfo.UpQuality.length == 0) {
            Utils.ShowTip('已达到最高品阶');
            return false;
        };
        const costnum = equipInfo.UpQuality[0][1];
        const hasnum = GM.player.getItemNum(equipInfo.UpQuality[0][0]);
        if (hasnum < costnum) {
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        }
        return hasnum >= costnum;
    }

    canRefine(equipInfo: excel.IItem_itemRow) {
        const costnum = equipInfo.EquipWashCost[0][1];
        const hasnum = GM.player.getItemNum(equipInfo.EquipWashCost[0][0]);
        return hasnum >= costnum;
    }

    setCostUI(cost: Goods, costNum: Node, goodId: number, limitNum: number) {//可抽出来
        let hasNum = GM.player.getItemNum(goodId);
        cost.init(goodId, { num: false });

        let hasNumLab = costNum.children[0].getComponent(Label);
        let limitNumLab = costNum.children[1].getComponent(Label);
        hasNumLab.string = `${hasNum}`;
        hasNumLab.color = hasNum >= limitNum ? color('#ffffff') : color('#EE0000');
        limitNumLab.string = `/${limitNum}`;
    }

    showUpUI() {
        const info = this.getInfoBySelectIndex();
        const curEquipInfo = excel.Item_item[info.equipCsvId];
        const nextEquipInfo = excel.Item_item[curEquipInfo.next_id || 0];
        const curQuality = Utils.getQualityInfo(curEquipInfo.Item_id);
        const nextQuality = nextEquipInfo ? Utils.getQualityInfo(nextEquipInfo?.Item_id || 0) : null;
        const curBaseAttr = excel.Attr_Attr[curEquipInfo.EquipAttr[0][0]];
        const nextBaseAttr = excel.Attr_Attr[nextEquipInfo?.EquipAttr[0][0] || 0];
        this.curQualityLab.string = curQuality.Name;
        this.curQualityLab.color = color(curQuality.QualityColor);
        if (nextQuality) {
            this.nextQualityLab.node.parent.children[1].active = true;
            this.nextQualityLab.node.active = true;
            this.nextQualityLab.string = nextQuality.Name;
            this.nextQualityLab.color = color(nextQuality.QualityColor);
        } else {
            this.nextQualityLab.node.parent.children[1].active = false;
            this.nextQualityLab.node.active = false;
        }
        this.otherBaseAttrLab.string = this.attr_formate.replace('%s', curBaseAttr.name).replace('%d', curBaseAttr.valuetype == 1 ? curEquipInfo.EquipAttr[0][1].toString() : `${(curEquipInfo.EquipAttr[0][1] / 100).toFixed(1)}%`);
        if (nextBaseAttr && nextEquipInfo) {
            this.otherNextAttrLab.node.parent.children[1].active = true;
            this.otherNextAttrLab.node.active = true;
            this.otherNextAttrLab.string = this.attr_formate.replace('%s', nextBaseAttr.name).replace('%d', nextBaseAttr.valuetype == 1 ? nextEquipInfo.EquipAttr[0][1].toString() : `${(nextEquipInfo.EquipAttr[0][1] / 100).toFixed(1)}%`);
        } else {
            this.otherNextAttrLab.node.parent.children[1].active = false;
            this.otherNextAttrLab.node.active = false;
        }

        this.setAdditionalAttrs();
        if (nextEquipInfo) {
            this.upStageBtn.parent.active = true;
            this.setCostUI(this.upCost, this.upCostNum, curEquipInfo.UpQuality[0][0], curEquipInfo.UpQuality[0][1]);
        } else {
            this.upStageBtn.parent.active = false;
        }

        if (curEquipInfo.EquipWashCost.length > 0) {
            this.refineBtn.parent.active = true;
            this.setCostUI(this.refineCost, this.refineCostNum, curEquipInfo.EquipWashCost[0][0], curEquipInfo.EquipWashCost[0][1]);
        } else {
            this.refineBtn.parent.active = false;
        }
    }

    setAdditionalAttrs() {
        const info = this.getInfoBySelectIndex();
        const curEquipInfo = excel.Item_item[info.equipCsvId];
        const nextEquipInfo = excel.Item_item[curEquipInfo.next_id || 0];
        this.contentNode.children.forEach(child => child.active = false);
        Object.values(info.refine).forEach((one: PB_t_ArrayAttr, index) => {
            const attr = excel.Attr_Attr[one.AttrId];
            let item = this.contentNode.children[index];
            if (!item) {
                item = instantiate(this.contentNode.children[0]);
                item.parent = this.contentNode;
            }
            item.active = true;
            let lAttr = item.getChildByPath('label').getComponent(Label);
            let rAttr = item.getChildByPath('label-001').getComponent(Label);
            let curAttr = curEquipInfo.Attr.find(one => one[0] == attr.ID);
            if (!curAttr) {
                const curAttrId = curEquipInfo.AddAttr.find(one => one == attr.ID);
                curAttr = [curAttrId, curEquipInfo.AddAttrValue[index - 1]];
            }
            lAttr.string = this.attr_formate.replace('%s', attr.name).replace('%d', attr.valuetype == 1 ? curAttr[1].toString() : `${(curAttr[1] / 100).toFixed(1)}%`);      //附加属性暂无

            if (nextEquipInfo) {
                item.children[1].active = item.children[2].active = true;
                let nextAttr = nextEquipInfo.Attr.find(one => one[0] == attr.ID);
                if (!nextAttr) {
                    const nextAttrId = nextEquipInfo.AddAttr.find(one => one == attr.ID);
                    nextAttr = [nextAttrId, nextEquipInfo.AddAttrValue[index - 1]];
                }
                rAttr.string = this.attr_formate.replace('%s', attr.name).replace('%d', attr.valuetype == 1 ? nextAttr[1].toString() : `${(nextAttr[1] / 100).toFixed(1)}%`);      //附加属性暂无
            } else {
                item.children[1].active = item.children[2].active = false;
            }
        });
    }

    getNextQuality(nextQuality: number, maxQuality: number = 26) {
        if (nextQuality <= maxQuality) {
            return nextQuality;
        }
    }

    setEquipSelect() {
        if (this._lastIndex != -1) {
            this.equipGroupNode.children[this._lastIndex].getComponent(Goods).setSelected(false);
        }
        this.equipGroupNode.children[this._selectIndex].getComponent(Goods).setSelected(true);
    }

    changeViewByType(type: eEquipForgeType) {
        if (type != this._forgeType) {
            this._forgeType = type;
            this.setViewVisible(type);
            this.changeEquipPort(this._selectIndex);
        }
    }

    setViewVisible(type: eEquipForgeType) {
        this.lvNode.active = type === eEquipForgeType.lv;
        this.lvBtnCheckNode.active = this.lvNode.active;
        this.lvBtnUnCheckNode.active = !this.lvBtnCheckNode.active;
        this.upNode.active = !this.lvNode.active;
        this.upBtnCheckNode.active = this.upNode.active;
        this.upBtnUnCheckNode.active = !this.upBtnCheckNode.active;
    }
}


