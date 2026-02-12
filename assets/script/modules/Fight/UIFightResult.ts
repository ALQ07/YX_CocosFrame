import { _decorator, Button, Component, instantiate, Label, Layout, Node, ProgressBar, Sprite, Tween, tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_PlayerInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_PlayerInfo';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { IGemTip } from '../Equipment/UIGemDetailsTip';
import { UIHome } from '../Home/UIHome';
import { UIRoleInvite } from '../Home/UIRoleInvite';
import { LevelType } from './../../../plugin/FightUtils';
const { ccclass, property } = _decorator;

export interface PlayerInfo {
  info: PB_t_PlayerInfo,
  skill: any
}

@ccclass('UIFightResult')
export class UIFightResult extends Component {
  private CloseBtn: Node;
  private Win: Node;
  private WinPerfect: Node;
  private Lose: Node;
  private blood: Label;
  private RewardNode: Node;
  private RewardContent: Node;
  private TotalDamage: Node;
  private TotalDamageContent: Node[] = [];
  private TotalDamageNode: Node;
  private PlayerLayout: Node;
  private HeadIcon: Sprite;
  private PlayerNameUp: Label;
  private PlayerNameDown: Label;
  private SkillContent: Node;
  private RewardBtn: Node;
  private DamageBtn: Node;
  private adBtn: Node;
  private adLabel: Label;
  private adStr: string;
  private goodNode: Node;
  private residue: number;
  private winDes1: Label;
  private winDes2: Label;
  // private CurLv: Label;
  // private ExpNum: Label;
  // private GetExpNum: Label;
  // private LevelProgress: ProgressBar;
  private FightData: any;
  // private pageQueue: any = null;
  private count: number = 0;


  protected onLoad(): void {
    this.CloseBtn = this.node.getChildByPath("BtnGroup/Close");
    this.Win = this.node.getChildByPath("title/win");
    this.WinPerfect = this.node.getChildByPath("title/winPerfect");
    this.Lose = this.node.getChildByPath("title/lose");
    this.blood = this.node.getChildByPath('BG/state').getComponent(Label);
    this.RewardNode = this.node.getChildByPath("BG/reward");
    this.RewardContent = this.RewardNode.getChildByPath("ScrollView/view/content");
    this.goodNode = instantiate(this.RewardContent.children[0]);
    this.TotalDamage = this.node.getChildByPath("BG/totalDamage");
    this.TotalDamageContent[0] = this.TotalDamage.getChildByPath('Layout/player1/ScrollView/view/content');
    this.TotalDamageContent[1] = this.TotalDamage.getChildByPath('Layout-001/player1/ScrollView/view/content');
    this.TotalDamageNode = instantiate(this.TotalDamageContent[0].children[0]);
    this.TotalDamageContent[0].removeAllChildren();
    this.TotalDamageContent[1].removeAllChildren();
    this.PlayerLayout = this.TotalDamage.getChildByPath("Layout");
    this.HeadIcon = this.TotalDamage.getChildByPath("Layout/player1/headBg/head").getComponent(Sprite);
    this.PlayerNameUp = this.TotalDamage.getChildByPath("Layout/player1/nameUp").getComponent(Label);
    this.PlayerNameDown = this.TotalDamage.getChildByPath("Layout/player1/nameDown").getComponent(Label);
    this.SkillContent = this.TotalDamage.getChildByPath("Layout/player1/ScrollView/view/content");
    this.RewardBtn = this.node.getChildByPath("BG/rewardBtn");
    this.DamageBtn = this.node.getChildByPath("BG/damageBtn");
    this.adBtn = this.node.getChildByPath("BtnGroup/AD");
    this.adLabel = this.adBtn.getChildByName("times").getComponent(Label);
    this.winDes1 = this.node.getChildByPath("title/win/fazhenblood").getComponent(Label);
    this.winDes2 = this.node.getChildByPath("title/winPerfect/doubingnum").getComponent(Label);
    this.residue = excel.Constant_constant[69].Value1;
    this.adStr = "今日剩余次数%d/" + this.residue.toString();
    let residue: number = 3;
    if (GM.player.adSystem.adMap) {
      residue = this.residue - (GM.player.adSystem.adMap[6] ? GM.player.adSystem.adMap[6].num : 0);
    }
    this.adLabel.string = this.adStr.replace("%d", residue.toString());
    // this.CurLv = this.node.getChildByPath("LevelProgressBar/Level").getComponent(Label);
    // this.ExpNum = this.node.getChildByPath("LevelProgressBar/ExpNum").getComponent(Label);
    // this.GetExpNum = this.node.getChildByPath("LevelProgressBar/Sprite/num").getComponent(Label);
    // this.LevelProgress = this.node.getChildByPath("LevelProgressBar").getComponent(ProgressBar);

    this.FightData = this.node.getComponent(UIComponent).arg;
    if (this.FightData.progress == 0) {
      GM.AudioMgr.playOneShot(`SoundRes/UI/结算失败`); //播放音效
    } else {
      GM.AudioMgr.playOneShot(`SoundRes/UI/结算胜利`); //播放音效
    }
    this.CloseBtn.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Close(this.node);
    })

    this.RewardBtn.on(Button.EventType.CLICK, () => {
      this.RewardBtn.children[1].active = true;
      this.DamageBtn.children[1].active = false;
      this.RewardNode.active = true;
      this.TotalDamage.active = false;
    })

    this.DamageBtn.on(Button.EventType.CLICK, () => {
      this.RewardBtn.children[1].active = false;
      this.DamageBtn.children[1].active = true;
      this.RewardNode.active = false;
      this.TotalDamage.active = true;
    })
    if (this.residue <= (GM.player.adSystem.adMap[6] ? GM.player.adSystem.adMap[6].num : 0)) {
      //没次数
      this.adBtn.getComponent(Button).interactable = false;
      this.adBtn.getComponent(Sprite).grayscale = true;
    }
    this.adBtn.on(Button.EventType.CLICK, () => {
      // if (this.residue <= (GM.player.adSystem.adMap[6] ? GM.player.adSystem.adMap[6].num : 0)) {
      //     //没次数
      //     this.adBtn.getComponent(Button).interactable = false;
      //     this.adBtn.getComponent(Sprite).grayscale = true;
      // }
      this.DoubleReward();
    })

    // GM.EventMgr.Listen(['player.playerInfo.level'], (proto, data: any) => {
    //     let beforeLv: number = Number(data.old);
    //     let afterLv: number = Number(data.new);
    //     this.pageQueue = this.openPlayerLVUp.bind(this, beforeLv, afterLv);
    // }, this)
  }

  protected start(): void {
    this.updateUI();
    this.UpdateDamageUi();

  }

  protected onDestroy(): void {
    // this.pageQueue && this.pageQueue();
    let fn = GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).lvUpPageQueue;
    fn && fn();
  }

  // openPlayerLVUp(beforeLv: number, afterLv: number) {
  //     let functionRow: excel.IFuction_functionRow[] = [];
  //     Object.values(excel.Fuction_function).forEach((item) => {
  //         if (item.condition[0] == 1) {
  //             if (item.condition_num[0] > beforeLv && item.condition_num[0] <= afterLv) {
  //                 functionRow.push(item);
  //             }
  //         }
  //     })
  //     if (!functionRow.length) {
  //         //没有功能开放
  //         GM.UIMgr.Open(UIEnum.UIPlayerLevelUP, { beforeLv: beforeLv, afterLv: afterLv, onclose: () => { } } as UIPlayerLevelUpUIArg);
  //         return;
  //     }
  //     GM.UIMgr.Open(UIEnum.UIPlayerFuctionUnlock, {
  //         functionRow: functionRow, onClose: () => {
  //             GM.UIMgr.Open(UIEnum.UIPlayerLevelUP, { beforeLv: beforeLv, afterLv: afterLv, onclose: () => { } } as UIPlayerLevelUpUIArg);
  //         }
  //     } as UIPlayerFuctionUnlockUIarg)

  //     GM.UIMgr.Open(UIEnum.UIPlayerLevelUP, { beforeLv: beforeLv, afterLv: afterLv, onclose: () => { } } as UIPlayerLevelUpUIArg);
  // }

  UpdateDamageUi() {
    for (let j = 0; j < this.FightData.totalDamage.length; ++j) {
      let map: { [key: number]: number } = this.FightData.totalDamage[j];
      let damage: { damage: number, skillId: number }[] = []
      let allDamage: number = 0;
      Object.entries(map).forEach(([key, value]) => {
        damage.push({ damage: value, skillId: Number(key) });
        allDamage += value;
      })
      damage.sort((a, b) => {
        return b.damage - a.damage;
      })
      if (j == 1) {
        this.TotalDamage.getChildByPath('Layout-001').active = true;
      }
      for (let i = 0; i < damage.length; i++) {
        let damageNode: Node = this.TotalDamageContent[j].children[i];
        if (!damageNode) {
          damageNode = instantiate(this.TotalDamageNode);
          this.TotalDamageContent[j].addChild(damageNode);
        }
        if (damage[i].skillId == 0) {
          //其他伤害
          damageNode.getChildByName('name').getComponent(Label).string = "其他伤害"
          damageNode.getChildByPath('ProgressBar/num').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
          let percent: number = damage[i].damage / allDamage;
          damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = percent;
          percent *= 100;
          damageNode.getChildByName('num').getComponent(Label).string = percent.toFixed(2) + '%';
          continue;
        }
        let coreRow: excel.ICore_CoreRow = excel.Core_Core[damage[i].skillId];
        damageNode.getChildByName('name').getComponent(Label).string = coreRow.Name;
        let icon1: Sprite = damageNode.getChildByName('icon').getComponent(Sprite);
        let icon2: Sprite = damageNode.getChildByPath('icon2/sptite').getComponent(Sprite);
        if (coreRow.IsCore != 2) {
          //核心     
          icon1.node.active = true;
          icon2.node.parent.active = false;
          Utils.setSpriteFrame(icon1, coreRow.Res, SpriteType.coreIcon);
        } else {
          icon1.node.active = false;
          icon2.node.parent.active = true;
          Utils.setSpriteFrame(icon2, coreRow.Res, SpriteType.coreIcon);
        }

        //  Utils.setSpriteFrame(damageNode.getChildByName('icon').getComponent(Sprite), coreRow.Res, SpriteType.coreIcon);
        damageNode.getChildByPath('ProgressBar/num').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
        let percent: number = damage[i].damage / allDamage;
        damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = percent;
        percent *= 100;
        damageNode.getChildByName('num').getComponent(Label).string = percent.toFixed(2) + '%';
      }
    }
    let nameUp = this.TotalDamage.getChildByPath("Layout/player1/nameUp").getComponent(Label)
    let nameDown = this.TotalDamage.getChildByPath("Layout-001/player1/nameDown").getComponent(Label);
    let nameUp2 = this.TotalDamage.getChildByPath("Layout-001/player1/nameUp").getComponent(Label);
    let nameDown2 = this.TotalDamage.getChildByPath("Layout-001/player1/nameDown").getComponent(Label);
    if (this.FightData.totalDamage.length >= 2) {
      if (UIRoleInvite._instance.isHourseOwner) {
        nameUp.string = GM.player.playerInfo.name;
        nameDown.string = GM.player.playerInfo.name;
        nameUp2.string = UIRoleInvite._instance.friendInfo.fName;
        nameDown2.string = UIRoleInvite._instance.friendInfo.fName;
      } else {
        nameUp.string = UIRoleInvite._instance.friendInfo.fName;
        nameDown.string = UIRoleInvite._instance.friendInfo.fName;
        nameUp2.string = GM.player.playerInfo.name;
        nameDown2.string = GM.player.playerInfo.name;
      }
    } else {
      nameUp.string = GM.player.playerInfo.name;
      nameDown.string = GM.player.playerInfo.name;
    }
  }

  updateUI() {
    let die = this.FightData.deadSoldiers//SolidierMgr.Instance.deadSoliers

    this.Lose.active = this.FightData.progress == 0;
    if (!this.Lose.active) {
      this.WinPerfect.active = die < 5;
      this.winDes2.string = this.winDes2.string.replace('d%', die.toString());
      this.Win.active = this.FightData.progress > 0 && this.FightData.progress <= 1 && die >= 5;
      if (die >= 5 && this.FightData.progress == 1) {
        this.winDes1.string = this.winDes2.string.replace('d%', die.toString());
      } else {
        this.winDes1.string = this.winDes1.string.replace('d%', Math.floor((this.FightData.progress * 100)) + '%');
      }
    }
    if (this.Lose.active) {
      // this.blood.node.active = false;
    } else {
      // this.blood.string = this.blood.string.replace('%d', Math.trunc(this.FightData.progress * 100).toString() + '%');
    }
    if (die < 5) {
      // this.blood.string = '豆兵死亡<5';
    }
    //  this.PlayerNameUp.string = GM.player.playerInfo.name;
    // this.PlayerNameDown.string = GM.player.playerInfo.name;
    Utils.setSpriteFrame(this.HeadIcon, GM.player.playerInfo.icon);
    // this.TotalDamage.getChildByPath("Layout-001/player1/headBg/head").getComponent(Sprite);
    // if (UIRoleInvite._instance && UIRoleInvite._instance.friendInfo) {
    //     this.TotalDamage.getChildByPath("Layout-001/player1/nameUp").getComponent(Label).string = UIRoleInvite._instance.friendInfo.fName;
    //     this.TotalDamage.getChildByPath("Layout-001/player1/nameDown").getComponent(Label).string = UIRoleInvite._instance.friendInfo.fName;
    // }
    if (this.node.getComponent(UIComponent).arg.levelType == LevelType.Abyss) {
      this.showReward(this.FightData.reward);
      this.adBtn.active = false;
      this.Win.active = false;
      this.Lose.active = false;
      this.WinPerfect.active = false;
      this.node.getChildByPath("title/end").active = true;
    } else {
      this.showReward([this.FightData.reward]);
    }

    if (this.node.getComponent(UIComponent).arg.levelType == LevelType.Global) {
      this.adBtn.active = false;
    }


    this.PlayerLayout.children.forEach(item => item.active = false);
    //this.SkillContent.children.forEach(item => item.active = false);
    let allDamage = 0;

    this.FightData.players?.forEach((player, index) => {
      player.skill?.forEach((skill, index) => {
        allDamage += skill.damage;
      })
    })

    this.FightData.players?.forEach((player, index) => {
      let item = this.PlayerLayout.children[index];
      if (!item) {
        item = instantiate(this.PlayerLayout.children[0]);
        this.PlayerLayout.addChild(item);
      }
      item.active = true;

      let nameUp = item.getChildByPath("nameUp").getComponent(Label);
      let nameDown = item.getChildByPath("nameDown").getComponent(Label);
      let icon = item.getChildByPath("headBg/head").getComponent(Sprite);
      Utils.setSpriteFrame(icon, player.info.icon)
      nameUp.string = player.info.name;
      nameDown.string = player.info.name;

      let SkillContent = item.getChildByPath('ScrollView/view/content');
      SkillContent.children.forEach(item => item.active = false);
      player.skill?.forEach((skill, index) => {
        let temp = SkillContent.children[index];
        if (!temp) {
          temp = instantiate(SkillContent.children[0]);
          SkillContent.addChild(temp);
        }
        temp.active = true;

        let name = temp.getChildByPath("name").getComponent(Label);
        let icon = temp.getChildByPath("icon").getComponent(Sprite);
        let progress = temp.getChildByPath("ProgressBar").getComponent(ProgressBar);
        let damageNum = temp.getChildByPath("ProgressBar/num").getComponent(Label);
        let progressDamage = temp.getChildByPath("num").getComponent(Label);

        let coreConfig = excel.Core_Core[skill.id];
        name.string = coreConfig.Name;
        Utils.setSpriteFrame(icon, coreConfig.Res);
        progress.progress = skill.damage / allDamage;
        progressDamage.string = `${(progress.progress * 100).toFixed(2)}%`;
        damageNum.string = `${Utils.formatNumberWithUnitResult(skill.damage)}`;
      })
    })

    // this.FightData.skill?.forEach((skill, index) => {
    //     allDamage += skill.damage;
    // })
    // this.FightData.skill?.forEach((skill, index) => {
    //     let temp = this.SkillContent.children[index];
    //     if (!temp) {
    //         temp = instantiate(this.SkillContent.children[0]);
    //         this.SkillContent.addChild(temp);
    //     }
    //     temp.active = true;

    //     let name = temp.getChildByPath("name").getComponent(Label);
    //     let icon = temp.getChildByPath("icon").getComponent(Sprite);
    //     let progress = temp.getChildByPath("ProgressBar").getComponent(ProgressBar);
    //     let damageNum = temp.getChildByPath("ProgressBar/num").getComponent(Label);
    //     let progressDamage = temp.getChildByPath("num").getComponent(Label);

    //     let coreConfig = excel.Core_Core[skill.id];
    //     name.string = coreConfig.Name;
    //     Utils.setSpriteFrame(icon, coreConfig.Res);
    //     progress.progress = skill.damage / allDamage;
    //     progressDamage.string = `${(progress.progress * 100).toFixed(2)}%`;
    //     damageNum.string = `${Utils.formatNumberWithUnitResult(skill.damage)}`;
    // })

    // let level = GM.player.playerInfo.level;
    // let levelConfig = excel.LevelExp_levelExp[level];
    // if (!levelConfig.role_exp) {
    //     this.LevelProgress.progress = 1;
    //     this.ExpNum.node.active = false;
    //     this.GetExpNum.node.parent.active = false;
    // } else {
    //     this.LevelProgress.progress = GM.player.playerInfo.Exp / levelConfig.role_exp;
    //     this.ExpNum.string = `${GM.player.playerInfo.Exp}/${levelConfig.role_exp}`;
    //     this.GetExpNum.string = `+${this.FightData.exp}`;
    // }
    // this.CurLv.string = `Lv.${level}`;
  }



  //显示奖励
  public showReward(reward: pb.IRewards[]) {
    let normalRewards: { [key: number]: number } = {};
    let goldRewards: number[] = [];
    this.RewardContent.removeAllChildren();
    if (!reward && !reward.length) {
      return;
    }
    for (let i = 0; i < reward.length; i++) {
      reward[i].normal.forEach((item) => {
        if (item.itemNum == 0) {
          //不显示
          return;
        }
        if (normalRewards[item.itemId]) {
          if (item.itemId == 1002) {
            //金币分开
            goldRewards.push(item.itemNum as number);
          } else {
            normalRewards[item.itemId] += item.itemNum as number;
          }
        } else {
          normalRewards[item.itemId] = item.itemNum as number;
        }
      });
    }

    Object.keys(normalRewards).forEach(key => {
      let temp = this.RewardContent.children[this.count++];
      if (!temp) {
        temp = instantiate(this.goodNode);
        this.RewardContent.addChild(temp);
      }
      temp.active = false;
      temp.getComponent(Goods).init(parseInt(key), { num: normalRewards[key] });
    })
    for (let i = 0; i < goldRewards.length; i++) {
      let temp = this.RewardContent.children[this.count++];
      if (!temp) {
        temp = instantiate(this.goodNode);
        this.RewardContent.addChild(temp);
      }
      temp.active = false;
      temp.getComponent(Goods).init(1002, { num: goldRewards[i] });
    }
    for (let i = 0; i < reward.length; i++) {
      reward[i].gem.forEach(item => {
        let temp = this.RewardContent.children[this.count++];
        if (!temp) {
          temp = instantiate(this.goodNode);
          this.RewardContent.addChild(temp);
        }
        temp.active = false;
        let info = item;
        let goodId = info.qualityId;
        let data: IGemTip = { goodId: goodId, num: 1, gemId: info.gemId, position: info.position }

        temp.getComponent(Goods).init(goodId, {
          num: item.num as number, gemPos: info.position, onClick: () => {
            GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
          }
        });
      })
    }
    for (let i = 0; i < reward.length; i++) {
      reward[i].equip.forEach(one => {
        let temp = this.RewardContent.children[this.count++];
        if (!temp) {
          temp = instantiate(this.goodNode);
          this.RewardContent.addChild(temp);
        }
        temp.active = false;
        let info = one;
        const item = excel.Equip_Equip[info.posStage];
        temp.getComponent(Goods).initEquip(+info.uniteId, {
          num: 1,
          stage: item.stage,
          onClick: () => {
            GM.UIMgr.Open(UIEnum.UIEquipmentDetailsSelf, { uuid: info.uniteId, data: info } as any);
          }
        });

      })
    }
    for (let i = 0; i < reward.length; i++) {
      reward[i].chip.forEach(one => {
        let temp = this.RewardContent.children[this.count++];
        if (!temp) {
          temp = instantiate(this.goodNode);
          this.RewardContent.addChild(temp);
        }
        temp.active = false;
        let info = one
        temp.getComponent(Goods).init(info.csvId, {
          num: false,
          level: info.lv,
          onClick: () => {
            GM.UIMgr.Open(UIEnum.UIMechaChipOne, { mechaId: 0, chipUid: info.uniteId, type: 0 } as any);
          }
        });
      })
    }
    this.playerAnim(0);
    this.RewardContent.parent.once(Node.EventType.TOUCH_END, () => {
      this.stopAnim();
    })
  }

  playerAnim(index: number) {
    if (index < this.count) {
      tween(this).delay(0.2).call(() => {
        this.RewardContent.children[index].active = true;
        const layout = this.RewardContent.getComponent(Layout);
        if (index < 5) {
          layout.type = Layout.Type.HORIZONTAL;
        } else {
          layout.type = Layout.Type.GRID;
        }
        this.playerAnim(index + 1);
      }).start();
    }
  }

  stopAnim() {
    Tween.stopAllByTarget(this);
    this.RewardContent.children.forEach((item, index) => {
      item.active = index < this.count;
      const layout = this.RewardContent.getComponent(Layout);
      if (index < 5) {
        layout.type = Layout.Type.HORIZONTAL;
      } else {
        layout.type = Layout.Type.GRID;
      }
      layout.updateLayout();
    });
  }

  DoubleReward(): void {
    let adId = 6;
    if (this.node.getComponent(UIComponent).arg.levelType == LevelType.Abyss) {
      adId = 7;
    }

    GM.Network.SendMsg(12000, ({ adId: adId, adUnId: 0, isComplete: 1, value: this.FightData.stageId }), (proto, date: any) => {
      let reward = date.player.reward;
      this.showReward([this.FightData.reward, reward]);
      let residue: number = 3;
      if (GM.player.adSystem.adMap) {
        residue = this.residue - (GM.player.adSystem.adMap[6] ? GM.player.adSystem.adMap[6].num : 0);
      }
      this.adLabel.string = this.adStr.replace("%d", residue.toString());
      this.adBtn.getComponent(Button).interactable = false;
      this.adBtn.getComponent(Sprite).grayscale = true;
    }, this)
  }
}