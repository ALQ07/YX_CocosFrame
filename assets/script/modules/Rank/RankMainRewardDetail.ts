import { _decorator, Component, Label, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { pb } from '../../../GM/Protobuf/pb';
import { HeadHandler } from '../Friend/HeadHandler';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('RankMainRewardDetail')
export class RankMainRewardDetail extends Component {
    start() {
        let playerData: pb.IRecordInfo[] = this.node.getComponent(UIComponent).arg.playerData;
        let content: Node = this.node.getChildByPath("bg/ScrollView/view/content");
        for (let i = 0; i < content.children.length; ++i) {
            let curPlayerData = playerData[i];
            if (curPlayerData) {
                //存在通关记录
                let record: Node = content.children[i];
                record.getChildByName("Head").getComponent(HeadHandler).showUI({ server: 0, level: curPlayerData.level, headFramePath: "", headIconPath: "", name: curPlayerData.name });
                record.getChildByName("time").getComponent(Label).string = Utils.formatSecondsToTime(curPlayerData.time as number);
            } else {
                content.children[i].active = false;
            }
        }
    }

    update(deltaTime: number) {

    }
}


