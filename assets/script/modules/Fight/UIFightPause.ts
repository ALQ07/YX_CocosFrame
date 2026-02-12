import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar, Slider, Sprite, Toggle, ToggleContainer, UITransform } from 'cc';
import { FightPlayerMgr } from 'db://assets/plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { GAttrLib } from 'db://assets/plugin/GAS/GASGen/GAttrLib';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { Goods } from '../Common/Item/Goods';
import { AbyssDataManager } from '../Experience/AbyssDataManager';
import { UIRoleInvite } from '../Home/UIRoleInvite';
import { LevelType } from './../../../plugin/FightUtils';
const { ccclass, property } = _decorator;

@ccclass('UIFightPause')
export class UIFightPause extends Component {
  private ExitBtn: Node;
  private ContinueBtn: Node;
  private Content: Node;
  private RwardNode: Node;
  private TotalDamageNode: Node;
  private BugNode: Node;
  private SettingNode: Node;
  private BtnGroup: Node;
  private RewardBtn: Node;
  private TotalDamageBtn: Node;
  private BugBtn: Node;
  private SettingBtn: Node;
  private TotalDamageContent: Node[] = [];
  private totalDamagePrimeNode: Node;


  private FightData: any;

  private MusicToggle: Toggle;
  private MusicSlider: Slider;
  private SoundEffectToggle: Toggle;
  private SoundEffectSlider: Slider;
  private RoleEffectToggle: Toggle;
  private RoleEffectSlider: Slider;
  private JumpTextNumSlider: Slider;
  private ImageQualityToggleGroup: ToggleContainer;
  private ImageQualityLowToggle: Toggle;
  private ImageQualityMiddleToggle: Toggle;
  private ImageQualityHighToggle: Toggle;
  private EffectNumSlider: Slider;

  onLoad() {
    this.ExitBtn = this.node.getChildByPath('ExitBtn');
    this.ContinueBtn = this.node.getChildByPath('ContinueBtn');
    this.Content = this.node.getChildByPath('BG');
    this.RwardNode = this.node.getChildByPath('BG/reward');
    this.TotalDamageNode = this.node.getChildByPath('BG/totalDamage');
    this.BugNode = this.node.getChildByPath('BG/bug');
    this.SettingNode = this.node.getChildByPath('BG/setting');
    this.BtnGroup = this.node.getChildByPath('Layout');
    this.RewardBtn = this.node.getChildByPath('Layout/rewardBtn');
    this.TotalDamageBtn = this.node.getChildByPath('Layout/damageBtn');
    this.BugBtn = this.node.getChildByPath('Layout/bugBtn');
    this.SettingBtn = this.node.getChildByPath('Layout/settingBtn');

    this.TotalDamageContent[0] = this.node.getChildByPath('BG/totalDamage/Layout/player1/ScrollView/view/content');
    this.TotalDamageContent[1] = this.node.getChildByPath('BG/totalDamage/Layout-001/player1/ScrollView/view/content');
    this.totalDamagePrimeNode = instantiate(this.TotalDamageContent[0].children[0]);
    this.TotalDamageContent[0].removeAllChildren();
    this.TotalDamageContent[1].removeAllChildren();

    this.FightData = this.node.getComponent(UIComponent).arg.FightData;
    if (!GM.player.checkPoint.nowLv || GM.player.checkPoint.nowLv == excel.Constant_constant[102].Value1) {
      //第一关没通关不允许退出
      this.ExitBtn.active = false;
    }
    this.ExitBtn.on(Button.EventType.CLICK, this.exitBtnClick, this);
    this.ContinueBtn.on(Button.EventType.CLICK, this.continueBtnClick, this);
    this.RewardBtn.on(Button.EventType.CLICK, this.rewardBtnClick, this);
    this.TotalDamageBtn.on(Button.EventType.CLICK, this.totalDamageBtnClick, this);
    this.BugBtn.on(Button.EventType.CLICK, this.bugBtnClick, this);
    this.SettingBtn.on(Button.EventType.CLICK, this.settingBtnClick, this);

  }

  exitBtnClick() {
    const maxhp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
    const hp = FightPlayerMgr.Instance.player1.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
    Fighting.Instance.gameOver(false, hp / maxhp, true);
    GM.UIMgr.Close(this.node);
  }

  continueBtnClick() {
    GM.UIMgr.Close(this.node);
    Fighting.Instance.resume();
  }

