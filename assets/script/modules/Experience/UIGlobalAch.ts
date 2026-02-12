import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

interface TaskInfo {
  id: number;
  state: number;
  value: number;
}

@ccclass('UIGlobalAch')
export class UIGlobalAch extends Component {

  private closeBtn: Node;
  private listNode: Node;
  private itemNode: Node;
  private rewardshowBtn: Node;
  private levelProgress: ProgressBar;
  private levelLabel: Label;
  private barLv: Label;
  private boxBtn: Node;

  private taskInfoList: TaskInfo[] = [];




  initNode() {
    this.closeBtn = this.node.getChildByPath("bg/close");
    this.levelProgress = this.node.getChildByPath("bg/active/ProgressBar").getComponent(ProgressBar);
    this.levelLabel = this.node.getChildByPath("bg/active/ProgressBar/level/Label").getComponent(Label);
    this.rewardshowBtn = this.node.getChildByPath("bg/active/btn_rewardshow");
    this.listNode = this.node.getChildByPath("bg/ScrollView/view/content");
    this.itemNode = this.node.getChildByPath("bg/ScrollView/view/content/obj");
    this.barLv = this.node.getChildByPath("bg/active/ProgressBar/barLv").getComponent(Label);
    this.boxBtn = this.node.getChildByPath("bg/active/activeNum/challengeBox/box");
  }

  protected onLoad(): void {
    this.initNode();
  }
  start() {
    this.initClick();
    this.initListNode();
  }

  initClick() {
    this.closeBtn.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Close(this.node);
    });
    this.rewardshowBtn.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Open(UIEnum.UIGlobalReward);
    });
  }

  initListNode() {


    let leveInfo = GM.player.rescueSystem.rescueInfo;
    this.levelLabel.string = leveInfo.achLv.toString();

    let expNum = leveInfo.points;

    // Object.values(excel.GlobalRescue_GlobalRescue).forEach(element => {
    //     if (element.Level < leveInfo.achLv || (leveInfo.achLv == 1 && element.Level == leveInfo.achLv)) {
    //         expNum -= element.NeedExp;
    //     }
    // });
    const nowNum = expNum - (leveInfo.achLv != 0 ? excel.GlobalRescue_GlobalRescue[leveInfo.achLv].NeedExp : 0);
    let curExpNum = excel.GlobalRescue_GlobalRescue[leveInfo.achLv == 0 ? 1 : leveInfo.achLv + 1].NeedExp;
    let upExpNum = (leveInfo.achLv >= 1)
      ? excel.GlobalRescue_GlobalRescue[leveInfo.achLv - 1 < 1 ? 1 : leveInfo.achLv]?.NeedExp
      : 0;
    if (leveInfo.achLv) {
      this.barLv.string = + nowNum.toString() + "/" + (curExpNum - upExpNum).toString();
    } else {
      this.barLv.string = + nowNum.toString() + "/" + curExpNum.toString();
    }

    this.levelProgress.progress = nowNum / (curExpNum - upExpNum);

    // 判断成就宝箱是否可以领取
    const later = leveInfo.later
    const canClaimBox = later < leveInfo.achLv;

    // 设置宝箱按钮状态
    const boxReceive = this.node.getChildByPath("bg/active/activeNum/challengeBox/canOpen");
    const boxAni = this.node.getChildByPath("bg/active/activeNum/challengeBox/canOpen/Box_Glow");
    boxAni.active = canClaimBox;
    boxReceive.active = canClaimBox;
    this.boxBtn.active = !canClaimBox;

    if (canClaimBox) {
      boxReceive.on(Button.EventType.CLICK, () => {
        this.receiveAchieveBox();
      }, this);
    } else {
      boxReceive.off(Button.EventType.CLICK);
    }

    //领取全部奖励
    let ids: number[] = [];

    this.taskInfoList = [];
    Object.values(GM.player.rescueSystem.taskInfo).forEach(taskInfo => {
      this.taskInfoList.push({ id: taskInfo.id, state: taskInfo.state, value: taskInfo.value });
      if (taskInfo.state == 1) {
        ids.push(taskInfo.id);
      }
    });
    this.taskInfoList.sort((a, b) => {
      // 自定义排序权重：1（可领取）→ 0（未完成）→ 2（已领取）
      const statePriority = { 1: 0, 0: 1, 2: 2 };
      return statePriority[a.state] - statePriority[b.state];
    });
    this.taskInfoList.forEach((task, index) => {
      let taskInfo = excel.GlobalRescue_GlobalRescueTask[task.id];
      let rewards = excel.Drop_Drop_BootyID[taskInfo.TaskAwards];
      let item = this.listNode.children[index];
      if (!item) {
        item = instantiate(this.itemNode);
      }
      item.getChildByPath("tltie").getComponent(Label).string = taskInfo.TaskText.replace('%d', taskInfo.Value[0].toString());
      item.getChildByPath("ProgressBar/Progress").getComponent(Label).string = task.value.toString() + "/" + taskInfo.Value[0].toString();
      let itemBar = item.getChildByPath("ProgressBar").getComponent(ProgressBar);
      itemBar.progress = task.value / taskInfo.Value[0];
      item.getChildByPath("Goods").getComponent(Goods).init(rewards[0].ItemID, { num: rewards[0].ItemCnt });
      // 任务情况 0是未完成 1是可领取 2是已领取
      let receiveBtn = item.getChildByPath("btn_Receive");
      let noBtn = item.getChildByPath("btn_no");
      let ownBtn = item.getChildByPath("own");
      receiveBtn.active = false;
      noBtn.active = false;
      ownBtn.active = false;
      if (task.state == 0) {
        noBtn.active = true
      } else if (task.state == 1) {
        receiveBtn.active = true;
        receiveBtn.off(Button.EventType.CLICK);
        receiveBtn.on(Button.EventType.CLICK, () => {
          this.receiveAward([task.id])
        }, this);

      } else if (task.state == 2) {
        ownBtn.active = true
      }

      this.listNode.addChild(item);
    });







  }

  receiveAward(id: number[]) {
    GM.Network.SendMsg(13702, {
      taskId: id
    }, (proto, data: any) => {
      if (data.code == 0) {
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
        this.initListNode();
      }
    }, this)
  }

  receiveAchieveBox() {
    const achLv = GM.player.rescueSystem.rescueInfo.achLv;
    GM.Network.SendMsg(13703, {
      lv: achLv
    }, (proto, data: any) => {
      if (data.code == 0) {
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
        this.initListNode();
      }
    }, this)
  }


  update(deltaTime: number) {

  }
}


