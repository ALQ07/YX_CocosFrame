import { _decorator, Animation, Button, Component, Label, math, Node, ProgressBar, RichText, Sprite } from 'cc';
import { LevelType } from 'db://assets/plugin/FightUtils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { FightPlayerMgr } from '../../../plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { GAttrLib } from '../../../plugin/GAS/GASGen/GAttrLib';
import { SkillSlots } from './SkillSlots';
const { ccclass, property } = _decorator;

/**
 * RandomTypeEnum-随机事件枚举表
 */
export enum CommandCardRandomType {
  NEW1 = 1,
  NEW2 = 2,
  NEW3 = 4,
  OLDX1 = 8,
  OLDX2 = 16,
  OLDX3 = 32,
  OLDY1 = 64,
  OLDY2 = 128,
  OLDZ1 = 256,


  TYPE1 = NEW1 | OLDX1 | OLDX2,
  TYPE2 = NEW1 | OLDX1 | OLDY1,
  TYPE3 = NEW1 | NEW2 | OLDX1,
  TYPE4 = NEW1 | NEW2 | NEW3,
  TYPE5 = OLDX1 | OLDY1 | OLDZ1,
  TYPE6 = OLDX1 | OLDX2 | OLDY1,
  TYPE7 = OLDX1 | OLDX2 | OLDX3,
}

export enum RandomTypeToNumber {
  TYPE1 = 1,
  TYPE2,
  TYPE3,
  TYPE4,
  TYPE5,
  TYPE6,
  TYPE7,
}

@ccclass('UIChooseOneOfThree')
export class UIChooseOneOfThree extends Component {
  @property(Node)
  private TransLateBtn: Node;
  @property(Label)
  private TransLateNum: Label;
  @property(Node)
  private CardList: Node;
  @property(Node)
  private RefreshBtn: Node;
  @property(Label)
  private HPNum: Label;
  @property(Label)
  private huDunText: Label;
  @property(ProgressBar)
  private HpProgress: ProgressBar;
  @property(Node)
  private unitSkill: Node;
  @property(Label)
  private countDown: Label;

  private Skills: { [key: number]: SkillSlots };//这里是战斗页面传入进来的所有技能信息
  private actionCardDropTab: { [key: number]: excel.IActionCard_ActionCardDropRow[] } = {}//选项卡权重表集合
  private choseCards: number[] = [] //已经选择过的选项卡数组
  private availableDrop: number[] = []
  private newID: number = 0
  private oldPass: excel.IActionCard_ActionCardDropRow[][] = []
  private skills: number[] = []
  private choseGroupID: number[] = []
  private refreshCount = 0;
  private maxRefreshTimes = 1;
  private curDrops: excel.IActionCard_ActionCardCMDropRow[]
  private TypeID: number = 10001;//默认奖池是普通奖池
  private curLV: string;
  private nextLV: string;
  private adTitle_format: string;
  private maxTranslateNum: number = 2;
  private choseCallback: (() => void)[];
  private sceneType: number = 1;