  rewardBtnClick() {
    this.BtnGroup.children.forEach((item, index) => {
      item.children[1].active = index == this.RewardBtn.getSiblingIndex();
    })
    this.Content.children.forEach((item, index) => {
      item.active = index == this.RewardBtn.getSiblingIndex();
    })
  }

  totalDamageBtnClick() {
    this.BtnGroup.children.forEach((item, index) => {
      item.children[1].active = index == this.TotalDamageBtn.getSiblingIndex();
    })
    this.Content.children.forEach((item, index) => {
      item.active = index == this.TotalDamageBtn.getSiblingIndex();
    })
  }

  bugBtnClick() {
    this.BtnGroup.children.forEach((item, index) => {
      item.children[1].active = index == this.BugBtn.getSiblingIndex();
    })
    this.Content.children.forEach((item, index) => {
      item.active = index == this.BugBtn.getSiblingIndex();
    })
  }

  settingBtnClick() {
    this.BtnGroup.children.forEach((item, index) => {
      item.children[1].active = index == this.SettingBtn.getSiblingIndex();
    })
    this.Content.children.forEach((item, index) => {
      item.active = index == this.SettingBtn.getSiblingIndex();
    })
  }

  protected start(): void {
    this.updateReward();
    //this.updateTotalDamage();
    this.UpdateDamageUi();
    this.updateSetting();
  }

  updateReward() {
    let content = this.RwardNode.getChildByPath('ScrollView/view/content');
    content.children.forEach(item => item.active = false);
    if (this.FightData.levelType == LevelType.Abyss) {
      this.FightData.reward = this.getAbyssReward();
    }
    if (this.FightData.levelType == LevelType.GuildBoss) {
      this.FightData.reward = this.getGuildBossReward();
    }
    if (this.FightData.levelType == LevelType.ZhongMo) {
      this.FightData.reward = this.getZhongMoReward();
    }
    Object.keys(this.FightData.reward).forEach((key, index) => {
      if (this.FightData.reward[key] == 0) return;
      let item = content.children[index];
      if (!item) {
        item = instantiate(content.children[0]);
        content.addChild(item);
      }
      item.active = true;

      item.getComponent(Goods).init(parseInt(key), { num: this.FightData.reward[key] });
    })
  }

