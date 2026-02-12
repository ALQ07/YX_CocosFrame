import { _decorator, Button, Component, instantiate, Label, Node, ScrollView } from 'cc';
import { UIComponent } from '../../../../GM/UIMgr/UIComponent';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import { UIArg } from '../../../../GM/UIMgr/UIMgr';
import { UIImageScrollView } from './UIImageScrollView';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import { UISpearMainUIArg } from '../../Spear/UISpearMain';
const { ccclass, property } = _decorator;
export interface UIGreatItemDetailUIarg extends UIArg {
    itemId: number;//物品id
    showUse?: boolean;//是否展示使用
}
enum Kind {
    gun = 5,
    coreSkin = 6,
    characterSkin = 9,
    wallSkin = 15
}
@ccclass('UIGreatItemDetail')
export class UIGreatItemDetail extends Component {
    private itemId: number;//物品Id
    private itemRow: excel.IItem_itemRow;
    private itemType: number;
    private normalSkin: NormalSkin;
    protected onLoad(): void {
        this.itemId = this.getComponent(UIComponent).arg.itemId;
        this.itemRow = excel.Item_item[this.itemId];
        this.itemType = this.itemRow.I_Type;
        //区分不同状态
        switch (this.itemType) {
            case Kind.gun:
                this.normalSkin = new GunSkin(this, this.itemRow.Quality, this.itemRow.SearchID, this.itemId);
                break;
            case Kind.coreSkin:
                this.normalSkin = new CoreSkin(this, this.itemRow.Quality, this.itemRow.SearchID)
                break;
            case Kind.characterSkin:
                this.normalSkin = new CharacterSkin(this, this.itemRow.Quality, this.itemRow.SearchID)
                break;
            case Kind.wallSkin:
                this.normalSkin = new WallSkin(this, this.itemRow.Quality, this.itemRow.SearchID)
                break;
            default:
                break;
        }
        let showUse: boolean = this.getComponent(UIComponent).arg.showUse;
        if (showUse) {
            this.SetSwitchButton();
        }
    }
    start() {
        this.normalSkin.SetItemName();
        this.normalSkin.SetItemQuility();
        this.normalSkin.SetAttr();
        this.normalSkin.SetSkill();
    }



    //设置跳转按钮
    SetSwitchButton(): void {
        let useBtn: Node = this.node.getChildByName('use');
        useBtn.active = true;
        useBtn.on(Button.EventType.CLICK, () => {
            this.normalSkin.SwitchCallback();
        })
    }
}
abstract class NormalSkin {
    protected itemQuility: number;

    protected greatItemDetail: UIGreatItemDetail;
    protected ContentNode: Node;
    constructor(greatItemDetail: UIGreatItemDetail, itemQuility: number) {
        this.itemQuility = itemQuility;
        this.greatItemDetail = greatItemDetail;
        this.ContentNode = this.greatItemDetail.node.getChildByPath("bg/ScrollView/view/content");
    }
    /**设置道具名称 */
    public SetItemName(): void {
        let IconName: Label = this.greatItemDetail.node.getChildByPath("bg/name").getComponent(Label);
        let itemName: Label = this.ContentNode.getChildByPath("content1/name").getComponent(Label);
        let name: string = this.GetItemName();
        IconName.string = name;
        itemName.string = name;
    }
    /**设置道具图片 */
    SetItemIcon(): void {
    }
    /**获取道具名称 */
    abstract GetItemName(): string

    /**获取品质名称 */
    GetQuilityName(): string {
        switch (this.itemQuility) {
            case 1:
                return "普通";
                break;
            case 2:
                return "精良";
                break;
            case 3:
                return "卓越";
                break;
            case 4:
                return "完美";
                break;
            case 5:
                return "传说";
                break;
            case 6:
                return "绝世";
                break;
            default:
                break;
        }
        return " ";
    }
    /**设置道具品质 */
    SetItemQuility(): void {
        let quilityLabel: Label = this.ContentNode.getChildByPath("content1/quality").getComponent(Label);
        quilityLabel.string = this.GetQuilityName();
    }

