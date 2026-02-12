import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite, UITransform, Vec2 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { SuccessPageIndex } from '../Common/Item/UIGreatItemRiseSuccess';
const { ccclass, property } = _decorator;
/***枪械系统改装弹窗界面 */
@ccclass('UISpearCoatTip')
export class UISpearCoatTip extends Component {
    private closeBtn: Node = null;
    private refitBtn: Node = null;
    // private maxNode: Node = null;
    private starsLeftNode: Node = null;
    private starsRightNode: Node = null;
    private arrowNode: Node = null;
    private attrsNode: Node = null;
    private upStarCostNode: Node = null;        //升星消耗节点
    private cost1Node: Node = null;
    private cost2Node: Node = null;
    private cost1HasNumLab: Label = null;
    private cost1CostNumLab: Label = null;
    private cost2HasNumLab: Label = null;
    private cost2CostNumLab: Label = null;
    // private iconBgSpr: Sprite = null;
    // private iconSpr: Sprite = null;

    private _cfg: excel.ISpear_SpearSkinRow;

    protected onLoad(): void {
        this.initNode();
        this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
        this.refitBtn.on(Button.EventType.CLICK, this.onRefit, this);
        this._cfg = excel.Spear_SpearSkin[this.node.getComponent(UIComponent).arg];
        this.showUI();
    }

    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.closeBtn = utils.getObj('bg/rd_titleBar/btn_close', this.node);
        this.refitBtn = utils.getObj('bg/btn_modified', this.node);
        // this.maxNode = utils.getObj('maxNode', this.node);
        this.starsLeftNode = utils.getObj('bg/rd_upStar/rd_layout/rd_starsL', this.node);
        this.starsRightNode = utils.getObj('bg/rd_upStar/rd_layout/rd_starsR', this.node);
        this.upStarCostNode = utils.getObj('bg/rd_starEffect/layout/rd_cost', this.node);
        this.arrowNode = utils.getObj('bg/rd_upStar/rd_layout/to', this.node);
        this.attrsNode = utils.getObj('bg/rd_starEffect/layout/rd_attr/attr-1', this.node);
        this.cost1Node = utils.getObj('rd_cost_L/layout/rd_cost/rd_Goods', this.upStarCostNode);
        this.cost2Node = utils.getObj('rd_cost_R/layout/rd_cost/rd_Goods', this.upStarCostNode);
        this.cost1HasNumLab = utils.getObj('rd_cost_L/layout/rd_cost/rd_num/rd_label_1', this.upStarCostNode, Label);
        this.cost1CostNumLab = utils.getObj('rd_cost_L/layout/rd_cost/rd_num/rd_label_2', this.upStarCostNode, Label);
        this.cost2HasNumLab = utils.getObj('rd_cost_R/layout/rd_cost/rd_num/rd_label_1', this.upStarCostNode, Label);
        this.cost2CostNumLab = utils.getObj('rd_cost_R/layout/rd_cost/rd_num/rd_label_2', this.upStarCostNode, Label);
        // this.iconBgSpr = utils.getObj('image/solidericonbg1/iconBgSpr', this.node, Sprite);
        // this.iconSpr = utils.getObj('iconSpr', this.iconBgSpr.node, Sprite);
    }

    showUI() {
        if (this._cfg) {
            let isMaxStar = this._cfg.Stage == 5;   //5最大星级
            this.setIconShowUI();
            this.setNodeVisibleByMaxStar(isMaxStar);
            this.setStarUI(isMaxStar);
            this.setAttrsUI(isMaxStar);
            if (!isMaxStar) {
                this.setUpStarCostUI();
            }
        }
    }

    setIconShowUI() {
        let config = excel.Spear_SpearSkin[this._cfg.ID - 1];//这里是因为满级表数据没有解锁需要的道具数据，所以取上一等级的
        let itemId = config.Cost[0][0];
        let bgPath = '';    //根据物品品质来获取背景图资源
        // Utils.setSpriteFrame(this.iconBgSpr, bgPath);
        // Utils.setSpriteFrame(this.iconSpr, excel.Item_item[itemId].Icon);
    }

    setNodeVisibleByMaxStar(isMaxStar: boolean) {
        // this.maxNode.active = isMaxStar;
        this.refitBtn.active = !isMaxStar;
        this.upStarCostNode.active = !isMaxStar;
        this.starsRightNode.active = !isMaxStar;
        this.arrowNode.active = !isMaxStar;
        //this.attrsNode.active = !isMaxStar;
    }

    setStarUI(isMaxStar: Boolean) {
        if (isMaxStar) {
            this.starsHandler(5, this.starsLeftNode);
        } else {
            this.starsHandler(this._cfg.Stage, this.starsLeftNode);
            this.starsHandler(this._cfg.Stage + 1, this.starsRightNode);
        }
    }

    setAttrsUI(isMaxStar: Boolean) {
        let layout = this.attrsNode.getChildByPath('rd_layout');
        let name = this.attrsNode.getChildByPath('rd_layout/rd_name').getComponent(Label);
        let nowNum = this.attrsNode.getChildByPath('rd_layout/rd_value').getComponent(Label);
        let nextNum = this.attrsNode.getChildByPath('rd_num').getComponent(Label);
        let arrow = this.attrsNode.getChildByPath('to');

        let nextConfig = excel.Spear_SpearSkin[this._cfg.ID + 1];
        let attrConfig = excel.Attr_Attr[this._cfg.Attr[0][0]];
        name.string = attrConfig.name;
        nowNum.string = attrConfig.valuetype == 1 ? `${this._cfg.Attr[0][1]}` : `${(this._cfg.Attr[0][1] / 100).toFixed(2)}%`;
        if (!isMaxStar) {
            nextNum.string = attrConfig.valuetype == 1 ? `${nextConfig.Attr[0][1]}` : `${(nextConfig.Attr[0][1] / 100).toFixed(2)}%`;
        } else {
            nextNum.node.active = false;
            arrow.active = false;
            layout.getComponent(UITransform).anchorPoint = new Vec2(0.5, 0.5);
            layout.setPosition(0, 0, 0);
        }

    }

    setUpStarCostUI() {
        let cost1Id = this._cfg.Cost[0][0];
        let cost2Id = this._cfg.CostReplace[0][0];
        let cost1CostNum = this._cfg.Cost[0][1];
        let cost2CostNum = this._cfg.CostReplace[0][1];
        this.setSingleCostUI(this.cost1Node, this.cost1HasNumLab, this.cost1CostNumLab, cost1Id, cost1CostNum);
        this.setSingleCostUI(this.cost2Node, this.cost2HasNumLab, this.cost2CostNumLab, cost2Id, cost2CostNum);
    }

    setSingleCostUI(costNode: Node, costHasNumLab: Label, costNumLab: Label, costItemId: number, costNum: number) {
        let hasNum = GM.player.getItemNum(costItemId);
        costNode.getComponent(Goods).init(costItemId, { num: false, showInfoNum: costNum });
        costHasNumLab.string = hasNum + '';
        costHasNumLab.color = hasNum >= costNum ? color('#ffffff') : color('#EE0000');
        costNumLab.string = `/` + costNum;
    }

    upStartTypeCheck() {        //升星的消耗类型检测处理       
        let cost1Id = this._cfg.Cost[0][0];
        let cost1Num = this._cfg.Cost[0][1];
        let cost2Id = this._cfg.CostReplace[0][0]
        let cost2Num = this._cfg.CostReplace[0][1];
        if (GM.player.getItemNum(cost1Id) >= cost1Num) {
            return 1;
        } else if (GM.player.getItemNum(cost2Id) >= cost2Num) {
            return 2;
        } else {
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        }
    }

    onRefit() {
        let type = this.upStartTypeCheck();
        if (type) {
            GM.Network.SendMsg(10750, { Id: this._cfg.ID, Op: type }, (proto: number, data: any) => {
                if (data.code == 0) {
                    // GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, { itemId: this._cfg.ID + 1, lastChangeId: this._cfg.ID, curChangeId: this._cfg.ID + 1, pageIndex: SuccessPageIndex.spearSkin } as any)
                    let obj = {
                        newData: null,
                        lastChangeId: this._cfg.ID,
                    }
                    GM.UIMgr.Open(UIEnum.UISpearStarUp, obj as any)
                    this._cfg = excel.Spear_SpearSkin[this._cfg.ID + 1];
                    this.showUI();
                }
            }, this);
        }
    }

    starsHandler(starLv: number, starsNode: Node) {
        starsNode.children.forEach((item, index) => {
            item.children[0].active = index < starLv;
        })
    }

    getRewardData(originData: number[]) {
        let tempData: { itemId: number, itemNum: number }[] = [];
        let tempItemId: number;

        for (let index = 0; index < originData.length; index++) {
            const element = originData[index];
            if (index % 2 == 0) {
                tempItemId = element;
            } else {
                tempData.push({ itemId: tempItemId, itemNum: element });
            }
        }
        return tempData;
    }
}


