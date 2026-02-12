import { _decorator, Component, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { pb } from 'db://assets/GM/Protobuf/pb';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIArg } from 'db://assets/GM/UIMgr/UIMgr';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
export interface UIFogMazeChooseAgentAwardUIArg extends UIArg {
    reward: pb.ILootInfo[];
    currency: pb.ILootInfo;
    callBack: () => void;
}
@ccclass('UIFogMazeChooseAgentAward')
export class UIFogMazeChooseAgentAward extends Component {
    private arg: UIFogMazeChooseAgentAwardUIArg;
    start() {
        this.arg = this.getComponent(UIComponent).arg;
        if (!this.arg.currency) {
            let signalReward: pb.ILootInfo = this.arg.reward.pop();
            this.ShowAgentia(signalReward);
        } else {
            //先显示货币
            this.ShowCurrency(this.arg.currency);
        }
    }
    //显示胶囊
    ShowAgentia(signalReward: pb.ILootInfo) {
        if (signalReward.itemNum as number < 0) {
            //失去
            this.node.getChildByPath("bg/rd_title/rd_name").getComponent(Label).string = "失去药剂"
        } else {
            this.node.getChildByPath("bg/rd_title/rd_name").getComponent(Label).string = "获得药剂"

        }
        let agentia: Node = this.node.getChildByPath("bg/rd_content/item");
        let agentiaRow = excel.FogMaze_CapsuleAndAgent[signalReward.itemId];
        Utils.setSpriteFrame(agentia, agentiaRow.Quality, SpriteType.FogMaze);
        agentia.getChildByPath("rd_name").getComponent(Label).string = agentiaRow.Name;
        agentia.getChildByPath("rd_skill/rd_des").getComponent(Label).string = agentiaRow.Desc;

    }
    //显示货币
    ShowCurrency(currency: pb.ILootInfo) {
        if (currency.itemNum as number < 0) {
            //失去
            this.node.getChildByPath("bg/rd_title/rd_name").getComponent(Label).string = "失去货币"
            currency.itemNum = -currency.itemNum;
        } else {
            this.node.getChildByPath("bg/rd_title/rd_name").getComponent(Label).string = "获得货币"
        }
        this.node.getChildByPath("bg/rd_content/item").active = false;
        let good: Node = this.node.getChildByPath("bg/rd_content/Goods");
        good.active = true;
        good.getComponent(Goods).init(currency.itemId, { num: currency.itemNum as number })
        this.arg.currency = null;
    }
    protected onDestroy(): void {
        if (this.arg.reward.length != 0) {
            GM.UIMgr.Open(UIEnum.UIFogMazeChooseAgentAward, this.arg);
        } else {
            if (this.arg.callBack) {
                this.arg.callBack();
            }
        }
    }
}


