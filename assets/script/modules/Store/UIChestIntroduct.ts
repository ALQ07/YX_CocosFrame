import { _decorator, Component, Node, instantiate, Label, color, Button, RichText, UITransform } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;
//宝箱概率种类索引
enum IntroductIndex {
    commonChest = 101,
    brightChest = 201
}
//UIComponent里的层级会把节点加入到全局层级的节点的孩子去，该节点显示则该预制体显示
//interface ColorItem { r: number, g: number, b: number };
interface LabelColor { [key: string]: string };
@ccclass('UIChestIntroduct')
export class UIChestIntroduct extends Component {
    private curIndex: number = IntroductIndex.commonChest;
    private nodeGather: Node;
    private itemLabel: string = null;
    // private labelColor: LabelColor = {
    //     "gray": { r: 128, g: 128, b: 128 },
    //     "green": { r: 0, g: 255, b: 127 },
    //     "bule": { r: 135, g: 206, b: 250 },
    //     "purple": { r: 128, g: 0, b: 128 },
    //     "orange": { r: 255, g: 127, b: 0 },
    //     "pinkish-purple": { r: 255, g: 105, b: 180 },
    //     "red": { r: 255, g: 0, b: 0 },
    // }
    start() {
        this.InitButton();
        this.InitLabel();
    }

    protected onLoad(): void {
        this.curIndex = this.getComponent(UIComponent).arg.ChestIndex;
        this.nodeGather = this.node.getChildByPath("bg/scrollView/view/content")
    }
    InitButton(): void {
        //普通宝箱
        let commonChestButton: Node = this.node.getChildByPath("bg/btnGroup/button2");
        let commonChestCheck: Node = commonChestButton.getChildByName("check");
        //璀璨宝箱
        let brightChestButton: Node = this.node.getChildByPath("bg/btnGroup/button1");
        let brightChestCheck: Node = brightChestButton.getChildByName("check");
        if (this.curIndex == IntroductIndex.commonChest) {
            commonChestCheck.active = true;
            brightChestCheck.active = false;
        } else {
            commonChestCheck.active = false;
            brightChestCheck.active = true;
        }
        //关闭按钮
        let closeButton: Node = this.node.getChildByPath("bg/buttons/close");
        commonChestButton.on(Button.EventType.CLICK, () => {
            this.ChoseChestIntroduct("commonChest");
            commonChestCheck.active = true;
            brightChestCheck.active = false;
        }
        )
        brightChestButton.on(Button.EventType.CLICK, () => {
            this.ChoseChestIntroduct("brightChest");
            commonChestCheck.active = false;
            brightChestCheck.active = true;
        }
        )
        closeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }
        )
    }
    ChoseChestIntroduct(introductIndex: string): void {
        this.curIndex = IntroductIndex[introductIndex];
        this.InitLabel();
    }
    InitLabel(): void {
        if (this.curIndex == IntroductIndex.commonChest) {
            this.nodeGather.getChildByPath("back/Label").getComponent(RichText).string = excel.Message_mes[400001].message_zh_CN;
            this.nodeGather.getChildByName("back").getComponent(UITransform).width = this.nodeGather.getChildByPath("back/Label").getComponent(UITransform).width;
        } else {
            this.nodeGather.getChildByPath("back/Label").getComponent(RichText).string = excel.Message_mes[400002].message_zh_CN;
            this.nodeGather.getChildByName("back").getComponent(UITransform).width = this.nodeGather.getChildByPath("back/Label").getComponent(UITransform).width;

        }
        // let index: number = 0;
        // Object.values(excel.Recruit_Recruit).forEach(item => {
        //     //获取当前的行
        //     if (item.LuckyType == this.curIndex) {
        //         let tempNode: Node = this.nodeGather.children[index++];
        //         let alreadyExist = true;
        //         if (!tempNode) {
        //             tempNode = instantiate(this.nodeGather.children[0]);
        //             this.nodeGather.addChild(tempNode);
        //             alreadyExist = false;
        //         }
        //         //节点之前已经存在
        //         if (alreadyExist) {
        //             tempNode.active = true;
        //         }
        //         let itemLabelNode: Label = tempNode.getChildByName("label").getComponent(Label);
        //         //保存字符
        //         if (!this.itemLabel) {
        //             this.itemLabel = itemLabelNode.string;
        //         }
        //         //获取道具表
        //         let itemRow = excel.Item_item[item.Reward[0][0]];
        //         // let quility = excel.Quality_quality[itemRow.Quality];
        //         itemLabelNode.string = this.itemLabel.replace("%s", itemRow.Name);
        //         let rateLabel: Label = itemLabelNode.node.getChildByName("num").getComponent(Label)
        //         rateLabel.string = (item.Rate / 100).toString() + '%';
        //         //设置颜色
        //         //  let colorItem: ColorItem;
        //         // switch (itemRow.Quality) {
        //         //     case 1:
        //         //      //   colorItem = this.labelColor["gray"]
        //         //         itemLabelNode.color = color(colorItem.r, colorItem.b, colorItem.g);
        //         //         break;
        //         //     case 2:
        //         //        // colorItem = this.labelColor["green"]
        //         //         itemLabelNode.color = color(colorItem.r, colorItem.b, colorItem.g);
        //         //         break;
        //         //     case 3:
        //         //        // colorItem = this.labelColor["bule"]
        //         //         itemLabelNode.color = color(colorItem.r, colorItem.b, colorItem.g);
        //         //         break;
        //         //     case 4:
        //         //       //  colorItem = this.labelColor["purple"]
        //         //         itemLabelNode.color = color(colorItem.r, colorItem.b, colorItem.g);
        //         //         break;
        //         //     case 5:
        //         //      //   colorItem = this.labelColor["orange"]
        //         //         itemLabelNode.color = color(colorItem.r, colorItem.b, colorItem.g);
        //         //         break;
        //         //     case 6:
        //         //        // colorItem = this.labelColor["red"]
        //         itemLabelNode.color = color(item.TextColor);
        //         rateLabel.color = color(item.TextColor);
        //         //         break;
        //         // }
        //     }
        // }
        // )
        // //隐藏多余节点
        // if (this.nodeGather.children.length > index) {
        //     for (let i = index; this.nodeGather.children.length > i; ++i) {
        //         this.nodeGather.children[i].active = false;
        //     }
        // }
    }

}
