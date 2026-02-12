import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { PB_t_NextPosition } from 'db://assets/GM/DataMgr/PlayerMgr/Datas/PB_t_NextPosition';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { pb } from '../../../GM/Protobuf/pb';
import { UIFogMazeChooseAgentAwardUIArg } from './UIFogMazeChooseAgentAward';
const { ccclass, property } = _decorator;

@ccclass('FogChooseAgent')
export class FogChooseAgent extends Component {
    @property(Node)
    public fogChoose: Node[] = [];
    private nextBlock: number;
    private curLevel: number;
    start() {
        this.nextBlock = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
        this.curLevel = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
        let event: number = GM.player.fogMazeSystem.nextPositions[this.nextBlock].optionId;
        let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[this.nextBlock]
        let arr = Object.values(agentiaarr.encounterContent)
        let resNum = agentiaarr.resNum;
        if (resNum == 0) {
            //没有三选一
            GM.UIMgr.Close(this.node);
            return;
        }
        let index = 0;
        for (let i = 0; i < 3; ++i) {
            this.InitAgent(arr[(resNum - 1) * 3 + i], i, event);
        }
    }
    GetFloorInfo(curBlockId: number, curLevel: number): number[][] {
        switch (curLevel) {
            case 1:
                return excel.FogMaze_Grid[curBlockId].Content1;
                break;
            case 2:
                return excel.FogMaze_Grid[curBlockId].Content2;
                break;
            case 3:
                return excel.FogMaze_Grid[curBlockId].Content3;
                break;
            default:
                return excel.FogMaze_Grid[curBlockId].Content1;
                break;
        }
    }
    GetEventId(eventId: number): number {
        let eventRow = excel.FogMaze_Event[eventId];
        for (let j = 0; j < eventRow.Select.length; ++j) {
            let curEventRow = excel.FogMaze_Option[eventRow.Select[j][0]];
            for (let i = 0; i < curEventRow.Effect.length; ++i) {
                if (curEventRow.Effect[i][0] == 4) {
                    //三选一
                    return curEventRow.ID;
                }
            }
        }
        console.error("没有三选一选项");
        return 0;
    }
    InitAgent(agentId: number, index: number, optionId: number) {
        //  let cureventId: number =GM //this.GetEventId(eventId);
        let agentia: Node = this.fogChoose[index];
        let agentiaRow = excel.FogMaze_CapsuleAndAgent[agentId];
        Utils.setSpriteFrame(agentia, agentiaRow.Quality, SpriteType.FogMaze);
        agentia.getChildByPath("rd_name").getComponent(Label).string = agentiaRow.Name;
        agentia.getChildByPath("rd_skill/rd_des").getComponent(Label).string = agentiaRow.Desc;
        agentia.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(13902, { optionId: optionId, itemId: agentId }, (proto: number, data) => {
                GM.UIMgr.Close(this.node);
                this.ShowReward(data, () => {
                    let type: number = this.GetFloorInfo(this.nextBlock, this.curLevel)[0][0];
                    let agentiaarr: PB_t_NextPosition = GM.player.fogMazeSystem.nextPositions[this.nextBlock]
                    if (type == 2 && agentiaarr.resNum > 0) {
                        //仍有三选一次数
                        GM.UIMgr.Open(UIEnum.UIFogMazeChooseAgent);
                    }
                });
            }, this)
        });
    }
    ShowReward(data: any, openCallBack: () => void) {

        if (data.player.reward != null && data.player.reward.normal != null) {
            let normal: pb.ILootInfo[] = data.player.reward.normal;
            let agentia: pb.ILootInfo[] = [];
            let currency: pb.ILootInfo = null;
            for (let i = 0; i < normal.length; i++) {
                if (normal[i].itemId == 1016) {
                    currency = normal[i];
                } else {
                    agentia.push(normal[i]);
                }
            }
            GM.UIMgr.Open(UIEnum.UIFogMazeChooseAgentAward, {
                reward: agentia, currency: currency, callBack: openCallBack
            } as UIFogMazeChooseAgentAwardUIArg)
        } else {
            openCallBack();
        }
    }
    update(deltaTime: number) {

    }
}


