import { _decorator, Button, Component, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { UIHome } from '../Home/UIHome';
import { UIMain } from '../Home/UIMain';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIMainTask')
export class UIMainTask extends Component {
    private taskId: number;//任务id
    private taskProgress: number;//任务进度
    private mainTaskRow: excel.ITask_maintaskRow;//表信息
    // private progressString = null;//进度文字
    private mianTaskNode: Node;
    start() {
        this.SetGoods();
        this.SetTaskInfo();
        this.SetGoButton();
        // this.SetCloseButton();
    }
    protected onLoad(): void {
        this.taskId = this.node.getComponent(UIComponent).arg.taskId;
        this.taskProgress = this.node.getComponent(UIComponent).arg.taskProgress;
        this.mianTaskNode = this.node.getChildByName("bg");
        this.mainTaskRow = excel.Task_maintask[this.taskId];
    }
    //设置奖励
    SetGoods(): void {
        let taskGoods: number[] = this.mainTaskRow.TaskAwards[0];
        this.mianTaskNode.getChildByName("Goods").getComponent(Goods).init(taskGoods[0], { num: taskGoods[1] });
    }
    SetTaskInfo(): void {
        //设置任务标题
        let taskTitle: Label = this.mianTaskNode.getChildByPath("titlebg/tltie").getComponent(Label);
        taskTitle.string = this.mainTaskRow.TaskTitle;
        //设置任务文字
        let value: number = this.taskProgress;
        let limitValue: number = this.mainTaskRow.Value[0];
        if (this.mainTaskRow.Type == 15) {
            if (value) {
                value = excel.Scene_Scene[value].scene_order;
            }
            limitValue = excel.Scene_Scene[limitValue].scene_order;
        }
        let taskString: Label = this.mianTaskNode.getChildByPath("contentGroup/text").getComponent(Label);
        taskString.string = this.mainTaskRow.TaskText.replace("%d", limitValue.toString());
        //进度
        let taskProgress: Label = this.mianTaskNode.getChildByPath("contentGroup/jindu1").getComponent(Label);
        taskProgress.string = taskProgress.string.replace("%d", value.toString());
        taskProgress.string = taskProgress.string.replace("%d", limitValue.toString());
    }
    SetGoButton(): void {
        let goButton: Node = this.mianTaskNode.getChildByName("btn_go");
        //前往事件
        goButton.on(Button.EventType.CLICK, () => {
            switch (this.mainTaskRow.GuideType) {
                case 0:
                    return;
                    break;
                case 101:
                    GM.UIMgr.Close(this.node);
                    break;
                case 102:
                    GM.UIMgr.Close(this.node);
                    //跳转到角色
                    GM.EventMgr.Emit("Home_ChangeView", 1);
                    break;
                case 103:
                    GM.UIMgr.Close(this.node);
                    //跳转到枪械升级
                    GM.EventMgr.Emit("Home_ChangeView", 1);
                    GM.UIMgr.Open(UIEnum.UISpearMain);
                    break;
                case 104:
                    GM.UIMgr.Close(this.node);
                    //跳转到核心
                    GM.EventMgr.Emit("CoreChangePage", { Index: 0 });
                    GM.EventMgr.Emit("Home_ChangeView", 3);
                    break;
                case 114:
                    GM.UIMgr.Close(this.node);
                    //跳转到核心
                    let level: number = GM.player.checkPoint.nowLv;
                    if (level != 11001) {
                        GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).changeView(2);
                        GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).ChangeLevelToElite(GM.player.checkPoint.nowLv - 1 + 10000);
                    } else {
                        Utils.ShowTip('请先解锁精英关卡');
                    }
                    break;
                case 115:
                    GM.UIMgr.Close(this.node);
                    //跳转到点金
                    GM.EventMgr.Emit("Home_ChangeView", 2);
                    GM.UIMgr.Open(UIEnum.UIHangUp);
                    break;
            }
        })
    }
    // SetCloseButton(): void {
    //     let closeButton: Node = this.mianTaskNode.getChildByName("close");
    //     closeButton.on(Button.EventType.CLICK, () => {
    //         GM.UIMgr.Close(this.node);
    //     })
    // }
}