  protected onLoad(): void {
    this.Skills = this.node.getComponent(UIComponent).arg.skills;//所有的技能数据
    this.choseCards = this.node.getComponent(UIComponent).arg.choseCards;//当前游戏选择的所有选项卡ID
    this.TypeID = this.node.getComponent(UIComponent).arg.TypeID;//当前奖池ID
    this.sceneType = this.node.getComponent(UIComponent).arg.sceneType;
    this.adTitle_format = this.RefreshBtn.getChildByPath('Label-001').getComponent(Label).string;
    this.updateReFlushBtn();
    this.RefreshBtn.on(Button.EventType.CLICK, () => {
      Fighting.Instance.skillCardReflushNum--;
      this.updateReFlushBtn();
      this.RefreshCard();
      //Game.EventManager.Emit(EventList.PLAYER_REFRESH_ABILITY_CARD)
    }, this);

    this.updateTransLateNum();
    if (excel.Constant_constant[77].Value1 <= GM.player.spearTrainingList[0]) {
      this.TransLateBtn.on(Button.EventType.CLICK, () => {
        Fighting.Instance.transLateNum += 1;
        this.updateTransLateNum();
        GM.UIMgr.Close(this.node);
        Fighting.Instance.fightUI?.openUnitChoose(true);
      });
    } else {
      this.TransLateBtn.active = false;
    }
    //将所有相同类型的选项卡放在一起
    Object.values(excel.ActionCard_ActionCardDrop).forEach(config => {
      if (!this.actionCardDropTab[config.ActionCardTemplate]) {
        this.actionCardDropTab[config.ActionCardTemplate] = []
      }
      this.actionCardDropTab[config.ActionCardTemplate].push(config)
    });

    //筛选出当前奖池的所有选项卡
    this.curDrops = Object.values(excel.ActionCard_ActionCardCMDrop).filter(config => config.ACDropGroup === this.TypeID)
  }

  protected start(): void {
    this.CardList.active = false;
    this.refreshCount = 0;
    this.RefreshCard();
    this.showExtraInfo();
    this.scheduleOnce(() => {
      this.CardList.active = true;
      this.playOpenAnimation();
    }, 0.3);
    if (this.sceneType == LevelType.Hard || this.sceneType == LevelType.Global) {
      //精英
      this.node.getChildByPath("title").active = false;
      this.TransLateBtn.active = false;
      this.RefreshBtn.active = false;
      this.countDown.node.parent.active = true;
    }
  }
  private playOpenAnimation() {
    this.CardList.getComponent(Animation).play();
  }

  updateReFlushBtn() {
    this.RefreshBtn.getChildByPath('Label-001').getComponent(Label).string = this.adTitle_format.replace('%d', Fighting.Instance.skillCardReflushNum.toString()).replace('%d', this.maxRefreshTimes.toString());
    this.RefreshBtn.active = Fighting.Instance.skillCardReflushNum > 0;
  }

  private updateTransLateNum() {
    this.TransLateBtn.active = Fighting.Instance.levelType === LevelType.Normal && Fighting.Instance.transLateNum < this.maxTranslateNum;
    this.TransLateNum.string = `${this.maxTranslateNum - Fighting.Instance.transLateNum}/${this.maxTranslateNum}`;
  }

  private RefreshCard() {
    let skillNum = Object.keys(this.Skills).length
    let isFull = skillNum >= 5 ? 1 : 0;//判断技能是否已经满了，因为这里是子弹技能+4个自选技能所以是五个,ya

    //根据当前技能数量和是否满了来筛选出当前奖池的所有选项卡
    let cards = this.curDrops.filter(config => config.isFull === isFull && config.HaveSkillNum === skillNum);
    let curConfig = Utils.RandomByWeight(cards)//随机出当前选项池

    console.log(`技能三选一ActionCardCMDrop-ID:${curConfig.ID}`)
    this.RandomCard(curConfig)

    for (let index = 0; index < this.CardList.children.length; index++) {
      const element = this.availableDrop[index];
      if (!element) {
        this.refreshCount++
        if (this.refreshCount < 10) {
          this.RefreshCard()
          return
        } else {
          break
        }
      }
    }

    if (this.refreshCount > 0) {
      console.log(`重新随机次数:${this.refreshCount}`)
    }

    this.RefreshCards();
  }
  /**
   * 刷新技能卡
   */

