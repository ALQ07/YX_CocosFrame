import { _decorator, Component, instantiate, Node } from 'cc';
const { ccclass, property } = _decorator;

export interface IShowItem {
    showUI: (data, ...arg: any) => void;
}

export class ItemsBase extends Component implements IShowItem {
    showUI(data, ...arg: any) { };
}

@ccclass('ItemHandler')
export class ItemHandler<ItemClass, DataType> {
    private _contentNode: Node;
    private _itemClass;
    private _sampleNode: Node;
    private _arg: any;

    constructor(contentNode: Node, itemClass: ItemClass, ...arg: any) {
        this._contentNode = contentNode;
        this._itemClass = itemClass;

        if (this._contentNode?.children[0]) {
            this._sampleNode = this._contentNode?.children[0];
        } else {
            console.warn('缺少样本节点');
        }

        if (arg) this._arg = arg;
    }

    allItemHandler(data: DataType) {
        if (this._contentNode) {
            const children = this._contentNode.children;
            children.forEach(item => item.active = false);

            Object.values(data).forEach((info, index) => {
                this.itemInfoHandler(children[index], info);
            })
        }
    }

    itemInfoHandler(item: Node, info) {
        if (!item) {
            item = instantiate(this._sampleNode);
            item.parent = this._contentNode;
        }
        item.active = true;
        const itemClass = item.getComponent(this._itemClass) as ItemsBase;
        if (itemClass) {
            itemClass.showUI(info, this._arg);
        } else {
            console.warn('缺少对应的item脚本');
        }
    }
}


