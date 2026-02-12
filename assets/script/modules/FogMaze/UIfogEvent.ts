import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { pb } from 'db://assets/GM/Protobuf/pb';
import { UIFogMazeChooseAgentAwardUIArg } from './UIFogMazeChooseAgentAward';
import Utils from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIfogEvent')
export class UIfogEvent extends Component {
    @property(Label)
    private title;
    @property(Node)
    private eventContent: Node;

    public curEventId: number;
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
    start() {
        this.SetView();
    }
    SetView() {
        let nextBlock: number = GM.player.fogMazeSystem.fogMazeInfo.selectedPosition;
        let curLevel: number = GM.player.fogMazeSystem.fogMazeInfo.currentFloor;
        let event: number = GM.player.fogMazeSystem.nextPositions[nextBlock].eventId; //this.GetFloorInfo(nextBlock, curLevel)[0][1];
        let eventRow = excel.FogMaze_Event[event];
        this.title.string = eventRow.EventDesc;
        for (let i = 0; i < eventRow.Select.length; ++i) {
            this.InitEventChose(eventRow.Select[i][0], i);
        }

    }
    InitEventChose(eventId: number, index: number) {
        let eventNode: Node = this.eventContent.children[index]; {
            if (!eventNode) {
                eventNode = instantiate(this.eventContent.children[0]);
                eventNode.parent = this.eventContent;
            }
            eventNode.active = true;
            let eventRow = excel.FogMaze_Option[eventId];
            eventNode.getChildByPath("rd_describe").getComponent(Label).string = eventRow.Desc;
            eventNode.getChildByPath("rd_effect").getComponent(Label).string = eventRow.EffectDesc;
            let choseBtn: Node = eventNode.getChildByPath("btn_choose");
            choseBtn.off(Button.EventType.CLICK);
            eventNode.getChildByPath("btn_choose").on(Button.EventType.CLICK, () => {
                let choose: boolean = false;
                for (let i = 0; i < eventRow.Effect.length; ++i) {
                    if (eventRow.Effect[i][0] == 4) {
                        //三选一
                        choose = true;
                    }
                    if (eventRow.Effect[i][0] == 3 && eventRow.Effect[i][1] == -1) {
                        //失去药剂
                        let haveNum: number = GM.player.fogMazeSystem.medicineInventory ? GM.player.fogMazeSystem.medicineInventory.length : 0;
                        if (haveNum <= 0) {
                            //药剂不够
                            Utils.ShowTip("药剂不足");
                            return;
                        }
                    }
                    if (eventRow.Effect[i][0] == 1 && eventRow.Effect[i][1] == 1016 && eventRow.Effect[i][2] < 0) {
                        //失去迷宫币
                        let currency: number = GM.player.fogMazeSystem.fogMazeInfo.coin;
                        if (currency < (-eventRow.Effect[i][2])) {
                            //迷宫币不够
                            Utils.ShowTip("迷宫币不足");
                            return;
                        }
                    }
                }
                if (choose) {
                    //三选一
                    GM.Network.SendMsg(13900, { id: GM.player.fogMazeSystem.fogMazeInfo.selectedPosition, optionId: eventId }, (proto: number, data) => {
                        if (data.code == 0) {
                            this.ShowReward(data, () => {
                                GM.UIMgr.Open(UIEnum.UIFogMazeChooseAgent);
                            });
                            GM.UIMgr.Close(this.node);
                        } else {
                            //没有三选一
                            GM.UIMgr.Close(this.node);
                        }
                    }, this)
                } else {
                    //选择迷宫币
                    GM.Network.SendMsg(13902, { optionId: eventRow.ID, itemId: 0 }, (proto: number, data) => {
                        if (data.code == 0) {
                            GM.UIMgr.Close(this.node);
                            this.ShowReward(data, null);
                        }

                    }, this)
                }


            });
        }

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
                    if (normal[i].itemNum as number < 0) {
                        agentia.unshift(normal[i]);
                    } else {
                        agentia.push(normal[i]);
                    }
                }
            }
            GM.UIMgr.Open(UIEnum.UIFogMazeChooseAgentAward, { reward: agentia, currency: currency, callBack: openCallBack } as UIFogMazeChooseAgentAwardUIArg)
        } else {
            if (openCallBack) {
                openCallBack();
            }
        }
    }
    update(deltaTime: number) {

    }
}


