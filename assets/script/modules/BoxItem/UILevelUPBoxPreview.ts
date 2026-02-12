import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UILevelUPBoxPreview')
export class UILevelUPBoxPreview extends Component {
    private CloseBtn: Node;
    private Content: Node;

    private ItemId: number;

    private num_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/title/button');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');

        this.ItemId = this.node.getComponent(UIComponent).arg.id;

        this.num_format = this.Content.children[0].getChildByPath('odds').getComponent(Label).string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
    }


    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    protected start(): void {
        this.updateContent();
    }

    updateContent() {
        let itemConfig = excel.Item_item[this.ItemId];

        let k = 0;
        for (let i = 0; i < itemConfig.useparameter.length; i++) {
            if (itemConfig.useparameter[i][2] == 0) {
                continue;
            }
            let temp = this.Content.children[k++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let name = temp.getChildByPath('name').getComponent(Label);
            let odds = temp.getChildByPath('odds').getComponent(Label);
            let content = temp.getChildByPath('ScrollView/view/content');

            let dropConfig = excel.Drop_Drop[itemConfig.useparameter[i][1]];
            name.string = dropConfig.name;
            odds.string = this.num_format.replace('%d', `${itemConfig.useparameter[i][2] / 100}%`);

            content.children.forEach(item => item.active = false);
            for (let k = 0; k < dropConfig.D_item.length; k++) {
                let goods = content.children[k];
                if (!goods) {
                    goods = instantiate(content.children[0]);
                    goods.parent = content;
                }
                goods.active = true;

                goods.getComponent(Goods).init(dropConfig.D_item[k][0], { num: dropConfig.D_num[k] });
            }
        }
    }
}