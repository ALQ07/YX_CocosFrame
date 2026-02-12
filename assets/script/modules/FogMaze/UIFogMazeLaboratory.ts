import { _decorator, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { PB_t_NextPosition } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_NextPosition';
import GM from 'db://assets/GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIFogMazeLaboratory')
export class UIFogMazeLaboratory extends Component {
    @property(Node)
    private primItem: Node;
    @property(Node)
    private content: Node;

    start() {
        this.InitShop();
        this.SetRefresh();
        this.node.getChildByPath("bg/btn_endBuy").on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(13903, { shopId: 0 }, (proto: number, data) => {
                if (data.code == 0) {
                    GM.UIMgr.Close(this.node);
                }
            }, this)
        })
        this.node.getChildByPath("bg/btn_bag").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIFogMazeBag);
        })
        let haveNum: Label = this.node.getChildByPath("bg/btn_add/rd_item/rd_num").getComponent(Label);
        haveNum.string = GM.player.fogMazeSystem.fogMazeInfo.coin.toString();
        GM.EventMgr.Listen(["player.fogMazeSystem.fogMazeInfo.coin"], () => {
            haveNum.string = GM.player.fogMazeSystem.fogMazeInfo.coin.toString();
        }, this);
    }
    SetRefresh() {
        let refresh = this.node.getChildByPath("bg/rd_refresh");
        let refreshCost: Label = refresh.getChildByPath("rd_layout/rd_count").getComponent(Label);
        let nextBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
        let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[nextBlock]
        let costArr: number[] = excel.FogMaze_Constant[1].Value1[agentiaarr.resNum - 1];
        refreshCost.string = costArr[1].toString();
        refresh.on(Button.EventType.CLICK, () => {
            let nextBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
            let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[nextBlock]
            let costArr: number[] = excel.FogMaze_Constant[1].Value1[agentiaarr.resNum - 1];
            // let bag = GM.player.bagMap[costArr[0]];
            let haveNum: number = GM.player.fogMazeSystem.fogMazeInfo.coin;
            if (haveNum >= costArr[1]) {
                GM.Network.SendMsg(13904, { uid: 0 }, (proto: number, data) => {
                    if (data.code == 0) {
                        let nextBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
                        let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[nextBlock]
                        let costArr: number[] = excel.FogMaze_Constant[1].Value1[agentiaarr.resNum - 1];
                        refreshCost.string = costArr[1].toString();
                        this.InitShop();
                    }
                }, this)
            }
        })
    }
    InitShop() {
        let nextBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
        let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[nextBlock]
        let index = 0;
        Object.entries(agentiaarr.encounterContent).forEach(([key, Value]) => {
            let shopItem: Node = this.content.children[index];
            let shopRow = excel.FogMaze_CapsuleAndAgent[key];
            if (!shopItem) {
                shopItem = instantiate(this.primItem);
                shopItem.setParent(this.content);
            }
            shopItem.active = true;
            Utils.setSpriteFrame(shopItem, shopRow.Quality, SpriteType.FogMaze);
            shopItem.getChildByPath("rd_name").getComponent(Label).string = shopRow.Name;
            shopItem.getChildByPath("rd_skill/rd_des").getComponent(Label).string = shopRow.Desc;
            let buyBtn: Node = shopItem.getChildByPath("btn_buy");
            buyBtn.active = true;
            buyBtn.off(Button.EventType.CLICK);
            buyBtn.on(Node.EventType.TOUCH_END, () => {
                let haveNum: number = GM.player.fogMazeSystem.fogMazeInfo.coin
                if (haveNum < Value) {
                    Utils.ShowTip("迷宫币不足");
                    return;
                }
                GM.Network.SendMsg(13903, { shopId: shopRow.ID }, (proto: number, data) => {
                    if (data.code == 0) {
                        buyBtn.active = false;
                    }
                }, this)
            })
            buyBtn.getChildByPath("layout/rd_num").getComponent(Label).string = Value.toString();
            ++index;
        })
        for (let i = index; i < this.content.children.length; ++i) {
            this.content.children[i].active = true;
        }
    }
    update(deltaTime: number) {

    }
}