  getAbyssReward() {
    let reward = AbyssDataManager.Instance.getReward();

    let normalRewards: { [key: number]: number } = {};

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
          normalRewards[item.itemId] += item.itemNum as number;
        } else {
          normalRewards[item.itemId] = item.itemNum as number;
        }

      });
    }

    const levelInfo = excel.Scene_Scene[this.FightData.levelId];
    excel.Drop_Drop_BootyID[levelInfo.drop_id].forEach((item) => {
      if (normalRewards[item.ItemID]) {
        normalRewards[item.ItemID] += item.ItemCnt;
      } else {
        normalRewards[item.ItemID] = item.ItemCnt;
      }
    });

    return normalRewards;
  }

  getGuildBossReward() {
    let normalRewards: { [key: number]: number } = {};
    const levelInfo = excel.Scene_Scene[this.FightData.levelId];
    excel.Drop_Drop_BootyID[levelInfo.drop_id].forEach((item) => {
      if (normalRewards[item.ItemID]) {
        normalRewards[item.ItemID] += item.ItemCnt;
      } else {
        normalRewards[item.ItemID] = item.ItemCnt;
      }
    });
    return normalRewards;
  }

  getZhongMoReward() {
    let normalRewards: { [key: number]: number } = {};
    const levelInfo = excel.Scene_Scene[this.FightData.levelId];
    excel.Drop_Drop_BootyID[levelInfo.drop_id].forEach((item) => {
      if (normalRewards[item.ItemID]) {
        normalRewards[item.ItemID] += item.ItemCnt;
      } else {
        normalRewards[item.ItemID] = item.ItemCnt;
      }
    });
    return normalRewards;
  }

  updateTotalDamage() {
    let PlayerLayout = this.TotalDamageNode.getChildByPath('Layout');
    PlayerLayout.children.forEach(item => item.active = false);
    //this.SkillContent.children.forEach(item => item.active = false);
    let allDamage = 0;

    this.FightData.players?.forEach((player, index) => {
      player.skill?.forEach((skill, index) => {
        allDamage += skill.damage;
      })
    })

    this.FightData.players?.forEach((player, index) => {
      let item = PlayerLayout.children[index];
      if (!item) {
        item = instantiate(PlayerLayout.children[0]);
        PlayerLayout.addChild(item);
      }
      item.active = true;
      let nameUp = item.getChildByPath("nameUP").getComponent(Label);
      let nameDown = item.getChildByPath("nameDown").getComponent(Label);
      let icon = item.getChildByPath("headBg/head").getComponent(Sprite);
      Utils.setSpriteFrame(icon, player.info.icon)
      nameUp.string = player.info.name;
      nameDown.string = player.info.name;
      if (UIRoleInvite._instance && UIRoleInvite._instance.friendInfo) {
        this.TotalDamageNode.getChildByPath("Layout-001/player1/nameUp").getComponent(Label).string = UIRoleInvite._instance.friendInfo.fName;
        this.TotalDamageNode.getChildByPath("Layout-001/player1/nameDown").getComponent(Label).string = UIRoleInvite._instance.friendInfo.fName;
      }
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
        progress.progress = skill.damage / allDamage;
        progressDamage.string = `${(progress.progress * 100).toFixed(2)}%`;
        damageNum.string = `${Utils.formatNumberWithUnitResult(skill.damage)}`;
      })
    })
  }
  UpdateDamageUi() {
    let totalDamage = Fighting.Instance.getTotalDamage();
    for (let j = 0; j < totalDamage.length; ++j) {
      if (UIRoleInvite._instance.isHourseOwner) {

      }
      let map: { [key: number]: number } = totalDamage[j];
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
        this.TotalDamageNode.getChildByPath('Layout-001').active = true;
      }
      for (let i = 0; i < damage.length; i++) {
        let damageNode: Node = this.TotalDamageContent[j].children[i];
        if (!damageNode) {
          damageNode = instantiate(this.totalDamagePrimeNode);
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
    let nameUp = this.TotalDamageNode.getChildByPath("Layout/player1/nameUp").getComponent(Label)
    let nameDown = this.TotalDamageNode.getChildByPath("Layout-001/player1/nameDown").getComponent(Label);
    let nameUp2 = this.TotalDamageNode.getChildByPath("Layout-001/player1/nameUp").getComponent(Label);
    let nameDown2 = this.TotalDamageNode.getChildByPath("Layout-001/player1/nameDown").getComponent(Label);
    if (totalDamage.length >= 2) {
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
  updateSetting() {
    this.MusicToggle = this.SettingNode.getChildByPath('SettingList/List1/Toggle').getComponent(Toggle);
    this.MusicSlider = this.SettingNode.getChildByPath('SettingList/List1/Slider').getComponent(Slider);
    this.SoundEffectToggle = this.SettingNode.getChildByPath('SettingList/List2/Toggle').getComponent(Toggle);
    this.SoundEffectSlider = this.SettingNode.getChildByPath('SettingList/List2/Slider').getComponent(Slider);
    this.RoleEffectToggle = this.SettingNode.getChildByPath('SettingList/List3/Toggle').getComponent(Toggle);
    // this.RoleEffectSlider = this.SettingNode.getChildByPath('SettingList/List3/Slider').getComponent(Slider);
    // this.JumpTextNumSlider = this.SettingNode.getChildByPath('SettingList/List4/Slider').getComponent(Slider);
    // this.ImageQualityToggleGroup = this.SettingNode.getChildByPath('SettingList/List5/ToggleGroup').getComponent(ToggleContainer);
    // this.ImageQualityLowToggle = this.SettingNode.getChildByPath('SettingList/List5/ToggleGroup/Toggle').getComponent(Toggle);
    // this.ImageQualityMiddleToggle = this.SettingNode.getChildByPath('SettingList/List5/ToggleGroup/Toggle-001').getComponent(Toggle);
    // this.ImageQualityHighToggle = this.SettingNode.getChildByPath('SettingList/List5/ToggleGroup/Toggle-002').getComponent(Toggle);
    // this.EffectNumSlider = this.SettingNode.getChildByPath('SettingList/List6/Slider').getComponent(Slider);

    this.MusicToggle.isChecked = Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString());
    this.MusicSlider.progress = Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString());
    this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = !this.MusicToggle.isChecked;
    this.MusicSlider.node.children[0].getComponent(UITransform).width = this.MusicSlider.node.getComponent(UITransform).width * this.MusicSlider.progress;
    //  this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = this.MusicToggle.isChecked;
    this.SoundEffectToggle.isChecked = Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString());
    this.SoundEffectSlider.progress = Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString());
    this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = !this.SoundEffectToggle.isChecked;
    // this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = this.SoundEffectToggle.isChecked;
    this.SoundEffectSlider.node.children[0].getComponent(UITransform).width = this.SoundEffectSlider.node.getComponent(UITransform).width * this.SoundEffectSlider.progress;
    this.RoleEffectToggle.isChecked = Utils.getLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString());
    // this.RoleEffectSlider.progress = Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString());
    // this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = this.RoleEffectToggle.isChecked;
    // this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = this.RoleEffectToggle.isChecked;
    // this.RoleEffectSlider.node.children[0].getComponent(Sprite).fillRange = this.RoleEffectSlider.progress;
    // this.JumpTextNumSlider.progress = Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString());
    // this.JumpTextNumSlider.node.children[0].getComponent(Sprite).fillRange = this.JumpTextNumSlider.progress;

    // this.ImageQualityLowToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? false : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 0;
    // this.ImageQualityMiddleToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 1;
    // this.ImageQualityHighToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? false : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 2;
    // this.EffectNumSlider.progress = Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString());
    // this.EffectNumSlider.node.children[0].getComponent(Sprite).fillRange = this.EffectNumSlider.progress;

    this.MusicToggle.node.on('toggle', this.musicToggle, this);
    this.MusicSlider.node.on('slide', this.musicSlider, this);
    this.SoundEffectToggle.node.on('toggle', this.soundEffectToggle, this);
    this.SoundEffectSlider.node.on('slide', this.soundEffectSlider, this);
    this.RoleEffectToggle.node.on('toggle', this.roleEffectToggle, this);
    // this.RoleEffectSlider.node.on('slide', this.roleEffectSlider, this);
    // this.JumpTextNumSlider.node.on('slide', this.jumpTextNumSlider, this);
    // this.ImageQualityLowToggle.node.on('toggle', this.imageQualityLowToggle, this);
    // this.ImageQualityMiddleToggle.node.on('toggle', this.imageQualityMiddleToggle, this);
    // this.ImageQualityHighToggle.node.on('toggle', this.imageQualityHighToggle, this);
    // this.EffectNumSlider.node.on('slide', this.effectNumSlider, this);
  }

  musicToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
    if (toggle.isChecked) {
      GM.AudioMgr.setBgmVolume(this.MusicSlider.progress);
      this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = false;
      // this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = false;
    } else {
      GM.AudioMgr.setBgmVolume(0);
      this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = true;
      // this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = true;
    }
  }

  musicSlider(slider: Slider) {
    Utils.setLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString(), slider.progress);
    this.MusicSlider.node.children[0].getComponent(UITransform).width = slider.node.getComponent(UITransform).width * slider.progress;
  }

  soundEffectToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
    if (toggle.isChecked) {
      GM.AudioMgr.setEffectVolume(this.SoundEffectSlider.progress);
      this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = false;
      this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = false;
    }
    else {
      GM.AudioMgr.setEffectVolume(0);
      this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = true;
      this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = true;
    }
  }

  soundEffectSlider(slider: Slider) {
    Utils.setLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString(), slider.progress);
    this.SoundEffectSlider.node.children[0].getComponent(UITransform).width = slider.node.getComponent(UITransform).width * slider.progress;
  }

  roleEffectToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
    if (toggle.isChecked) {
      //GM.AudioMgr.setRoleEffectVolume(this.RoleEffectSlider.progress);
      this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = false;
      this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = false;
    }
    else {
      //GM.AudioMgr.setRoleEffectVolume(0);
      this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = true;
      this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = true;
    }
  }

  // roleEffectSlider(slider: Slider) {
  //     Utils.setLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString(), slider.progress);
  //     this.RoleEffectSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
  // }

  // jumpTextNumSlider(slider: Slider) {
  //     Utils.setLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString(), slider.progress);
  //     this.JumpTextNumSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
  // }

  // imageQualityLowToggle(toggle: Toggle) {
  //     if (toggle.isChecked) {
  //         Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 0);
  //     }
  // }

  // imageQualityMiddleToggle(toggle: Toggle) {
  //     if (toggle.isChecked) {
  //         Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 1);
  //     }
  // }

  // imageQualityHighToggle(toggle: Toggle) {
  //     if (toggle.isChecked) {
  //         Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 2);
  //     }
  // }

  invitationVibrationToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('InvitationVibrationToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
  }

  friendInvitationToggle(toggle: Toggle) {
    Utils.setLocalDataByUid('FriendInvitationToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
  }

  // effectNumSlider(slider: Slider) {
  //     Utils.setLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString(), slider.progress);
  //     this.EffectNumSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
  // }
}