  RefreshCards() {
    this.CardList.children.forEach(item => item.active = false);
    this.choseCallback = [];

    for (let i = 0; i < this.availableDrop.length; i++) {
      let card = this.CardList.children[i];
      card.active = true;
      let actionCardConfig = excel.ActionCard_Build[this.availableDrop[i]];
      let New = card.getChildByPath('New');
      let Name = card.getChildByPath('Name').getComponent(Label);
      let Icon = card.getChildByPath('di/Icon').getComponent(Sprite);
      let Desc = card.getChildByPath('Desc').getComponent(RichText);
      let CurLevel = card.getChildByPath('LvInfo/CurLv').getComponent(Label);
      let NextLevel = card.getChildByPath('LvInfo/NowLv').getComponent(Label);
      let char1 = card.getChildByPath('char1/label').getComponent(Label);
      let char2 = card.getChildByPath('char2/label').getComponent(Label);
      let select = card.getChildByPath('select');
      this.curLV = "Lv.%d";
      this.nextLV = "Lv.%d";

      New.active = !this.Skills[actionCardConfig.MainBuild];
      Utils.setSpriteFrame(Icon, `UI/Skill/${actionCardConfig.SkillRes}`);
      Name.string = actionCardConfig.SkillName;
      Desc.string = actionCardConfig.SkillDesc;
      if (this.Skills[actionCardConfig.MainBuild] && this.Skills[actionCardConfig.MainBuild].lv > 0) {
        CurLevel.string = this.curLV.replace('%d', this.Skills[actionCardConfig.MainBuild].lv.toString())
        NextLevel.string = this.nextLV.replace('%d', (this.Skills[actionCardConfig.MainBuild].lv + 1).toString())
      } else {
        CurLevel.string = this.curLV.replace('%d', '0');
        NextLevel.string = this.nextLV.replace('%d', '1');
      }

      let str = actionCardConfig.SKillChar ? actionCardConfig.SKillChar : '';
      if (str == '') {
        char1.node.parent.active = false;
        char2.node.parent.active = false;
      } else {
        if (actionCardConfig.Char == 1) {
          char1.node.parent.active = true;
          char2.node.parent.active = false;
          char1.string = str;
        } else if (actionCardConfig.Char == 2) {
          char1.node.parent.active = false;
          char2.node.parent.active = true;
          char2.string = str;
        }
      }

      card.once(Node.EventType.TOUCH_START, () => {
        select.active = true;
      }, this);
      card.once(Node.EventType.TOUCH_CANCEL, () => {
        select.active = false;
      })
      card.once(Node.EventType.TOUCH_END, () => {
        select.active = false;
      });
      card.once(Button.EventType.CLICK, () => {
        card.getComponent(Animation).play('UIChooseOneOfThree_Card_01');
        this.CardList.children.forEach((one) => {
          if (card !== one) {
            one.getComponent(Animation).play('UIChooseOneOfThree_Card_02');
          }
        });
        this.scheduleOnce(() => {
          GM.AudioMgr.playOneShot(`SoundRes/UI/点击3选1选项`); //播放音效
          console.log(`选择：${actionCardConfig.BuildID}`);
          Fighting.Instance.chooseSkill([{ skillId: actionCardConfig.MainBuild, count: 1, geIds: actionCardConfig.SkillGe }], 1);
          GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, [actionCardConfig.BuildID]);
          this.unschedule(this.CountDown);
          GM.UIMgr.Close(this.node);
        }, 0.5);
      }, this);

    }
    if (this.sceneType == LevelType.Hard || this.sceneType == LevelType.Global) {      //倒计时
      this.schedule(this.CountDown, 1, 9, 0);
    }
  }
  private CountDown() {
    let time: number = Number(this.countDown.string);
    this.countDown.string = (time - 1).toString();
    if (time - 1 == 0) {
      if (this.choseCallback.length > 0) {
        const randomInt: number = Math.floor(Math.random() * 3);
        this.choseCallback[randomInt]();
      }
      this.countDown.node.active = false;
    }

  }
  private RandomCard(config: excel.IActionCard_ActionCardCMDropRow) {
    this.availableDrop = []
    this.choseGroupID = []
    const type = CommandCardRandomType[RandomTypeToNumber[config.RandomType]]

    this.newID = config.NewParam
    if ((type & CommandCardRandomType.NEW1) != 0) {
      this.randomNewSkill()
    }

    if ((type & CommandCardRandomType.NEW2) != 0) {
      this.randomNewSkill()
    }

    if ((type & CommandCardRandomType.NEW3) != 0) {
      this.randomNewSkill()
    }


    let oldIDs = config.OldParam
    let oldIDtoSkillID: number[] = [] //找到这个掉落组组属于那个技能的
    oldIDs.forEach((id, index) => {
      let actionCardId = this.actionCardDropTab[id][0].ActionCardID
      oldIDtoSkillID[index] = excel.ActionCard_Build[actionCardId].MainBuild
    })
    let keys: number[] = [];
    Object.keys(this.Skills).forEach(key => {
      keys.push(parseInt(key));
    })
    this.skills = keys.filter(id => oldIDtoSkillID.indexOf(id) >= 0)  //筛选出当前已经掉落的技能


    if ((type & CommandCardRandomType.OLDX1) != 0) {
      this.randomOldSkillGroup(oldIDs, oldIDtoSkillID, 0)
      this.randomOldSkill(0)
    }

    if ((type & CommandCardRandomType.OLDX2) != 0) {
      this.randomOldSkill(0)
    }

    if ((type & CommandCardRandomType.OLDX3) != 0) {
      this.randomOldSkill(0)
    }

    if ((type & CommandCardRandomType.OLDY1) != 0) {
      this.randomOldSkillGroup(oldIDs, oldIDtoSkillID, 1)
      this.randomOldSkill(1)
    }

    if ((type & CommandCardRandomType.OLDY2) != 0) {
      this.randomOldSkillGroup(oldIDs, oldIDtoSkillID, 1)
      this.randomOldSkill(1)
    }

    if ((type & CommandCardRandomType.OLDZ1) != 0) {
      this.randomOldSkillGroup(oldIDs, oldIDtoSkillID, 2)
      this.randomOldSkill(2)
    }

    let count = this.availableDrop.length
    for (let i = count; i < 3; i++) {
      this.randomAddSkill()
    }

    if (this.availableDrop.length > 1) { //随机打乱顺序 
      let randomNum = math.randomRangeInt(0, this.availableDrop.length)
      while (randomNum > 0) {
        this.availableDrop.push(this.availableDrop.shift())
        randomNum--
      }
    }

    console.log(`CMDrop ID:${config.ID}\n当前卡：[${this.availableDrop}]\n选过的卡[${this.choseCards}]`)
  }

  private randomNewSkill() {
    const newID = this.newID

    const arr = this.actionCardDropTab[newID]
    let weights = arr.filter(config => this.choseCards.indexOf(config.ActionCardID) < 0 && this.availableDrop.indexOf(config.ActionCardID) < 0)
    weights = weights.filter(config => {
      let card = excel.ActionCard_Build[config.ActionCardID]
      let canChose = this.checkIsUnlock(card)
      return canChose
    }
    )
    const config = Utils.RandomByWeight(weights)
    if (config) {
      this.availableDrop.push(config.ActionCardID)
    }
  }

  private randomOldSkillGroup(oldIDs: number[], oldIDtoSkillID: number[], passID: number) {
    let choseRange = this.skills.filter((item) => {
      if (this.choseGroupID.indexOf(item) >= 0) {
        return false
      }

      if (this.actionCardDropTab[item]) {
        for (let index = 0; index < this.actionCardDropTab[item].length; index++) {
          const element = this.actionCardDropTab[item][index];
          if (this.choseCards.indexOf(element.ActionCardID) >= 0 && this.availableDrop.indexOf(element.ActionCardID) >= 0) {
            return false
          }
        }
      }

      return true;
    })
    let skillID = choseRange[math.randomRangeInt(0, choseRange.length)]; //从当前的技能随机一个

    this.choseGroupID.push(skillID);

    let groupIndex = oldIDtoSkillID.indexOf(skillID);
    let group = oldIDs[groupIndex];

    this.oldPass[passID] = [];
    this.oldPass[passID] = this.actionCardDropTab[group].filter(item => this.choseCards.indexOf(item.ActionCardID) < 0 && this.availableDrop.indexOf(item.ActionCardID) < 0); //筛掉已经选和预选的技能
    this.oldPass[passID] = this.oldPass[passID].filter(config => {
      let card = excel.ActionCard_Build[config.ActionCardID];
      let canChose = this.checkIsUnlock(card);
      return canChose;
    })
  }

  private randomOldSkill(passID: number) {
    const configID = Utils.RandomByWeight(this.oldPass[passID]);
    if (configID) {
      this.availableDrop.push(configID.ActionCardID);
      this.oldPass[passID] = this.oldPass[passID].filter(item => item != configID);
    }
  }

  /**
   * 当技能不足时补全
   */
  private randomAddSkill() {
    let sklls = Object.keys(this.Skills);
    let cards = this.actionCardDropTab[70999].filter(item => this.choseCards.indexOf(item.ActionCardID) < 0
      && this.availableDrop.indexOf(item.ActionCardID) < 0
      && this.checkIsUnlock(excel.ActionCard_Build[item.ActionCardID])
      && excel.ActionCard_Build[item.ActionCardID].MainBuild
      && (sklls.length >= 5 ? sklls.includes(excel.ActionCard_Build[item.ActionCardID].MainBuild.toString()) : true)
    );
    let card = Utils.RandomByWeight(cards);
    if (card) {
      this.availableDrop.push(card.ActionCardID);
    }
  }

  private checkIsUnlock(card: excel.IActionCard_BuildRow) {
    if (!card || !card.UnlockType) {
      console.log('传入的card：' + card)
      return false;
    }

    switch (card.UnlockType) {
      case 1:
        return this.checkUnlockCore(card);
      case 2:
        return this.checkUnlockGun(card);
    }
  }

  checkUnlockCore(card: excel.IActionCard_BuildRow) {
    let MutualAndFront: number[][] = [];
    MutualAndFront.push(...card.MutualAndFront)
    for (const unlock of card.UnlockAndLock) {
      let coreLv = GM.player.coreInfo?.coreAttr[unlock[1]] || 0;
      if (unlock[0] == 1) {
        if (coreLv < unlock[2]) {
          return false
        }
      } else if (unlock[0] == 2) {
        if (coreLv >= unlock[2]) {
          return false
        }
      } else if (unlock[0] == 3) {
        if (coreLv >= unlock[2]) {
          MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 1);
        }
      } else if (unlock[0] == 4) {
        if (coreLv >= unlock[2]) {
          MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 2);
        }
      }
    }

    let result = true;
    for (const unlock of MutualAndFront) {
      if (unlock[0] == 1) {
        if (this.choseCards.includes(unlock[1])) {
          return false;
        }
      } else if (unlock[0] == 2) {
        if (!this.choseCards.includes(unlock[1]) && !this.Skills[unlock[1]]) {
          result = false;
        }
      } else if (unlock[0] == 3) {
        if (this.choseCards.includes(unlock[1])) {
          result = true;
        }
      }
    }

    return result
  }

  checkUnlockGun(card: excel.IActionCard_BuildRow) {
    let MutualAndFront: number[][] = [];
    MutualAndFront.push(...card.MutualAndFront)

    let gunLv = GM.player.spearTrainingList[0] ?? 1;
    for (const unlock of card.UnlockAndLock) {
      if (unlock[0] == 1) {
        if (gunLv < unlock[1]) {
          return false
        }
      } else if (unlock[0] == 2) {
        if (gunLv >= unlock[1]) {
          return false
        }
      } else if (unlock[0] == 3) {
        if (gunLv >= unlock[1]) {
          MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 1);
        }
      } else if (unlock[0] == 4) {
        if (gunLv >= unlock[1]) {
          MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 2);
          MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 3);
        }
      }
    }

    let result = true;
    for (const unlock of MutualAndFront) {
      if (unlock[0] == 1) {
        if (this.choseCards.includes(unlock[1])) {
          return false;
        }
      } else if (unlock[0] == 2) {
        if (!this.choseCards.includes(unlock[1]) && !this.Skills[unlock[1]]) {
          result = false;
        }
      } else if (unlock[0] == 3) {
        if (this.choseCards.includes(unlock[1])) {
          result = true;
        }
      }
    }

    return result
  }

  showExtraInfo() {
    let player = FightPlayerMgr.Instance.player1;
    const maxhp = player.asc.AttributeAggregators.get(GAttrLib.WallHP).base.MaxValue;
    const hp = player.asc.AttributeAggregators.get(GAttrLib.WallHP).base.CurrentValue;
    this.updatePlayerHp(maxhp, hp);
    const huDun = player.asc.AttributeAggregators.get(GAttrLib.WallImmunityTimes).base.CurrentValue;
    this.updateHudun(huDun);
    this.showUintInfo();
  }

  /**
* 刷新血量
* @param maxHp 最大血量
* @param hp 当前血量
*/
  public updatePlayerHp(maxHp: number, hp: number) {
    maxHp = Math.ceil(maxHp);
    hp = Math.ceil(hp);
    hp = hp <= 0 ? 0 : hp;
    this.HPNum.string = `${hp}/${maxHp}`;
    this.HpProgress.progress = hp / maxHp;
    this.HpProgress.node.active = true;
    if (hp / maxHp > 0.5) {
      this.HpProgress.barSprite.node.children[0].active = true;
      this.HpProgress.barSprite.node.children[1].active = false;
    } else {
      this.HpProgress.barSprite.node.children[0].active = false;
      this.HpProgress.barSprite.node.children[1].active = true;
    }
  }

  public updateHudun(immunity: number) {
    this.huDunText.string = `${immunity}`;
  }

  showUintInfo() {
    let skill30001 = 0;
    let skill31001 = 0;
    let skill32001 = 0;
    let skillKey1 = 0;
    let skillKey2 = 0;
    let skillKey3 = 0;

    let actionCardConfig = excel.ActionCard_Build;

    this.choseCards.forEach(key => {
      if (actionCardConfig[key]?.MainBuild == 30001) {
        skill30001++;
        skillKey1 = key;
      }
      else if (actionCardConfig[key]?.MainBuild == 31001) {
        skill31001++;
        skillKey2 = key;
      }
      else if (actionCardConfig[key]?.MainBuild == 32001) {
        skill32001++;
        skillKey3 = key;
      }
    })
    this.unitSkill.children.forEach(item => { item.active = false })

    if (skill30001 > 0) {
      this.unitSkill.children[0].active = true;
      let icon = this.unitSkill.children[0].getChildByName('icon').getComponent(Sprite);
      Utils.setSpriteFrame(icon, `UI/Skill/${actionCardConfig[skillKey1].SkillRes}`);
      let label = this.unitSkill.children[0].getChildByName('level').getComponent(Label);
      label.string = 'Lv.' + skill30001.toString();
    }
    if (skill31001 > 0) {
      this.unitSkill.children[1].active = true;
      let icon = this.unitSkill.children[1].getChildByName('icon').getComponent(Sprite);
      Utils.setSpriteFrame(icon, `UI/Skill/${actionCardConfig[skillKey2].SkillRes}`);
      let label = this.unitSkill.children[1].getChildByName('level').getComponent(Label);
      label.string = 'Lv.' + skill31001.toString();
    }
    if (skill32001 > 0) {
      this.unitSkill.children[2].active = true;
      let icon = this.unitSkill.children[2].getChildByName('icon').getComponent(Sprite);
      Utils.setSpriteFrame(icon, `UI/Skill/${actionCardConfig[skillKey3].SkillRes}`);
      let label = this.unitSkill.children[2].getChildByName('level').getComponent(Label);
      label.string = 'Lv.' + skill32001.toString();
    }

  }
}