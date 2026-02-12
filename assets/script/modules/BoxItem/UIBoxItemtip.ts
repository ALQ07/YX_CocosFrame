import { _decorator, Button, color, Component, instantiate, Label, Layout, math, Node, RichText, Sprite } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIBoxItemtip')
export class UIBoxItemtip extends Component {
    private Name: Label;
    private Icon: Sprite;
    private QualityBg: Sprite;
    private Quality: Label;
    private Num: Label;
    private Lv: Label;

    private LvBox: Node;
    private LBDesc: Label;
    private LBItemContent: Node;
    private LBUseBtn: Node;

    private OptionalBox: Node;
    private OBDesc: Label;
    private OBItemContent: Node;
    private OBUseBtn: Node;

    private ChipBox: Node;
    private CBDesc: Label;
    private CBUseBtn: Node;

    private UpLvBox: Node;
    private ULBDesc: Label;
    private ULBShowBtn: Node;
    private ULBUseBtn: Node;


    private ItemID: number;
    private ItemNum: number;
    private ShowUseBtn: boolean;

    protected onLoad(): void {
        let utils = CocosUtils.getInstance();
        this.Name = utils.getObj('equipment_details/Top/Name/rd_label_name', this.node, Label);
        this.Icon = utils.getObj('equipment_details/Top/icon/Icon', this.node, Sprite);
        this.QualityBg = utils.getObj('equipment_details/Top/icon/Box', this.node, Sprite);
        this.Quality = utils.getObj('equipment_details/Top/amount/quality/quailty_label', this.node, Label);
        this.Num = utils.getObj('equipment_details/Top/num/Pinjie/numLab', this.node, Label);
        this.Lv = utils.getObj('equipment_details/Top/uselevel/Pinjie/lvLab', this.node, Label);

        this.LvBox = utils.getObj('equipment_details/LvBox', this.node);
        this.LBDesc = utils.getObj('equipment_details/LvBox/Layout/Label', this.node, Label);
        this.LBItemContent = utils.getObj('equipment_details/LvBox/Layout/ScrollView/view/content', this.node);
        this.LBUseBtn = utils.getObj('equipment_details/LvBox/useBtn', this.node);

        this.OptionalBox = utils.getObj('equipment_details/OptionalBox', this.node);
        this.OBDesc = utils.getObj('equipment_details/OptionalBox/Layout/Label', this.node, Label);
        this.OBItemContent = utils.getObj('equipment_details/OptionalBox/Layout/ScrollView/view/content', this.node);
        this.OBUseBtn = utils.getObj('equipment_details/OptionalBox/useBtn', this.node);

        this.ChipBox = utils.getObj('equipment_details/ChipBox', this.node);
        this.CBDesc = utils.getObj('equipment_details/ChipBox/Layout/desc', this.node, Label);
        this.CBUseBtn = utils.getObj('equipment_details/ChipBox/useBtn', this.node);

        this.UpLvBox = utils.getObj('equipment_details/UpLvBox', this.node);
        this.ULBDesc = utils.getObj('equipment_details/UpLvBox/Layout/desc', this.node, Label);
        this.ULBShowBtn = utils.getObj('equipment_details/UpLvBox/showBtn', this.node);
        this.ULBUseBtn = utils.getObj('equipment_details/UpLvBox/useBtn', this.node);

        this.ItemID = this.node.getComponent(UIComponent).arg.id;
        this.ItemNum = this.node.getComponent(UIComponent).arg.num;
        this.ShowUseBtn = this.node.getComponent(UIComponent).arg.showUseBtn;

        this.LBUseBtn.on(Button.EventType.CLICK, this.LBUseBtnClick, this);
        this.OBUseBtn.on(Button.EventType.CLICK, this.OBUseBtnClick, this);
        this.CBUseBtn.on(Button.EventType.CLICK, this.CBUseBtnClick, this);
        this.ULBUseBtn.on(Button.EventType.CLICK, this.ULBUseBtnClick, this);
        this.ULBShowBtn.on(Button.EventType.CLICK, this.ULBShowBtnClick, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.updateBase();
        this.updateContent();
    }

    updateBase() {
        let itemConfig = excel.Item_item[this.ItemID];
        const qualityInfo = Utils.getQualityInfo(itemConfig.Item_id);
        Utils.setSpriteFrame(this.QualityBg, qualityInfo.QualityBg, SpriteType.quailityIcon);
        Utils.setSpriteFrame(this.Icon, itemConfig.Icon, SpriteType.icon);
        this.Name.string = itemConfig.Name;
        this.Quality.string = qualityInfo.Name;
        this.Quality.color = color(qualityInfo.QualityColor);
        this.Num.string = this.ItemNum.toString();
        this.Lv.string = itemConfig.Uselevel.toString();

        this.Lv.color = GM.player.playerInfo.level >= itemConfig.Uselevel ? math.color('#D5D1C7') : math.color('#FF0000');
    }

    updateContent() {
        let itemConfig = excel.Item_item[this.ItemID];

        switch (itemConfig.I_Type) {
            case 16:
                this.updateLvBox();
                break;
            case 17:
                this.updateOptionalBox();
                break;
            case 18:
                this.updateChipBox();
                break;
            case 19:
                this.updateUpLvBox();
                break;
        }
    }

    updateLvBox() {
        this.LvBox.active = true;
        let itemConfig = excel.Item_item[this.ItemID];
        let dropConfig = excel.Drop_Drop[itemConfig.useparameter[0][1]];

        this.LBDesc.string = itemConfig.Desc;
        this.LBUseBtn.active = this.ShowUseBtn;

        this.LBItemContent.children.forEach(item => item.active = false);
        for (let i = 0; i < dropConfig.D_item.length; i++) {
            let temp = this.LBItemContent.children[i];
            if (!temp) {
                temp = instantiate(this.LBItemContent.children[0]);
                temp.parent = this.LBItemContent;
            }
            temp.active = true;

            temp.getComponent(Goods).init(dropConfig.D_item[i][0], { num: dropConfig.D_num[i] });
        }
    }

    updateOptionalBox() {
        this.OptionalBox.active = true;
        let itemConfig = excel.Item_item[this.ItemID];
        let dropConfig = excel.Drop_Drop[itemConfig.useparameter[0][1]];

        this.OBDesc.string = itemConfig.Desc;
        this.OBUseBtn.active = this.ShowUseBtn;

        this.OBItemContent.children.forEach(item => item.active = false);
        for (let i = 0; i < itemConfig.useparameter.length; i++) {
            let temp = this.OBItemContent.children[i];
            if (!temp) {
                temp = instantiate(this.OBItemContent.children[0]);
                temp.parent = this.OBItemContent;
            }
            temp.active = true;

            temp.getComponent(Goods).init(itemConfig.useparameter[i][1], { num: itemConfig.useparameter[i][2] });
        }
    }

    updateChipBox() {
        this.ChipBox.active = true;
        let itemConfig = excel.Item_item[this.ItemID];
        this.CBDesc.string = itemConfig.Desc;
        this.CBUseBtn.active = this.ShowUseBtn;
    }

    updateUpLvBox() {
        this.UpLvBox.active = true;
        let itemConfig = excel.Item_item[this.ItemID];
        this.ULBDesc.string = itemConfig.Desc;
        this.ULBShowBtn.active = this.ShowUseBtn;
        this.ULBUseBtn.active = this.ShowUseBtn;
    }

    LBUseBtnClick() {
        let itemConfig = excel.Item_item[this.ItemID];
        if (GM.player.playerInfo.level < itemConfig.Uselevel) {
            Utils.ShowTip('等级不足无法开启');
            return;
        }
        GM.Network.SendMsg(11770, { itemId: this.ItemID, num: 1 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    OBUseBtnClick() {
        GM.UIMgr.Open(UIEnum.UIOptionalItemPop, { id: this.ItemID, maxNum: this.ItemNum } as any);
        GM.UIMgr.Close(this.node);
    }

    CBUseBtnClick() {
        GM.UIMgr.Open(UIEnum.UIMixItemPop, { id: this.ItemID } as any);
        GM.UIMgr.Close(this.node);
    }

    ULBUseBtnClick() {
        GM.UIMgr.Open(UIEnum.UILevelUPBoxMain, { id: this.ItemID, } as any);
        GM.UIMgr.Close(this.node);
    }

    ULBShowBtnClick() {
        GM.UIMgr.Open(UIEnum.UILevelUPBoxPreview, { id: this.ItemID } as any);
    }
}