import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIFogMazeBag')
export class UIFogMazeBag extends Component {
    @property(Node)
    private capsuleBag: Node;
    @property(Label)
    private capsuleBagLabel: Label;
    @property(Node)
    private agentiaBag: Node;
    @property(Label)
    private agentiaBagLabel: Label;
    start() {
        this.agentiaBagLabel.string = `(${GM.player.fogMazeSystem.medicineInventory.length}/50)`
        this.capsuleBagLabel.string = `(${GM.player.fogMazeSystem.collectedCapsules.length}/3)`
        this.InitBag(this.capsuleBag, GM.player.fogMazeSystem.collectedCapsules);
        this.InitBag(this.agentiaBag, GM.player.fogMazeSystem.medicineInventory);
        this.node.getChildByPath("bg/rd_title/btn_close").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }

    InitBag(content: Node, ItemArr: number[]) {
        let primeItem: Node = content.children[0];
        content.removeAllChildren();
        for (let i = 0; i < ItemArr.length; i++) {
            let agentia: Node = instantiate(primeItem);
            content.addChild(agentia);
            let agentiaRow = excel.FogMaze_CapsuleAndAgent[ItemArr[i]];
            Utils.setSpriteFrame(agentia, agentiaRow.Quality, SpriteType.FogMaze);
            agentia.getChildByPath("rd_name").getComponent(Label).string = agentiaRow.Name;
            agentia.getChildByPath("rd_skill/rd_des").getComponent(Label).string = agentiaRow.Desc;
        }
    }
}


