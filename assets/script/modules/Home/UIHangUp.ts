import { _decorator, Button, Component, instantiate, Label, macro, Node, sys } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;
/**挂机界面 */
@ccclass('UIHangUp')
export class UIHangUp extends Component {
  private copyNameLab: Label = null;
  private goldEarningsLab: Label = null;       //金币收益每小时
  private skillEarningsLab: Label = null;      //技能收益每小时
  private hangUpTimeLab: Label = null;         //已巡逻时间
  private hangUpMaxLab: Label = null;          //最长巡逻n小时
  private hangUpCountLab1: Label = null;
  private hangUpCountLab2: Label = null;
  private hangUpCountLabDes: Label = null;
  private noRewardNode: Node = null;           //无奖励节点
  private watchADBtn: Node = null;
  private gainRewardBtn: Node = null;
  private quickHangUpBtn: Node = null;         //快速巡逻领取按钮
  private quickUseEnergyLabel: Label = null;
  private quickLabel: Label = null;
  private quickSprite1: Node;
  private quickSprite2: Node;
  private quickHangUpCountArray: number[] = [1, 2, 5, 10];
  private curQuickHangUpIndex: number = 0;
  private closeBtn: Node = null;
  private addWatchADBtn: Node = null;
  private contentNode: Node = null;

  protected onLoad(): void {
    this.initNode();
    this.initEvent();
    this.setHangUpBtnsState();
    this.showUI();
  }

  start() { }

  update(deltaTime: number) { }

  initNode() {
    let utils = CocosUtils.getInstance();
    this.copyNameLab = utils.getObj('bg/chapter/guanqia', this.node, Label);
    this.goldEarningsLab = utils.getObj('bg/gold/goldEarnings', this.node, Label);
    this.skillEarningsLab = utils.getObj('bg/skill/skillEarnings', this.node, Label);
    this.hangUpTimeLab = utils.getObj('bg/bg/Layout/timenum', this.node, Label);
    this.hangUpMaxLab = utils.getObj('bg/bg/desc', this.node, Label);
    this.hangUpCountLab1 = utils.getObj('times/Label', this.node, Label);
    this.hangUpCountLab2 = utils.getObj('times/Label-001', this.node, Label);
    this.hangUpCountLabDes = utils.getObj('times/Desc', this.node, Label);
    this.noRewardNode = utils.getObj('bg/bg/noReward', this.node);
    this.watchADBtn = utils.getObj('bg/layaout/watchAd', this.node);
    this.gainRewardBtn = utils.getObj('bg/layaout/gainBtn', this.node);
    this.closeBtn = utils.getObj('closeBtn', this.node);
    this.addWatchADBtn = utils.getObj('times/add', this.node);
    this.quickHangUpBtn = utils.getObj('bg/layaout/quickHangUp', this.node);
    this.quickUseEnergyLabel = utils.getObj("icon/num", this.quickHangUpBtn, Label)
    this.contentNode = utils.getObj('bg/bg/ScrollView/view/content', this.node);
    this.quickLabel = utils.getObj('bg/layaout/quickHangUp/times/Label', this.node, Label);
    this.quickSprite1 = utils.getObj('bg/layaout/quickHangUp/times/sprite1', this.node);
    this.quickSprite2 = utils.getObj('bg/layaout/quickHangUp/times/sprite2', this.node);
  }

  initEvent() {
    this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
    this.watchADBtn.on(Button.EventType.CLICK, this.onWatchAD, this);
    this.gainRewardBtn.on(Button.EventType.CLICK, this.onGainReward, this);
    this.addWatchADBtn.on(Button.EventType.CLICK, this.onAddWatchAd, this);
    this.quickHangUpBtn.on(Button.EventType.CLICK, this.onQuickHangUp, this);
    this.quickLabel.node.parent.on(Button.EventType.CLICK, () => {
      this.ChangeHangUpCount()
    }, this);
    GM.EventMgr.Listen(['player.playerInfo.battleIndex'], (proto, data: any) => {      //监听过关
      this.showTop();
    }, this);
  }

  setHangUpBtnsState() {
    this.quickHangUpBtn.active = this.hasDayCount();
    this.watchADBtn.active = false //!this.quickHangUpBtn.active;
  }

  showUI() {
    this.hangUpMaxLab.string = `最长巡逻${this._maxHangupHours}小时`;
    this.showTop();
    this.runTimeHandler();
    //this.showRewardHandler();
    this.showHangUpCounts();
  }