    /**获取道具属性 */
    abstract GetItemAttr(): number[][]
    /**设置属性 */
    SetAttr(): void {
        let attrs: number[][] = this.GetItemAttr();
        let attrsNode: Node = this.ContentNode.getChildByPath("content2/attrs");

        for (let i = 0; i < attrs.length; ++i) {
            let attr: number[] = attrs[i];
            let attrNode: Node = attrsNode.children[i];
            if (!attrNode) {
                attrNode = instantiate(attrsNode.children[0]);
                attrsNode.addChild(attrNode);
            }
            let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[attr[0]];
            attrNode.getComponent(Label).string = attrRow.name;
            if (attrRow.valuetype == 1) {
                //数值类型
                attrNode.getChildByName("quality").getComponent(Label).string = attr[1].toString();
                return;
            }
            //百分比
            attrNode.getChildByName("quality").getComponent(Label).string = (attr[1] / 100).toString() + '%';
        }
    }
    /**获取技能详情 */
    abstract GetSkillDesc(): string
    /**设置获得技能 */
    SetSkill(): void {
        let skillDesc: Label = this.ContentNode.getChildByPath("content3/describe").getComponent(Label);
        skillDesc.string = this.GetSkillDesc();
    }
    //使用回调
    abstract SwitchCallback(): void
}
class CoreSkin extends NormalSkin {
    private coreExcelRow: excel.ICore_CoreSkinLevelRow;
    constructor(greatItemDetail: UIGreatItemDetail, itemQuility: number, ItemId: number) {
        super(greatItemDetail, itemQuility);
        this.coreExcelRow = excel.Core_CoreSkinLevel[ItemId + 1];
        this.greatItemDetail.node.getChildByPath("bg/image").active = true;
    }
    GetItemName(): string {
        return this.coreExcelRow.CoreName;
    }
    GetItemAttr(): number[][] {
        let ret1: number[][] = [];
        ret1.push(this.coreExcelRow.BaseAttr[0]);
        ret1.push(this.coreExcelRow.SPAttr[0]);
        return ret1;
    }
    GetSkillDesc(): string {
        return this.coreExcelRow.SkillDesc;
    }
    SwitchCallback(): void {
        GM.UIMgr.Close(this.greatItemDetail.node);
        GM.EventMgr.Emit("Home_ChangeView", 3);
        GM.UIMgr.Open(UIEnum.UICoreCoreSkin);
    }
}
class CharacterSkin extends NormalSkin {
    private skinExcelRow: excel.ISkin_SkinLevelRow;
    private imageScrollView: Node
    constructor(greatItemDetail: UIGreatItemDetail, itemQuility: number, itemId: number) {
        super(greatItemDetail, itemQuility);
        this.skinExcelRow = excel.Skin_SkinLevel[itemId + 1];
        this.imageScrollView = this.greatItemDetail.node.getChildByPath("bg/ImageScrollView");
        this.imageScrollView.active = true;
        this.imageScrollView.getComponent(UIImageScrollView).Init();
    }
    GetItemName(): string {
        return this.skinExcelRow.SkinName
    }
    GetItemAttr(): number[][] {
        let ret2: number[][] = [];
        ret2.push(this.skinExcelRow.BaseAttr[0]);
        return ret2;
    }
    GetSkillDesc(): string {
        return this.skinExcelRow.SkillDesc;
    }
    SwitchCallback(): void {
        GM.UIMgr.Close(this.greatItemDetail.node);
        GM.UIMgr.Open(UIEnum.UIPlayerSkin);
    }
}
class WallSkin extends NormalSkin {
    private wallskinExcelRow: excel.IWall_WallSkinRow;
    private itemId: number
    constructor(greatItemDetail: UIGreatItemDetail, itemQuility: number, itemId: number) {
        super(greatItemDetail, itemQuility);
        this.itemId = itemId;
        this.wallskinExcelRow = excel.Wall_WallSkin[this.itemId];
        this.greatItemDetail.node.getChildByPath("bg/image").active = true;
    }
    GetItemName(): string {
        return this.wallskinExcelRow.Name;
    }
    GetItemAttr(): number[][] {
        let ret3: number[][] = [];
        ret3.push(excel.Wall_WallSkinUp[10000 + this.itemId].SkinAttr[0]);
        return ret3;
    }
    GetSkillDesc(): string {
        return "";
    }
    SwitchCallback(): void {
        GM.UIMgr.Close(this.greatItemDetail.node);
        GM.EventMgr.Emit("Home_ChangeView", 4);
        GM.UIMgr.Open(UIEnum.UIWall);
    }
}
class GunSkin extends NormalSkin {
    private ItemRow: excel.IItem_itemRow;
    private spearSkinExcelRow: excel.ISpear_SpearSkinRow;
    constructor(greatItemDetail: UIGreatItemDetail, itemQuility: number, itemId: number, stageId: number) {
        super(greatItemDetail, itemQuility);
        this.spearSkinExcelRow = excel.Spear_SpearSkin[itemId + 1];
        this.ItemRow = excel.Item_item[stageId];
        this.greatItemDetail.node.getChildByPath("bg/image").active = true;
        let scroll: Node = this.greatItemDetail.node.getChildByPath('bg/ScrollView');
        this.ContentNode.active = false;
        this.ContentNode = scroll.getChildByPath('view/spearContent');
        this.ContentNode.active = true;
        scroll.getComponent(ScrollView).content = this.ContentNode;
    }
    SetItemName(): void {
        let IconName: Label = this.greatItemDetail.node.getChildByPath("bg/name").getComponent(Label);
        let name: string = this.GetItemName();
        IconName.string = name;
        let descLabel: Label = this.ContentNode.getChildByPath('content3/describe').getComponent(Label);
        descLabel.string = this.GetItemDesc();
    }
    SetItemQuility(): void {

    }
    SetSkill(): void {

    }
    GetItemDesc(): string {
        return this.ItemRow.Desc;
    }
    GetItemName(): string {
        return this.spearSkinExcelRow.Name;
    }
    GetItemAttr(): number[][] {
        let ret3: number[][] = [];
        ret3.push(this.spearSkinExcelRow.Attr[0])
        return ret3;
    }
    GetSkillDesc(): string {
        return "";
    }
    SwitchCallback(): void {
        GM.UIMgr.Close(this.greatItemDetail.node);
        GM.UIMgr.Open(UIEnum.UISpearMain, {
            changetoCoat: true
        } as UISpearMainUIArg);
    }
}

