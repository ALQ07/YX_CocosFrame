import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
const { ccclass, property } = _decorator;

const Quality: string[] = ["普通", "精良", "卓越", "完美", "传说", "绝世"];
export interface UIDetailUIArg extends UIArg {
    itemId: number;//物品id
    itemCount: number;//商品数量
};
@ccclass('UIStoreDetail')
export class UIStoreDetail extends Component {
    private execItemTable: excel.IItem_itemRow;
    private itemCount: number;
    private itemRoadNode: Node;
    start() {
        this.InitNode();
    }
    protected onLoad(): void {
        this.execItemTable = excel.Item_item[this.node.getComponent(UIComponent).arg.itemId];
        this.itemCount = this.node.getComponent(UIComponent).arg.itemCount;
        this.itemRoadNode = instantiate(this.node.getChildByPath("BG/road/scrollView/view/roadContent").children[0]);
    }
    InitNode(): void {
        this.InitItemInformation();
        this.InitItemIntroduct();
        this.InitItemPathWay();
    }
    InitItemInformation(): void {
        let itemInforma: Node = this.node.getChildByPath("BG/item");
        //物品商品名称
        let itemName: Node = itemInforma.getChildByName("itemName");
        itemName.getComponent(Label).string = this.execItemTable.Name;
        //物品图片
        let itemIcon: Node = itemInforma.getChildByName("itemIcon");
        //物品品质
        let itemQuality: Node = itemInforma.getChildByPath("quality/itemQuality");
        itemQuality.getComponent(Label).string = Quality[this.execItemTable.Quality - 1];
        //物品数量
        let itemCount: Node = itemInforma.getChildByPath("count/itemCount");
        if (this.itemCount == 0) {
            //不显示数量
            let itemCountAll: Node = itemInforma.getChildByPath("count");
            itemCountAll.active = false;
        } else {
            itemCount.getComponent(Label).string = this.itemCount.toString();
        }
        //使用等级
        let itemLevel: Node = itemInforma.getChildByPath("level/itemLevel");
        itemLevel.getComponent(Label).string = this.execItemTable.Uselevel.toString();

    }
    InitItemIntroduct(): void {
        //道具说明
        let itemIntroductNode: Node = this.node.getChildByPath("BG/introduct/scrollView/view/introductContent/node");
        //itemIntroductNode.getComponent(Label).string = this.execItemTable.Desc;
    }
    InitItemPathWay(): void {
        //道具来源
        let itemRoad = this.node.getChildByPath("BG/road/scrollView/view/roadContent");
        // for (let i = 0; i < this.execItemTable.Getway.length; ++i) {
        //     let roadNode = itemRoad.children[i];
        //     if (!roadNode) {
        //         roadNode = instantiate(this.itemRoadNode);
        //         roadNode.setParent(itemRoad);
        //     }
        //     roadNode.getComponent(Label).string = this.execItemTable.Getway[i];
        // }
    }
}