  showTop() {
    let checkPoint = GM.player.checkPoint;
    let sceneID = Object.values(excel.Scene_Scene)[0].Scene_id;

    if (!checkPoint.ordinary || checkPoint.ordinary.IsEmpty()) {
      sceneID = Object.values(excel.Scene_Scene)[0].Scene_id;
    } else {
      Object.values(excel.Scene_Scene).filter(cfg => cfg.Scene_type == 1).forEach(item => {
        if (checkPoint.ordinary[item.Scene_id] && checkPoint.ordinary.Get(item.Scene_id).progress == 0) {
          sceneID = item.Scene_id;
        }
      })
      if (checkPoint.nowLv != Object.values(excel.Scene_Scene)[0].Scene_id) {
        sceneID = excel.Scene_Scene[checkPoint.nowLv - 1].Scene_id;
      }
      if (sceneID == 0) {//在关卡map中没有找到意思已经全部打完了
        sceneID = Object.values(excel.Scene_Scene)[Object.values(excel.Scene_Scene).length - 1].Scene_id;
      }
    }
    let sceneConfig = excel.Scene_Scene[sceneID];
    this.copyNameLab.string = `${sceneConfig.scene_order}.${sceneConfig.Scene_name}`;
    this.goldEarningsLab.string = `${sceneConfig.GetGold}/小时`;
    this.skillEarningsLab.string = `${sceneConfig.GetBook}/小时`;

  }

  runTimeHandler() {
    this._runSec = this.serverRunSec;
    if (this.serverRunSec >= this.maxHangUpSec) {
      this._requestHours = this._maxHangupHours;
      this.requestReward();
      this.overMaxSecHandler();
    } else {
      this._requestHours = Math.floor(this._runSec / 3600);
      this.requestReward();
      this.hangUpTimeLab.string = Utils.convertToHHMMSS(this._runSec);
      this.schedule(this.updateHangUpTime, 1, macro.REPEAT_FOREVER);
    }
  }

  requestReward() {
    GM.Network.SendMsg(11402, {}, (proto, data: any) => {
      if (data.code == 0) {
        this.showRewardHandler();
      }
    }, this);
  }

  updateHangUpTime() {
    this._runSec++;
    if (this._runSec >= this.maxHangUpSec) {
      this.overMaxSecHandler();
    } else {
      this.hangUpTimeLab.string = Utils.convertToHHMMSS(this._runSec);
    }

    let nowRequestHours = Math.floor(this._runSec / 3600);
    if (nowRequestHours == this._requestHours + 1) {
      this.requestReward();//去请求新一小时的奖励
      this._requestHours = nowRequestHours;
    }
  }

  overMaxSecHandler() {
    this.unschedule(this.updateHangUpTime);
    this.hangUpTimeLab.string = `已达到最大巡逻时间！`;
  }

  showRewardHandler() {
    let rewardData = GM.player.offlineAwardSystem.reward;

    if (!rewardData || rewardData.length == 0) {
      this.noRewardNode.active = true;
      this.contentNode.active = false;
      return;
    } else {
      let children = this.contentNode.children;
      children.forEach((item, index) => { item.active = false; })
      this.contentNode.active = true;
      this.noRewardNode.active = false;
      // children[0].active = false;
      rewardData.sort((a, b) => a.itemId - b.itemId).forEach((value, index) => {
        let item = children[index];
        if (!item) {
          item = instantiate(children[0]);
          item.parent = this.contentNode;
        }
        item.active = true;
        item.getComponent(Goods).init(value.itemId, {
          num: Number(value.itemNum), showEffect: true, onClick: () => {
            GM.UIMgr.Open(UIEnum.UIItemtip, {
              id: value.itemId,
              num: Number(value.itemNum),
            } as any);
          }
        });
      });
    }
  }
  //改变巡逻次数
  ChangeHangUpCount() {
    let curHangUpCount: number = this.curQuickHangUpIndex;
    this.SetQuickHangUpCount()
    if (this.curQuickHangUpIndex != curHangUpCount) {
      //次数减少
      this.curQuickHangUpIndex = ++curHangUpCount;
    } else {
      //到达最大次数
      this.curQuickHangUpIndex = 0;
    }
    this.quickLabel.string = `×${this.quickHangUpCountArray[this.curQuickHangUpIndex]}`;
    if (this.curQuickHangUpIndex > 1) {
      this.quickSprite1.active = false;
      this.quickSprite2.active = true;
    } else {
      this.quickSprite1.active = true;
      this.quickSprite2.active = false;
    }
    this.quickUseEnergyLabel.string = `×${this.quickHangUpCountArray[this.curQuickHangUpIndex] * 5}`
  }
  //设置快速巡逻次数
  SetQuickHangUpCount() {
    let energy: number = GM.player.playerInfo.energy;
    this.curQuickHangUpIndex = 0;
    for (let i = 0; i < this.quickHangUpCountArray.length; i++) {
      if (energy >= this.quickHangUpCountArray[i] * 5 && this.residueQuickHangUpCounts >= this.quickHangUpCountArray[i]) {
        this.curQuickHangUpIndex = i;
      }
    }
    if (this.curQuickHangUpIndex == 0) {
      this.quickLabel.node.parent.active = false;
    } else {
      this.quickLabel.node.parent.active = true;
    }
    this.quickLabel.string = `×${this.quickHangUpCountArray[this.curQuickHangUpIndex]}`;
    if (this.curQuickHangUpIndex > 1) {
      this.quickSprite1.active = false;
      this.quickSprite2.active = true;
    } else {
      this.quickSprite1.active = true;
      this.quickSprite2.active = false;
    }
    this.quickUseEnergyLabel.string = `×${this.quickHangUpCountArray[this.curQuickHangUpIndex] * 5}`
  }
  showHangUpCounts() {      //巡逻后请调用此函数
    let desc, count, count1;
    if (this.hasDayCount()) {
      this.hangUpCountLabDes.node.parent.active = true;
      desc = '快速点金次数：';
      if (GM.player.monthCardMap.Get(2)?.day > 0) {
        count = '无限';
        this.addWatchADBtn.active = false;
        this.hangUpCountLab2.node.active = false
      } else {
        count = `${this.residueQuickHangUpCounts}`;
        this.SetQuickHangUpCount();
        count1 = `/${excel.Constant_constant[10].Value1}`
        // this.addWatchADBtn.active = true;
        this.hangUpCountLab2.node.active = true
      }
    } else {
      this.hangUpCountLabDes.node.parent.active = false;
      this.setHangUpBtnsState();
      desc = '看广告额外点金次数：';
      count = `${this.residueWatchAdCounts}`;
      count1 = `/${excel.Constant_constant[11].Value1}`;
      this.quickLabel.node.parent.active = false;
    }
    this.hangUpCountLabDes.string = desc
    this.hangUpCountLab1.string = count
    this.hangUpCountLab2.string = count1
    // this.hangUpCountLab.string = desc + count;
  }

