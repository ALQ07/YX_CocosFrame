import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, UITransform, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
interface MyItemChild {
  node: Node,
  isLock: number,
  /*
  1是可领取
  0是未完成
  -1是已领取
  */
  order: number
};
interface ChestState {
  needActive: number;//需要的活跃度
  NodeState: Node[];//活跃度节点
}
@ccclass('UIDailyTask')
export class UIDailyTask extends Component {
  //活跃度
  private chestNode: Node;
  private weekCheskNode: Node;
  private itemGoods: Node;//奖励物品节点
  private weekItemGoods: Node;
  private shadeNode: Node;//遮罩节点
  private weekShadeNode: Node;
  private allChest: ChestState[] = [];
  private weekallChest: ChestState[] = [];
  private good: Node;
  private weekActiveProgressNode: Node;
  private activeProgressNode: Node;
  private detailNode: Node = null;//正在显示的货物节点
  private progressWidth: number;
  private weekProgressWidth: number;
  private activeLimit: number;
  private weekActiveLimit: number;

  private itemGather: Node = null;//layout父节点
  private itemprim: Node = null//原始子节点
  private childNumber: MyItemChild[] = [];

  //保存的值
  private progerssString: string = null;
  start() {
    this.InitButton();
    this.InitItem();
    this.InitActive();
    this.InitWeekActive();
  }
  protected onLoad(): void {
    this.itemGather = this.node.getChildByPath("bg/ScrollView/view/content/");
    this.itemprim = instantiate(this.itemGather.children[0]);
    let chest: Node = this.node.getChildByPath("bg/active/ProgressBar/items/item");
    this.chestNode = instantiate(chest);
    this.weekCheskNode = instantiate(this.node.getChildByPath("bg/Weekactive/scrollveiw/mask/content/ProgressBar/items/item"));
    this.good = instantiate(this.node.getChildByPath("bg/active/ProgressBar/detail/Goods"));
    this.activeProgressNode = this.node.getChildByPath("bg/active/ProgressBar");
    this.weekActiveProgressNode = this.node.getChildByPath("bg/Weekactive/scrollveiw/mask/content/ProgressBar");
    let itemGoods: Node = this.node.getChildByPath("bg/active/ProgressBar/detail");
    this.itemGoods = instantiate(itemGoods);
    itemGoods.removeFromParent();
    this.weekItemGoods = instantiate(this.node.getChildByPath("bg/Weekactive/detail"));
    this.weekItemGoods.removeFromParent();
    chest.removeFromParent();
    this.shadeNode = this.activeProgressNode.getChildByName("hideLayer");
    this.weekShadeNode = this.node.getChildByPath("bg/Weekactive/hideLayer");
  }
  InitButton(): void {
    let closeButton: Node = this.node.getChildByPath("bg/close");
    closeButton.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Close(this.node);
    })
  }
  InitItem(): void {
    this.childNumber.length = 0;
    this.InitChildItem();
    this.SortAndRefresh()
  }
  InitChildItem(): void {
    //迭代数
    let pos: number = 0;
    this.childNumber = [];
    Object.values(excel.Task_Task).forEach((item) => {
      let id = item.ID;

      let tempNode: Node = instantiate(this.itemprim);
      let reward = excel.Drop_Drop_BootyID[item.reward][0];
      //设置物品
      //设置标题
      tempNode.getChildByName("tltie").getComponent(Label).string = item.text.replace("%d", item.request.toString());

      //判断任务是否完成
      let state = GM.player.taskSystem.taskInfoMap[id] ? GM.player.taskSystem.taskInfoMap[id].state : 0;
      let showEffect = state == 1
      tempNode.getChildByName("Goods").getComponent(Goods).init(reward.ItemID, {
        num: reward.ItemCnt, showEffect: showEffect, onClick: () => {
          GM.UIMgr.Open(UIEnum.UIItemtip, {
            id: reward.ItemID,
            num: reward.ItemCnt,
          } as any);
        }
      });

      //进度条相关参数
      let completeValue = GM.player.taskSystem.taskInfoMap[id] ? GM.player.taskSystem.taskInfoMap[id].value : 0;
      let allValue = item.request;
      let progress: Node = tempNode.getChildByName("ProgressBar");

      let isLock = state;//未完成在中间
      let child: MyItemChild = {
        node: tempNode,
        isLock: isLock,
        order: item.ID,
      }
      switch (state) {
        //未完成
        case 0:
          //设置进度条
          this.SetProgressBar(completeValue, allValue, progress);
          child.isLock = 0;
          break;
        //可领取
        case 1:
          this.SetProgressBar(allValue, allValue, progress);
          this.TaskUnclaimed(id, [reward.ItemID, reward.ItemCnt], child, tempNode);
          child.isLock = 1;
          break;
        //已完成
        case 2:
          //隐藏进度条
          progress.active = false;
          this.TaskFinish(tempNode);
          child.isLock = -1;
          break;
      }
      ++pos;
      this.childNumber.push(child);
    })
  }

  //默认就是，不用设置了
  //任务未完成时设置节点显示情况
  TaskUnfinished(item: Node): void {

  }
  //设置进度条的显示
  SetProgressBar(completeValue: number, allValue: number, progress: Node): void {
    let progressBar: ProgressBar = progress.getComponent(ProgressBar);
    //进度
    progressBar.progress = completeValue / allValue;
    let progressLabel: Label = progress.getChildByName("Progress").getComponent(Label);
    if (!this.progerssString) {
      this.progerssString = progressLabel.string;
    }
    progressLabel.string = this.progerssString.replace("%d", completeValue.toString());
    progressLabel.string = progressLabel.string.replace("%d", allValue.toString());
  }
  //任务完成设置节点显示情况
  TaskFinish(item: Node): void {
    let noCompleteButton: Node = item.getChildByName("btn_no");
    let unclaimedButton: Node = item.getChildByName("btn_Receive");
    let finishButton: Node = item.getChildByName("yilingqu");
    noCompleteButton.active = false;
    unclaimedButton.off(Button.EventType.CLICK);
    unclaimedButton.active = false;
    finishButton.active = true;
  }
  //任务未领取设置节点显示情况
  TaskUnclaimed(taskId: number, goods: number[], child: MyItemChild, item: Node): void {
    let noCompleteButton: Node = item.getChildByName("btn_no");
    let unclaimedButton: Node = item.getChildByName("btn_Receive");
    // let finishButton: Node = item.getChildByName("yilingqu");
    // let progress: Node = item.getChildByName("ProgressBar");
    // let goodsItem: Node = item.getChildByName("Goods");
    noCompleteButton.active = false;
    unclaimedButton.active = true;
    unclaimedButton.on(Button.EventType.CLICK, () => {
      GM.Network.SendMsg(11700, {
        function: 1,
        id: taskId
      }, (proto, data: any) => {
        if (data.code == 0) {
          // //领取物品
          // // let reward: { [key: string]: number } = {};
          // // reward[goods[0]] = goods[1];
          GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
          // child.isLock = -1;
          // //将节点设置为完成
          // noCompleteButton.active = false;
          // unclaimedButton.active = false;
          // finishButton.active = true;
          // //隐藏进度条
          // progress.active = false;
          // this.SortAndRefresh()
          // let state = GM.player.taskSystem.taskInfoMap[taskId] ? GM.player.taskSystem.taskInfoMap[taskId].state : 0;
          // let showEffect = state == 1
          // goodsItem.getComponent(Goods).init(goods[0], {
          //     num: goods[1], showEffect: showEffect
          // }
          // )
          this.InitItem();
        }
      }, this)
    })
  }
  //给节点数组排序
  SortItem(): void {
    this.childNumber.sort(this.Comparefunc);
  }
  //比较节点
  Comparefunc(a: MyItemChild, b: MyItemChild): number {
    if (a.isLock > b.isLock) {
      return -1;
    }
    if (a.isLock < b.isLock) {
      return 1;
    }
    return a.order - b.order;
  }
  //更新数组并刷新节点
  SortAndRefresh(): void {
    this.SortItem();
    //添加到父亲
    this.itemGather.removeAllChildren();
    for (let item of this.childNumber) {
      this.itemGather.addChild(item.node);
    }
  }
  //初始化活跃度
  InitActive(): void {
    this.GetActiveLimit();
    this.SetProgress();
    this.SetActiveChest();
  }
  InitWeekActive(): void {
    this.GetWeekActiveLimit();
    this.SetWeekProgress();
    this.SetWeekActiveChest();
  }
  GetActiveLimit(): void {
    Object.values(excel.Task_TaskActive).forEach(item => {
      this.activeLimit = item.ActiveNum;
    })
  }
  GetWeekActiveLimit(): void {
    Object.values(excel.Task_WeekActive).forEach(item => {
      this.weekActiveLimit = item.ActiveNum;
    })
  }
  //设置活跃度进度
  SetProgress(): void {
    this.progressWidth = this.activeProgressNode.getComponent(UITransform).width;
    let activeProgress = this.activeProgressNode.getComponent(ProgressBar);
    let activeNum: Label = this.node.getChildByPath("bg/active/activeNum/num").getComponent(Label);
    let active: number = GM.player.taskSystem.dailyActiveProgress ? GM.player.taskSystem.dailyActiveProgress : 0;
    activeNum.string = active.toString();
    activeProgress.progress = active / this.activeLimit > 1 ? 1 : active / this.activeLimit;
    GM.EventMgr.Listen(['player.taskSystem.dailyActiveProgress'], () => {
      // if (activeProgress.progress == 1) {
      //     //活跃度已满
      //     return;
      // }
      let active: number = GM.player.taskSystem.dailyActiveProgress;
      this.SetChestState(Number(activeNum.string), active)
      activeNum.string = active.toString();
      activeProgress.progress = active / this.activeLimit > 1 ? 1 : active / this.activeLimit;
    }, this)
  }
  //设置活跃度进度
  SetWeekProgress(): void {
    this.weekProgressWidth = this.weekActiveProgressNode.getComponent(UITransform).width;
    let activeProgress = this.weekActiveProgressNode.getComponent(ProgressBar);
    let activeNum: Label = this.node.getChildByPath("bg/Weekactive/activeNum/num").getComponent(Label);
    let active: number = GM.player.taskSystem.weeklyActiveProgress ? GM.player.taskSystem.weeklyActiveProgress : 0;
    activeNum.string = active.toString();
    activeProgress.progress = active / this.weekActiveLimit > 1 ? 1 : active / this.weekActiveLimit;
    GM.EventMgr.Listen(['player.taskSystem.weeklyActiveProgress'], () => {
      // if (activeProgress.progress == 1) {
      //     //活跃度已满
      //     return;
      // }
      let active: number = GM.player.taskSystem.weeklyActiveProgress;
      this.SetWeekChestState(Number(activeNum.string), active)
      activeNum.string = active.toString();
      activeProgress.progress = active / this.weekActiveLimit > 1 ? 1 : active / this.weekActiveLimit;
    }, this)
  }
  //设置箱子状态
  SetActiveChest(): void {
    let itemGather: Node = this.activeProgressNode.getChildByName("items");
    itemGather.removeAllChildren();
    Object.values(excel.Task_TaskActive).forEach(item => {
      let id: number = item.ID;
      let chestNode: Node = instantiate(this.chestNode);
      itemGather.addChild(chestNode);
      let itemGoods: Node = instantiate(this.itemGoods);
      this.activeProgressNode.addChild(itemGoods);
      //保存箱子节点的各个状态
      let normalNode: Node = chestNode.getChildByName("box");
      let canOpenNode: Node = chestNode.getChildByName("canOpen");
      let openNode: Node = chestNode.getChildByName("open");
      let needActive: number = item.ActiveNum;
      let chest: ChestState = {
        needActive: 0,
        NodeState: [] // 初始化 NodeState 为一个空的 Node 数组  
      };
      chest.needActive = needActive;
      chest.NodeState = [normalNode, canOpenNode, openNode];
      this.allChest[id] = chest;
      this.SetChestAndShadePos(chestNode, itemGoods, needActive);
      this.SetChestActive(chestNode, needActive);
      this.SetChestButton(chestNode, itemGoods, normalNode, canOpenNode, openNode, item, null);
    })
    this.SetShadeButton();
    this.SetChestState(-1, GM.player.taskSystem.dailyActiveProgress ? GM.player.taskSystem.dailyActiveProgress : 0)
  }
  //设置箱子状态
  SetWeekActiveChest(): void {
    let week: Node = this.node.getChildByPath("bg/Weekactive");
    let itemGather: Node = this.weekActiveProgressNode.getChildByName("items");
    itemGather.removeAllChildren();
    Object.values(excel.Task_WeekActive).forEach(item => {
      let id: number = item.ID;
      let chestNode: Node = instantiate(this.weekCheskNode);
      itemGather.addChild(chestNode);
      let itemGoods: Node = instantiate(this.weekItemGoods);
      week.addChild(itemGoods);
      //保存箱子节点的各个状态
      let normalNode: Node = chestNode.getChildByName("box");
      let canOpenNode: Node = chestNode.getChildByName("canOpen");
      let openNode: Node = chestNode.getChildByName("open");
      let needActive: number = item.ActiveNum;
      let chest: ChestState = {
        needActive: 0,
        NodeState: [] // 初始化 NodeState 为一个空的 Node 数组  
      };
      chest.needActive = needActive;
      chest.NodeState = [normalNode, canOpenNode, openNode];
      this.weekallChest[id] = chest;
      this.SetChestAndShadePos(chestNode, itemGoods, needActive, true);
      this.SetChestActive(chestNode, needActive);
      this.SetChestButton(chestNode, itemGoods, normalNode, canOpenNode, openNode, null, item);
    })
    // this.SetShadeButton();
    this.SetWeekChestState(-1, GM.player.taskSystem.weeklyActiveProgress ? GM.player.taskSystem.weeklyActiveProgress : 0)
  }
  //修改箱子位置和遮罩位置
  SetChestAndShadePos(chestNode: Node, itemGoods: Node, needActive: number, weekchest: boolean = false): void {
    //设置箱子位置
    let moveDistance: number = 0;
    if (!weekchest) {
      moveDistance = -(this.progressWidth / 2) + (this.progressWidth * (needActive / this.activeLimit));
    } else {
      moveDistance = (this.weekProgressWidth * (needActive / this.weekActiveLimit));

    }
    let chestPos: Vec3 = chestNode.getPosition();
    chestPos.x = moveDistance;
    chestNode.setPosition(chestPos);
    //设置物品位置
    let goodsPos: Vec3 = itemGoods.getPosition();
    goodsPos.x = moveDistance;
    itemGoods.setPosition(goodsPos);
  }
  //修改箱子需要的活跃度
  SetChestActive(chestNode: Node, needActive: number): void {
    chestNode.getChildByName("num").getComponent(Label).string = needActive.toString();
  }
  //设置箱子点击事件
  SetChestButton(chestNode: Node, itemGoods: Node, normalNode: Node, canOpenNode: Node, openNode: Node, excelRow: excel.ITask_TaskActiveRow, excelRow2: excel.ITask_WeekActiveRow): void {
    //物品详情以及宝箱显示
    // let reward: { [key: string]: number } = {};
    let curRow = excelRow;
    if (!excelRow) {
      curRow = excelRow2;
    }
    let rewards = excel.Drop_Drop_BootyID[curRow.reward];
    for (let i = 0; i < rewards.length; ++i) {
      //设置宝箱详情和领取时展示的物品
      let itemId: number = rewards[i].ItemID;
      let num: number = rewards[i].ItemCnt;
      // reward[itemId] = num;
      let goods: Node = itemGoods.children[i];
      if (!goods) {
        goods = instantiate(this.good);
        goods.setParent(itemGoods);
      }
      goods.getComponent(Goods).init(itemId, {
        num: num, onClick: () => {
          GM.UIMgr.Open(UIEnum.UIItemtip, {
            id: itemId,
            num: num,
          } as any);
        }
      });
    }
    //普通状态点击事件
    normalNode.on(Button.EventType.CLICK, () => {
      if (excelRow2) {
        this.weekShadeNode.active = true;
        this.detailNode = itemGoods;
        let position: Vec3 = chestNode.getWorldPosition();
        let itemPos: Vec3 = itemGoods.getWorldPosition();
        itemPos.x = position.x;
        itemGoods.setWorldPosition(itemPos);
        this.detailNode.active = true;
      } else {
        if (this.detailNode && this.detailNode.active == true) {
          this.detailNode.active = false;
          this.weekShadeNode.active = false;
          this.shadeNode.active = false;
          return;
        }
        this.shadeNode.active = true;
        this.detailNode = itemGoods;
        this.detailNode.active = true;
      }

    })
    let curNum = excelRow ? 1 : 2;
    //待领取状态点击事件
    canOpenNode.on(Button.EventType.CLICK, () => {
      GM.Network.SendMsg(11700, {
        function: 1,
        id: curRow.ID,
        num: curNum
      }, (proto, data: any) => {
        if (data.code == 0) {
          GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
          //设置宝箱为待领取
          // this.SetChestShowState(this.allChest[excelRow.ID].NodeState, 2);
          if (excelRow2) {
            let activeNum: Label = this.node.getChildByPath("bg/Weekactive/activeNum/num").getComponent(Label);
            let active: number = GM.player.taskSystem.weeklyActiveProgress ? GM.player.taskSystem.weeklyActiveProgress : 0;
            this.SetWeekChestState(Number(activeNum.string), active);
          } else {
            let activeNum: Label = this.node.getChildByPath("bg/active/activeNum/num").getComponent(Label);
            let active: number = GM.player.taskSystem.dailyActiveProgress;
            this.SetChestState(Number(activeNum.string), active)
          }
        }
      }, this)
    })
    //已领取点击事件
    openNode.on(Button.EventType.CLICK, () => {
      if (excelRow2) {
        this.weekShadeNode.active = true;
        this.detailNode = itemGoods;
        let position: Vec3 = chestNode.getWorldPosition();
        let itemPos: Vec3 = itemGoods.getWorldPosition();
        itemPos.x = position.x;
        itemGoods.setWorldPosition(itemPos);
        this.detailNode.active = true;


      } else {
        if (this.detailNode && this.detailNode.active == true) {
          this.weekShadeNode.active = false;
          this.shadeNode.active = false;
          this.detailNode.active = false;
          return;
        }
        this.shadeNode.active = true;
        this.detailNode = itemGoods;
        this.detailNode.active = true;
      }

    })
  }
  //设置遮罩点击事件
  SetShadeButton(): void {
    this.shadeNode.on(Button.EventType.CLICK, () => {
      this.shadeNode.active = false;
      this.detailNode.active = false;
    })
    this.weekShadeNode.on(Button.EventType.CLICK, () => {
      this.weekShadeNode.active = false;
      this.detailNode.active = false;
    })
  }
  //活跃度更新时设置箱子状态
  SetChestState(oldActive: number, newActive: number): void {
    let getState: number = GM.player.taskSystem.rewardDayProgress ? GM.player.taskSystem.rewardDayProgress : 0;
    for (let i = 1; i < this.allChest.length; ++i) {
      let chest: ChestState = this.allChest[i];
      //  let state: number = (1 << (i - 1)) & getState;
      if ((chest.needActive <= oldActive && i > getState) || (chest.needActive > newActive)) {
        //没有对宝箱做操作
        //需要活跃度大于已经有的活跃度
        continue;
      }
      if (getState >= i) {
        //已领取
        this.SetChestShowState(chest.NodeState, 2);
        continue;
      }
      //待领取
      this.SetChestShowState(chest.NodeState, 1);
      //默认是不能领取
    }

  }
  //活跃度更新时设置箱子状态
  SetWeekChestState(oldActive: number, newActive: number): void {
    let getState: number = GM.player.taskSystem.rewardWeekProgress ? GM.player.taskSystem.rewardWeekProgress : 0;
    for (let i = 1; i < this.weekallChest.length; ++i) {
      let chest: ChestState = this.weekallChest[i];
      //  let state: number = (1 << (i - 1)) & getState;
      if ((chest.needActive <= oldActive && i > getState) || (chest.needActive > newActive)) {
        //没有对宝箱做操作
        //需要活跃度大于已经有的活跃度
        continue;
      }
      if (getState >= i) {
        //已领取
        this.SetChestShowState(chest.NodeState, 2);
        continue;
      }
      //待领取
      this.SetChestShowState(chest.NodeState, 1);
      //默认是不能领取
    }

  }
  //设置箱子展示状态
  SetChestShowState(NodeState: Node[], state: number): void {
    for (let i = 0; i < 3; ++i) {
      if (i == state) {
        NodeState[i].active = true;
        continue;
      }
      NodeState[i].active = false;
    }
  }
}


