import { _decorator, Component, instantiate, Node } from 'cc';
import { UIMailShop } from './UIMailShop';
const { ccclass, property } = _decorator;
export abstract class ShopFunc {
    //设置商店商品的所有文字
    abstract SetItemLabel(productItem: Node, excelId: number, index: number): void
    //设置商店商品的图片
    //abstract SetItemIcon(productItem: Node, excelId: number, index: number): void
    //每个的自动更新数据
    abstract update(): void
    //设置商店商品的按钮
    abstract SetItemButton(shopComponent: UIMailShop, productItem: Node, excelId: number, index: number): void
    //获取商店商品所在的孩子节点
    abstract GetIndexNode(productGather: Node, productItemprime: Node, index: number): Node
}