  onWatchAD() {
    if (!this.hasWatchAdCount()) {
      return Utils.ShowTip('请明日再来');
    }
    if (sys.Platform.WECHAT_GAME == sys.platform) {
      const wx = window['wx'];
      //wx.
    } else {
      Utils.ShowTip('此平台无广告');
    }
  }

  onQuickHangUp() {
    GM.Network.SendMsg(11401, { num: this.quickHangUpCountArray[this.curQuickHangUpIndex] }, (proto, data: any) => {
      if (data.code == 0) {
        this.runTimeHandler();
        this.showRewardHandler();
        this.showHangUpCounts();
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
      }
      if (data.code == 500) {
        Utils.ShowTip(`体力不足！`);
      }
    }, this);
  }

  onGainReward() {
    if (this._runSec < (this._gainHoursNum * 3600)) {
      Utils.ShowTip('还没有奖励可以领取！');
      return;
    }
    GM.Network.SendMsg(11400, {}, (proto, data: pb.SCRecruit) => {
      if (data.code == 0) {
        this.runTimeHandler();
        this.showRewardHandler();
        this.showHangUpCounts();
        if (data.player?.reward) {
          GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data as any);
        } else {
          Utils.ShowTip('还没有奖励可以领取！');
        }
      } else {
        Utils.ShowTip('还没有奖励可以领取！');
      }
    }, this);
  }

  onAddWatchAd() {
    // Utils.ShowTip('跳转月卡界面');
    GM.UIMgr.Open(UIEnum.UIMonthCard);       //去月卡界面
    GM.UIMgr.Close(this.node);
  }

  hasDayCount() {
    // 购买了月卡或还有次数
    return GM.player.monthCardMap.Get(2)?.day > 0 || GM.player.offlineAwardSystem.offLineBaseInfo.rounds < excel.Constant_constant[10].Value1;
  }

  hasWatchAdCount() {
    return GM.player.offlineAwardSystem.offLineBaseInfo.additional < excel.Constant_constant[11].Value1;
  }

  protected onDestroy(): void {
    this.unschedule(this.updateHangUpTime);
  }

  private _runSec: number = 0;                    //已巡逻的秒数
  private readonly _sceneType: number = 1;        //关卡类型
  private readonly _maxHangupHours: number = 8;   //最长巡逻的小时数
  private readonly _gainHoursNum: number = 1;     //可领取奖励的小时数
  private _requestHours: number;                  //请求奖励的小时数
  private _maxHangUpSec: number;

  get maxHangUpSec() {
    if (!this._maxHangUpSec) {
      this._maxHangUpSec = this._maxHangupHours * 3600;
    }
    return this._maxHangUpSec;
  }

  /**剩余看广告次数 */
  get residueWatchAdCounts() {
    return excel.Constant_constant[11].Value1 - GM.player.offlineAwardSystem.offLineBaseInfo.additional;
  }
  /**剩余快速巡逻次数 */
  get residueQuickHangUpCounts() {
    return excel.Constant_constant[10].Value1 - GM.player.offlineAwardSystem.offLineBaseInfo.rounds;
  }
  /**服务器已巡逻时间 */
  get serverRunSec() {
    let startTime = GM.player.offlineAwardSystem.offLineBaseInfo.startTime ?? 0;
    return Math.floor(Utils.getNowTime() / 1000) - startTime > 0 ? Math.floor(Utils.getNowTime() / 1000) - startTime : 0;
  }
}