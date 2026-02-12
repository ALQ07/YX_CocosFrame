import { _decorator, Button, Color, color, Component, EditBox, EventKeyboard, Input, input, instantiate, KeyCode, Label, Node, ProgressBar, sp, Sprite, Tween, tween, UIOpacity, UITransform, v3, Vec3, Widget } from 'cc';
import { DEBUG } from 'cc/env';
import { SolidierMgr } from 'db://assets/plugin/FightMgr/SoldierMgr/SoldierMgr';
import { MonsterList } from 'db://assets/plugin/GAS/GASGen/GMonsterLib';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_CheckPointInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_CheckPointInfo';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import FightConfig from '../../../plugin/Fighting/FightConfig';
import FightController from '../../../plugin/Fighting/FightController';
import Fighting from '../../../plugin/Fighting/Fighting';
import { Random, Trigfill } from '../../../plugin/Fighting/Math';
import UnitBullet from '../../../plugin/Fighting/Units/UnitBullet';
import UnitCore from '../../../plugin/Fighting/Units/UnitCore';
import UnitMonster from '../../../plugin/Fighting/Units/UnitMonster';
import UnitPlayer from '../../../plugin/Fighting/Units/UnitPlayer';
import UnitSoldier from '../../../plugin/Fighting/Units/UnitSoldier';
import { FightPlayerMgr } from '../../../plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { FightType, GeInfo, UnitType } from '../../../plugin/FightUtils';
import { UnitLists } from '../../../plugin/GAS/GASGen/GAbilityUnitLib';
import { AbyssDataManager } from '../Experience/AbyssDataManager';
import { MonsterMgr } from './../../../plugin/FightMgr/MonsterMgr/MonsterMgr';
import { LevelType } from './../../../plugin/FightUtils';
import { BulletAudio } from './BulletAudio';
import NodePool from './NodePool';
import { SkillSlots } from './SkillSlots';
import { UIChooseOneOfThree } from './UIChooseOneOfThree';
import { PlayerInfo, UIFightResult } from './UIFightResult';
import { UIUnitChooseOneOfThree } from './UIUnitChooseOneOfThree';
const { ccclass, property } = _decorator;

@ccclass('UIFight')
export class UIFight extends Component {
  @property(Node)
  btnClose: Node = null;
  @property(Node)
  btnSpeed: Node = null;
  @property(Node)
  btnStopCreate: Node = null;
  @property(Node)
  btnTimerStart: Node = null;
  @property(Node)
  btnTimerClear: Node = null;
  @property(Node)
  timerBox: Node = null;
  @property(Label)
  txtSpeed: Label = null;
  @property(Node)
  Bg: Node = null;
  @property(Sprite)
  BgImg1: Sprite = null;
  @property(Sprite)
  BgImg2: Sprite = null;
  @property(Node)
  Exp: Node = null;
  @property(Node)
  Monsters: Node = null;
  @property(Node)
  BulletsUp: Node = null;
  @property(Node)
  BulletsDown: Node = null;
  @property(Node)
  FireLine: Node = null;
  @property(Node)
  Team1: Node = null;
  @property(Node)
  Team2: Node = null;
  @property(Node)
  Team3: Node = null;
  @property(Node)
  State: Node = null;
  @property(Node)
  Texts: Node = null;
  // @property(Node)
  // blockLayer: Node = null;
  @property(Node)
  Wall: Node = null;
  @property(Node)
  player1: Node = null;
  @property(Node)
  player2: Node = null;
  @property(Node)
  core1: Node = null;
  @property(Node)
  core2: Node = null;
  @property(Label)
  huDunText: Label = null;
  @property(Label)
  jianShangText: Label = null;
  @property(Node)
  TestTool: Node = null;
  @property(Label)
  lblPing: Label = null;

  //--------------------------BaseUI节点分割线----------------------
  @property(ProgressBar)
  HpProgress: ProgressBar;
  @property(Label)
  HPNum: Label;
  @property(ProgressBar)
  EXPProgress: ProgressBar;
  @property(Label)
  LvNum: Label;
  @property(Label)
  LevelName: Label;
  @property(Node)
  private StopBtn: Node;
  @property(Label)
  UseTimelabel: Label;
  @property(Node)
  LevelProgress: Node;
  @property(Node)
  topProgress: Node;
  @property(Node)
  private BulletSkill: Node;
  @property(Label)
  private BulletNum: Label;
  @property(Node)
  private SkillsNode: Node;
  @property(Node)
  private BossAppear: Node;
  @property(Node)
  private unitSkill: Node;

  private barColors: Color[] = null;
  private UseTime: number = 0;//使用时间
  private arg: any;//战斗初始信息
  // private UnitChooseProgress: number = 0; //小兵可选择进度
  private WaveIndex: number = 0; //当前波数
  private Skills: { [key: number]: SkillSlots } = {};//当前玩家选择的技能  key:Skill表技能Id,
  private ChoseCards: number[] = []; //当前选择的选项数组
  private BulletSkillId: number = 0; //子弹技能Id
  private LastLv: number = 0; //暂停时上一个等级 
  private NowLv: number = 1; //当前等级 默认初始化1级
  private GetReward: any = null;//当前获得的奖励
  // private FightTimes: number = 0; //当前关卡战斗次数
  //----------------------------------------------------------------

  private soldierWaves: (excel.IScene_WavesRow & { speed?: number })[] = [];
  // 小兵三选一是否打开
  private isUnitPageOpen: boolean = true;
  private isSkillPageOpen: boolean = false;
  private isPlayTranslation: boolean = false;
  private translationSpeed: number = 0;
  private nodeSibling: Node[] = [];
  private pingResult = [];
  private elapsedTime: number = 0;
  private timerState: boolean = false;

  // 是否有三选一页面正在打开
  private isPageOpen: boolean = false;
  // 待执行的页面打开队列
  private pageQueue: Array<() => void> = [];
  private ACDropGroup: number = 0;

  protected onLoad(): void {
    this.arg = this.node.getComponent(UIComponent).arg;
    // this.FightTimes = this.arg.fightParams.FightTimes || 0;
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    this.setACDropGroup();
    this.initFightBg();
    this.InitBaseUI();
    GM.AudioMgr.play(GM.AudioMgr.AudioData.FightBGM);
    input.on(Input.EventType.TOUCH_START, () => {
      GM.Network.SendMsg(13600, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {

      }, this);
    }, this);
  }

  setACDropGroup() {
    this.ACDropGroup = this.arg.level.NormalACDropGroup;
    let checkPointInfo = GM.player.checkPoint.ordinary.Get(this.arg.level.Scene_id);
    if (checkPointInfo.count != 0) {
      if (checkPointInfo.progress <= 0 && checkPointInfo.count == (excel.Constant_constant[59].Value1 - 1)) {
        this.ACDropGroup = this.arg.level.LuckyACDropGroup;
      }
      if (Math.random() <= excel.Constant_constant[58].Value2) {
        this.ACDropGroup = this.arg.level.LuckyACDropGroup;
      }
    }

    console.log("选项卡掉落组:", this.ACDropGroup);
  }

  onKeyDown(event: EventKeyboard) {
    if (!DEBUG) return;
    switch (event.keyCode) {
      case KeyCode.KEY_E:
        if (!GM.UIMgr.FindByClass(UIChooseOneOfThree)) {
          this.openSkillChoose();
        }
        break;
      case KeyCode.KEY_P:
        if (!GM.UIMgr.FindByClass(UIUnitChooseOneOfThree)) {
          // GM.UIMgr.Open(UIEnum.UIUnitChooseOneOfThree);
          // GM.UIMgr.Open(UIEnum.UIUnitChooseOneOfThree, { skills: this.Skills, levelId: this.arg.level.Scene_id, choseCards: this.ChoseCards } as any)
          this.openUnitChoose()
        }
        break;
      case KeyCode.KEY_L:
        FightConfig.isShoot = false;
        break;
      case KeyCode.KEY_I:
        if (GM.UIMgr.FindByClass(UIFightResult)) return;
        Fighting.Instance.gameOver(false);
        break;
      case KeyCode.KEY_N:
        if (GM.UIMgr.FindByClass(UIFightResult)) return;
        Fighting.Instance.gameOver(true, true);
        break;
    }
  }

  start() {
    this.TestTool.active = FightConfig.isTest;
    NodePool.Instance.init().then(() => {
      const args = this.arg.fightParams;
      args.fightServer = GM.DataMgr.ServerListMgr.getFightHost();
      Fighting.Instance.init(this, args);
    });

    this.btnStopCreate.on(Button.EventType.CLICK, () => {
      MonsterMgr.Instance.canCreate = !MonsterMgr.Instance.canCreate;
    }, this);

    this.btnTimerStart.on(Button.EventType.CLICK, () => {
      this.timerState = !this.timerState;
      this.btnTimerStart.getChildByName('Label').getComponent(Label).string = `${this.timerState ? '停止计时' : '开始计时'}`;
    }, this);

    this.btnTimerClear.on(Button.EventType.CLICK, () => {
      this.elapsedTime = 0;
    }, this);

    this.btnClose.on(Button.EventType.CLICK, () => {
      this.onClose();
    }, this);

    this.StopBtn.on(Button.EventType.CLICK, () => {
      if (Fighting.Instance.fightType == FightType.Local) {
        //本地战斗才暂停
        Fighting.Instance.pauseShow = true;
        Fighting.Instance.pause();
      }
      let player1: PlayerInfo = {
        info: GM.player.playerInfo,
        skill: null
      }
      let FightData = {
        levelId: this.arg.level.Scene_id,
        lv: this.NowLv,
        UseTime: this.UseTime,
        progress: this.HpProgress.progress,
        reward: this.GetReward,
        players: [
          player1,
        ],
        fightType: this.arg.fightParams.fightType,
        levelType: this.arg.fightParams.levelType
      }
      if (this.LastLv == this.NowLv) {
        GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any);
      } else {
        if (this.arg.fightParams.levelType == LevelType.Abyss) {
          GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any);
        } else {
          GM.Network.SendMsg(11722, { stageId: this.arg.level.Scene_id, lv: this.NowLv }, (proto: number, data: any) => {
            if (data.errCode === 0) {
              FightData.reward = data.rewards;
              this.GetReward = data.rewards;
              GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any);
            }
          }, this);
        }

      }
      this.LastLv = this.NowLv;
    })

    this.updateSpeed();
    this.btnSpeed.on(Button.EventType.CLICK, () => {
      const level: excel.IScene_SceneRow = this.arg.level;
      if (GM.player.checkPoint.ordinary.Get(level.Scene_id).progress == 0) {
        Utils.ShowTip("通关后开启当前关卡加速功能");
        return;
      }
      let speed = FightConfig.speed + 0.5;
      if (speed > FightConfig.maxSpeed) {
        speed = 1;
      }
      FightConfig.speed = speed;
      this.updateSpeed();
    }, this);
    //关卡掉落预览
    this.node.getChildByPath("BaseUI/LeftBtnGroup/EmoteBtn").on(Button.EventType.CLICK, () => {
      const type = 1
      GM.UIMgr.Open(UIEnum.UILevelDetail, { id: this.arg.level.Scene_id, type: type/*this.arg.level.Sub_type*/ } as any, () => Fighting.Instance.resume(), () => Fighting.Instance.pause());
    }, this);
    if (this.arg.fightParams.levelType !== LevelType.Abyss && this.arg.fightParams.levelType !== LevelType.GuildBoss) {
      this.showLoading();
    }
    // this.blockLayer.active = true;
  }

  showLoading(txt?: string) {
    GM.UIMgr.ShowLoading(txt);
  }

  hideLoading() {
    GM.UIMgr.HideLoading();
  }

  initFightBg() {
    const level: excel.IScene_SceneRow = this.arg.level;
    Utils.setSpriteFrame(this.BgImg1, `UI/FightBg/${level.scene_no}`);
    Utils.setSpriteFrame(this.BgImg2, `UI/FightBg/${level.scene_no}`);
  }

  InitBaseUI() {
    this.updateSpeed();
    this.updatearg();
    this.updateLevel(1);
    this.handleSoldierWaves();
    this.showUintInfo();
    this.showGuildBoss()

    this.translationSpeed = (this.LevelProgress.children[1].position.y - this.LevelProgress.children[0].position.y) / 0.5;
    this.nodeSibling = [
      this.LevelProgress.children[0],
      this.LevelProgress.children[1],
      this.LevelProgress.children[2]
    ]
    let actionCardConfig = excel.ActionCard_Build[excel.Constant_constant[57].Value1];
    this.BulletSkillId = actionCardConfig.MainBuild;

    GM.EventMgr.Listen([EventList.PLAYER_CHOOSE_SKILL], (proto, data: any) => {
      data.forEach(it => {
        this.ChoseCards.push(it);
        this.showSelectedSkillAnim(it);
      })
    }, this)

    if (this.arg.fightParams.levelType == LevelType.Abyss) {
      this.node.getChildByPath('BaseUI/UnitProgressBar').active = false;
    }

    this.Wall.getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
      if (entry.animation.name == 'guangmu02') {
        this.updateWallAnimation();
      }
    })
  }

  showGuildBoss() {
    let node = this.node.getChildByPath('BaseUI/BossLJSH');
    node.active = excel.Scene_Scene[this.arg.level.Scene_id].Scene_type == 5
  }

  showUintInfo() {
    let skill30001 = 0;
    let skill31001 = 0;
    let skill32001 = 0;
    let skillKey1 = 0;
    let skillKey2 = 0;
    let skillKey3 = 0;

    let actionCardConfig = excel.ActionCard_Build;

    this.ChoseCards.forEach(key => {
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

  public updateSpeed() {
    const level: excel.IScene_SceneRow = this.arg.level;
    this.txtSpeed.string = `x${FightConfig.speed}`;
    this.btnSpeed.getChildByPath('select').active = FightConfig.speed > 1;
    this.btnSpeed.getChildByPath('lock').active = GM.player.checkPoint.ordinary.Get(level.Scene_id).progress == 0;
  }

  public bindNode(unit: UnitType) {
    let obj: Node;
    if (unit instanceof UnitPlayer) {
      obj = this.player1;
      if (unit.id !== Fighting.Instance.ownerId) {
        obj = this.player2;
      }
      const spine = obj.getChildByPath('Skin').getComponent(sp.Skeleton);
      spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        if (entry.animation.name !== 'Idle') {
          spine.setAnimation(0, 'Idle', true);
        }
      });
    }
    if (unit instanceof UnitCore) {
      obj = this.core1;
      if (unit.id !== Fighting.Instance.ownerId) {
        obj = this.core2;
      }
    }
    if (unit instanceof UnitBullet) {
      obj = NodePool.Instance.getUnitNode(unit.id);
      obj.getChildByPath('body').setScale(unit.originScale, unit.originScale, unit.originScale);
      if (UnitLists[unit.id].layer) {
        this.BulletsUp.addChild(obj);
      } else {
        this.BulletsDown.addChild(obj);
      }
      const spine = obj.getChildByPath('body')?.getComponent(sp.Skeleton);
      if (spine) {
        const isLoop = spine.loop;
        spine.setAnimation(0, spine.animation, isLoop);
      }
    }
    if (unit instanceof UnitMonster) {
      obj = NodePool.Instance.getMonsterNode(unit.id);
      obj.children.forEach(child => {
        child.active = child.name == 'Skin' || child.name == 'buff' || child.name == 'Button' || child.name == 'Button-001';
      });
      obj.getChildByPath('Skin').setScale(unit.originScale, unit.originScale, unit.originScale);
    };
    if (unit instanceof UnitSoldier) {
      obj = NodePool.Instance.getSoldierNode(unit.id);
      obj.children.forEach(child => {
        child.active = child.name == 'Build';
      });
    }
    obj.getComponent(UITransform).setContentSize(unit.size.width, unit.size.height);
    obj.children.forEach(child => {
      child.getComponent(Widget)?.updateAlignment();
    });
    obj.scale = v3(unit.scale * unit.sizeScale.x, unit.scale * unit.sizeScale.y, 1);
    obj.setRotationFromEuler(0, 0, unit.rotation);
    obj.setPosition(unit.position.x, unit.position.y, 0);
    unit.renderComponent.node = obj;
    // obj.active = true;
    obj.active = !(unit instanceof UnitCore);
    obj.updateWorldTransform();
    if (unit instanceof UnitMonster) {
      this.Monsters.addChild(obj);
      const spine = obj.getChildByPath('Skin').getComponent(sp.Skeleton);
      spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        if (entry.animation.name !== 'idle' && entry.animation.name !== 'move') {
          spine.setAnimation(0, 'idle', true);
        }
      });
      obj.off(Node.EventType.TOUCH_END);
      obj.on(Node.EventType.TOUCH_END, () => {
        const attr: { [key: number]: number } = {};
        const baseAttr: { [key: number]: number } = {};
        for (const [key, value] of unit.asc.AttributeAggregators.entries()) {
          attr[key] = value.base.CurrentValue;
          baseAttr[key] = value.base.MaxValue;
        };
        console.log(JSON.stringify({ id: unit.id, wave: MonsterMgr.Instance.getWaveInfo(unit.waveId), attr, baseAttr }));
      });
    }
    if (unit instanceof UnitSoldier) {
      if (unit.team === 1) {
        this.Team1.addChild(obj);
      }
      if (unit.team === 2) {
        this.Team2.addChild(obj);
      }
      if (unit.team === 3) {
        this.Team3.addChild(obj);
      }
      this.playBuildAnimate(unit, () => {
        obj.children.forEach(child => {
          child.active = child.name == 'Skin' || child.name == 'buff';
        });
        obj.getChildByPath('Skin').setScale(unit.originScale, unit.originScale, unit.originScale);
        const spine = obj.getChildByPath('Skin').getComponent(sp.Skeleton);
        spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
          if (entry.animation.name !== 'Idle' && entry.animation.name !== 'Move') {
            spine.setAnimation(0, 'Idle', true);
          }
        });
      });
      obj.off(Node.EventType.TOUCH_END);
      obj.on(Node.EventType.TOUCH_END, () => {
        const attr: { [key: number]: number } = {};
        for (const [key, value] of unit.asc.AttributeAggregators.entries()) {
          attr[key] = value.base.CurrentValue;
        };
        console.log(attr);
      });
    }
    if (unit instanceof UnitBullet) {
      const bulletAudio = obj.getComponent(BulletAudio);
      if (bulletAudio) {
        bulletAudio.init();
      }
    }
  }

  public bossAppear = (id: number) => {
    if (!excel.Monster_Monster[id]) {
      return;
    }
    const isBoss = excel.Monster_Monster[id].MonsterType == 3;
    if (isBoss) {
      // const uiOpacity = this.BossAppear.getComponent(UIOpacity) || this.BossAppear.addComponent(UIOpacity);
      // this.BossAppear.active = true;
      // const blinkAndFadeTween = tween(uiOpacity)
      //     .to(0.4, { opacity: 255 }, { easing: 'quadOut' })
      //     .to(0.4, { opacity: 0 }, { easing: 'quadIn' })
      //     .to(0.4, { opacity: 255 }, { easing: 'quadOut' })
      //     .to(0.4, { opacity: 0 }, { easing: 'quadIn' })
      //     .call(() => {
      //         this.BossAppear.active = false;
      //     });

      // blinkAndFadeTween.start();

      this.BossAppear.active = true;
      let spine = this.BossAppear.getChildByPath('anim').getComponent(sp.Skeleton);
      spine.setAnimation(0, 'animation', false);
      spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        this.BossAppear.active = false;
      })
    }
  }

  // 更新单位位置
  public updateUnitPosition = (unit: UnitType, position: { x: number, y: number }) => {
    const node = (unit.renderComponent.node as Node);
    node.setPosition(position.x, position.y, 0);
  }

  // 更新单位旋转
  public updateUnitRotation = (unit: UnitType, rotation: number) => {
    (unit.renderComponent.node as Node).setRotationFromEuler(0, 0, rotation);
  }

  // 更新单位大小
  public updateUnitSize = (unit: UnitType) => {
    (unit.renderComponent.node as Node).getComponent(UITransform).setContentSize(unit.size.width, unit.size.height);
  }

  // 更新单位缩放
  public updateUnitScale = (unit: UnitType) => {
    (unit.renderComponent.node as Node).setScale(unit.scale * unit.sizeScale.x, unit.scale * unit.sizeScale.y);
  }

  // 更新单位血条
  public updateUnitHp = (unit: UnitType, hp: number, maxHp: number) => {
    let hpBar: Node;
    let progress = 0;
    if (unit instanceof UnitSoldier) {
      hpBar = (unit.renderComponent.node as Node).getChildByPath('SoldierHpBar');
      hpBar.active = hp !== maxHp;
      progress = hp / maxHp;
    }
    if (unit instanceof UnitMonster) {
      const monsterInfo = MonsterList[unit.id];
      const levelConfig: excel.IScene_SceneRow = this.arg.level;
      // 精英或boss
      if (monsterInfo.type === 2 || monsterInfo.type === 3) {
        hpBar = (unit.renderComponent.node as Node).getChildByPath('BossHpBar');
        hpBar.active = true;
        const bar1 = hpBar.getChildByPath('Bar1').getComponent(Sprite);
        const bar2 = hpBar.getChildByPath('Bar2').getComponent(Sprite);
        if (!this.barColors) {
          this.barColors = [instantiate(bar1.color), instantiate(bar2.color)];
        }
        const one = maxHp / levelConfig.JYhpBar;
        const curNum = Math.floor(hp / one);
        const curHp = hp % one;
        progress = curHp / one;
        bar1.color = curNum % 2 == 0 ? this.barColors[0] : this.barColors[1];
        bar2.color = curNum % 2 == 0 ? this.barColors[1] : this.barColors[0];
        bar2.node.active = !(curNum == 0 || (curNum == 1 && curHp == 0));
        hpBar.getChildByPath('HpNum').getComponent(Label).string = `x${curNum}`;
      } else {
        hpBar = (unit.renderComponent.node as Node).getChildByPath('MonsterHpBar');
        // hpBar.active = hp !== maxHp;
        progress = hp / maxHp;
      }
    }
    hpBar.getComponent(ProgressBar).progress = progress;
  }

  // 播放单位动画
  public playUnitAnimate = (unit: UnitType, name: string, loop: boolean = false) => {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    if (!unitNode || !spineNode || !spineNode.active) return;
    const spine = spineNode.getComponent(sp.Skeleton);
    spine.setAnimation(0, name, loop);
  }

  // 播放出生动画
  public playBuildAnimate = (unit: UnitSoldier, callBack: () => void) => {
    const build = (unit.renderComponent.node as Node).getChildByPath('Build');
    build.active = true;
    let anim = build.getChildByPath('left').getComponent(sp.Skeleton);
    if (unit.position.x > 0) {
      anim = build.getChildByPath('right').getComponent(sp.Skeleton);
    }
    anim.node.active = true;
    anim.setAnimation(0, 'animation', false);
    tween(build).delay(0.5).call(() => {
      build.active = false;
      anim.node.active = false;
      callBack();
    }).start();
  }

  // 播放增益动画
  public playBuffAnimate = (unit: UnitType) => {
    const buff = (unit.renderComponent.node as Node).getChildByPath('SoldierBuff');
    buff.active = true
    const spine = buff.getChildByName('spine').getComponent(sp.Skeleton);
    spine.setAnimation(0, 'animation', false);
    spine.setCompleteListener(null);
    spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
      buff.active = false;
    });
  }

  public stopAction(unit: UnitMonster) {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    if (!unitNode || !spineNode || !spineNode.active) return;
    const spine = spineNode.getComponent(sp.Skeleton);
    spine.paused = true;
  }

  public resumeAction(unit: UnitMonster) {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    if (!unitNode || !spineNode || !spineNode.active) return;
    const spine = spineNode.getComponent(sp.Skeleton);
    spine.paused = false;
  }


  // 添加飘字
  public addText(txt: string, pos: { x: number, y: number }, data?: any) {
    let type = data?.isCrit ? 'crit' : 'default';
    //如果是数字
    let value = parseInt(txt);
    if (!isNaN(value)) {
      if (value < 0) {
        type = 'recover';
        value = -value;
      }
      txt = value.toString();
    }
    let text = NodePool.Instance.getTextNode(type);
    if (data && data.stackCount >= 1) {
      text.getChildByPath('stackCount').active = true;
      text.getChildByPath('stackCount').getComponent(Label).string = `x${data.stackCount}`;
    }
    text.setPosition(pos.x, pos.y);
    text.getComponent(Label).string = txt;
    text.active = true;
    this.Texts.addChild(text);
    const len = Random.getUniformInt(50, 93);
    const angle = Random.getUniformInt(0, 360) * 180 / Math.PI;
    tween(text).set({ scale: v3(1, 1, 1) })
      .by(0.35, { position: v3(len * Trigfill.sin(angle), len * Trigfill.cos(angle), 0) }, { easing: 'quartOut' })
      .by(0.05, { scale: v3(-0.1, -0.1, 0) }).call(() => {
        NodePool.Instance.recycleTextNode(text);
      }).start();
  }

  // 添加状态特效
  public addState(type: string, pos: { x: number, y: number }) {
    const state = NodePool.Instance.getStateNode(type);
    this.State.addChild(state);
    state.active = true;
    state.setPosition(pos.x, pos.y + 30);
    tween(state).set({ scale: v3(1, 1, 1) }).by(1, { position: v3(0, 50, 0), scale: v3(0.5, 0.5, 0.5) }, { easing: 'quartOut' }).call(() => {
      NodePool.Instance.recycleStateNode(state);
    }).start();
  }

  // 添加经验节点
  public addExpNode(pos: { x: number, y: number }) {
    const exp = NodePool.Instance.getStateNode('Exp');
    this.Exp.addChild(exp);
    exp.active = true;
    exp.setPosition(pos.x, pos.y);
    const dty = 100;
    tween(exp).by(0.2, { position: v3(0, dty, 0) }, { easing: 'quartOut' }).by(0.2, { position: v3(0, -dty, 0) }, { easing: 'quartIn' }).start();
  }

  public playHitAudio(unit: UnitBullet) {
    if (!unit.renderComponent.node.isValid) return;
    const bulletAudio = (unit.renderComponent.node as Node)?.getComponent(BulletAudio);
    if (bulletAudio) {
      bulletAudio.hit();
    }
  }

  public recycleUnitNode(unit: UnitBullet) {
    if (!unit.renderComponent.node.isValid) return;
    const bulletAudio = (unit.renderComponent.node as Node)?.getComponent(BulletAudio);
    if (bulletAudio) {
      bulletAudio.stop();
    }
    NodePool.Instance.recycleUnitNode(unit.renderComponent.node);
  }

  public recycleMonsterNode(unit: UnitMonster) {
    if (!unit.renderComponent.node.isValid) return;
    const unitNode = (unit.renderComponent.node as Node);
    unitNode.children.forEach(child => {
      child.active = child.name == 'Die';
    });
    unitNode.getChildByPath('Die').getComponent(sp.Skeleton).setAnimation(0, 'animation', false);
    tween(unitNode).delay(1).call(() => {
      NodePool.Instance.recycleMonsterNode(unitNode);
    }).start();
  }

  public recycleSoliderNode(unit: UnitSoldier) {
    if (!unit.renderComponent.node.isValid) return;
    const unitNode = (unit.renderComponent.node as Node);
    unitNode.children.forEach(child => {
      child.active = child.name == 'Die';
    });
    unitNode.getChildByPath('Die').getComponent(sp.Skeleton).setAnimation(0, 'animation', false);
    tween(unitNode).delay(1).call(() => {
      NodePool.Instance.recycleSoldierNode(unitNode);
    }).start();
  }

  public recycleTextNode(node: Node) {
    if (!node.isValid) return;
    NodePool.Instance.recycleTextNode(node);
  }

  public addBuff(target: UnitType, buffName: string) {
    if (!target.renderComponent.node.isValid) return;
    const buff = NodePool.Instance.getBuffNode(buffName);
    (target.renderComponent.node as Node).getChildByName('buff').addChild(buff);
    buff.active = true;
    return buff;
  }

  public recycleBuffNode(node: Node) {
    if (!node.isValid) return;
    NodePool.Instance.recycleBuffNode(node);
  }

  public updatePing() {
    this.pingResult.push(Date.now() - FightController.Instance.pingTime);
    if (this.pingResult.length > 3) {
      this.pingResult.shift();
    }
    let time = 0;
    this.pingResult.map(t => {
      time += t;
    })

    this.lblPing.string = `ping:${Math.floor(time / this.pingResult.length)}      connection:${FightController.Instance.peerInstance?.isOpen ? 'udp' : 'tcp'}`;
  }

  /**
   * 刷新血量
   * @param maxHp 最大血量
   * @param hp 当前血量
   */
  public updatePlayerHp(maxHp: number, hp: number) {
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
    this.updateWallAnimation();
  }

  wallAttacked() {
    let anim = this.Wall.getComponent(sp.Skeleton);
    anim.setAnimation(0, 'guangmu02', false);
  }

  updateWallAnimation() {
    let num = this.HpProgress.progress;
    let anim = this.Wall.getComponent(sp.Skeleton);
    if (num <= 0.25) {
      anim.setAnimation(0, 'suilie3', true);
    } else if (num > 0.25 && num <= 0.5) {
      anim.setAnimation(0, 'suilie02', true);
    } else if (num > 0.5 && num <= 0.75) {
      anim.setAnimation(0, 'suilie01', true);
    } else {
      anim.setAnimation(0, 'guangmu01', true);
    }
  }

  /**
   * 刷新子弹数量
   * @param MaxBulletNum 最大子弹数量
   * @param num 当前子弹数量
   */
  public updateBulletNum(MaxBulletNum: number, num: number) {
    this.BulletNum.string = `${num}/${MaxBulletNum}`;
    if (!this.BulletNum.node.active) this.BulletNum.node.active = true;
  }
  public updatearg() {
    const levelConfig: excel.IScene_SceneRow = this.arg.level;
    this.LevelName.string = `${levelConfig.scene_order}.${levelConfig.Scene_name}`;
  }

  /**
   * 刷新波次
   * @param wave 当前波次
   */
  public updateWave(wave: number) {
    this.WaveIndex = wave;
    const levelConfig: excel.IScene_SceneRow = this.arg.level;
    if (levelConfig.UnitChooseWaves.includes(this.WaveIndex)) {
      this.isUnitPageOpen = true;
      // this.UnitChooseProgress = 0;
      if (!FightConfig.isTest) {
        if (Fighting.Instance.fightType == FightType.Local) {
          Fighting.Instance.pause();
        }

        let anim = this.node.getChildByPath('BaseUI/AnimBinSkillAppear').getComponent(sp.Skeleton);
        anim.node.active = true;
        anim.setAnimation(0, 'animation', false);
        anim.setCompleteListener((entry: sp.spine.TrackEntry) => {
          anim.node.active = false;
          this.openUnitChoose();
        });
      }
    }
  }

  public playAttackedAnimation(unit: UnitMonster) {
    if (!unit.renderComponent.node.isValid) return;
    const skin = (unit.renderComponent.node as Node).getChildByPath('Skin').getComponent(sp.Skeleton);
    tween(skin).set({ color: color(255, 60, 60, 255) }).delay(0.2).set({ color: color(255, 255, 255, 255) }).start();
  }


  handleSoldierWaves() {
    this.topProgress.getChildByPath('progress/Bar').active = false;
    const originalWaves = excel.Scene_Scene[this.arg.level.Scene_id].UnitChooseWaves;
    const maxWave = Math.max(...this.arg.fightParams.waves.map(item => item.wave));
    const waves = [...originalWaves];
    waves[0] != 1 && waves.unshift(1);
    waves[waves.length - 1] != maxWave && waves.push(maxWave);

    this.soldierWaves = [...this.arg.fightParams.waves];
    this.soldierWaves.sort((a, b) => a.time - b.time);
    const uniqueWaves = new Set<number>();
    this.soldierWaves = this.soldierWaves.filter((wave) => {
      if (!waves.includes(wave.wave) || uniqueWaves.has(wave.wave)) {
        return false;
      }
      uniqueWaves.add(wave.wave);
      return true;
    });
    this.soldierWaves.forEach((wave, index) => {
      if (index === 0) {
        wave.speed = 1 / wave.time;
      } else {
        wave.speed = 1 / (wave.time - this.soldierWaves[index - 1].time);
      }
    });
  }

  /**
   * 刷新关卡进度条
   * @param dt 帧间隔
   */
  public updaetLevelProgress(dt: number) {
    if (this.soldierWaves.length <= 3) return;
    const originalWaves = excel.Scene_Scene[this.arg.level.Scene_id].UnitChooseWaves;
    const maxWave = Math.max(...this.arg.fightParams.waves.map(item => item.wave));

    if (this.isSkillPageOpen || this.pageQueue.length > 0) return;

    if (originalWaves.includes(this.WaveIndex) && this.isUnitPageOpen && this.WaveIndex < this.soldierWaves[this.soldierWaves.length - 2].wave) {
      this.LevelProgress.children[1].getChildByPath('reward/on').active = true;
      const currentScale = this.LevelProgress.children[1].getChildByPath('reward/on').scale;
      const scaleIncrementPerFrame = (1.4 - 1) / 5;
      const newScale = Math.min(currentScale.x + scaleIncrementPerFrame, 1.4);
      this.LevelProgress.children[1].getChildByPath('reward/on').setScale(newScale, newScale, 1);

      this.LevelProgress.children[1].getChildByPath('reward/normal').active = false;
      return this.isPlayTranslation = false;
    }

    if (originalWaves.includes(this.WaveIndex) && !this.isPlayTranslation && this.WaveIndex < this.soldierWaves[this.soldierWaves.length - 2].wave) {
      this.isPlayTranslation = true;
      // 平移动画
      const position = [this.LevelProgress.children[0].position.clone(), this.LevelProgress.children[1].position.clone(), this.LevelProgress.children[2].position.clone()]
      this.nodeSibling = [
        this.LevelProgress.children[1],
        this.LevelProgress.children[2],
        this.LevelProgress.children[0]
      ].map(node => node);
      this.LevelProgress.children.forEach((item, index) => {
        item.getChildByPath('progress').getComponent(ProgressBar).progress = 0;
        switch (index) {
          case 0:
            // item.active = false;
            // item.getChildByPath('reward/get').active = false;
            break;
          case 1:
            item.active = true;
            const uiOpacity = item.getChildByPath('progress').getComponent(UIOpacity) || item.getChildByPath('progress').addComponent(UIOpacity);
            tween(uiOpacity)
              .to(0.9, { opacity: 0 }, { easing: 'sineOut' })
              .call(() => {
                item.getChildByPath('reward/on').active = false;
                item.getChildByPath('reward/on').setScale(1, 1, 1);
                uiOpacity.opacity = 255;
                item.getChildByPath('progress').active = false;
              }).start();
            break;
          case 2:
            item.active = true;
            item.getChildByPath('progress').active = true;
            item.getChildByPath('progress/Bar').active = false;
            break;
        }
        if (index == 0) {
          const uiOpacity = item.getComponent(UIOpacity) || item.addComponent(UIOpacity);
          tween(item)
            .parallel(
              tween(item).by(1, { position: v3(0, -191, 0) }),
              tween(uiOpacity).to(0.8, { opacity: 0 }, { easing: 'sineOut' })
            )
            .call(() => {
              item.getChildByPath('reward/on').active = false;
              // item.getChildByPath('reward/normal').active = false;
              item.active = false;
              item.getChildByPath('reward/get').active = false;
              item.setSiblingIndex((index + 2) % 3);
              item.setPosition(position[(index + 2) % 3]);
              uiOpacity.opacity = 255; // Reset opacity for next use
            })
            .start()
        } else {
          tween(item).to(1, { position: position[(index + 2) % 3] }).call(() => {
            if (index == 2) item.getChildByPath('progress/Bar').active = true;
            item.getChildByPath('reward/on').active = false;
            item.setSiblingIndex((index + 2) % 3);
          }).start()
        }
      })
    }

    // 顶部
    this.topProgress.getChildByPath('wave').getComponent(Label).string = `${maxWave}`;
    this.topProgress.getChildByPath('reward/next').active = this.WaveIndex < maxWave && originalWaves.includes(maxWave);
    // this.topProgress.getChildByPath('reward/on').active = this.WaveIndex == maxWave && originalWaves.includes(maxWave);
    this.topProgress.getChildByPath('reward/get').active = this.WaveIndex >= maxWave;
    this.topProgress.getChildByPath('reward/normal').active = this.WaveIndex < maxWave && !originalWaves.includes(maxWave);

    if (this.WaveIndex >= this.soldierWaves[this.soldierWaves.length - 2]?.wave && !this.isSkillPageOpen && !this.isUnitPageOpen) {
      // 顶部进度执行
      this.LevelProgress.children[1].getChildByPath('reward/on').active = false;
      this.LevelProgress.children[1].getChildByPath('reward/get').active = true;

      // const originalScale = rewardNode.scale.clone();
      // rewardNode.active = true;
      // tween(rewardNode)
      //     .to(0.1, { scale: v3(1.3, 1.3, 1) })
      //     .delay(0.1)
      //     .to(0.1, { scale: originalScale })
      //     .start();
      this.LevelProgress.children[1].getChildByPath('reward/get').active = true;
      this.LevelProgress.children[1].getChildByPath('progress/Bar').active = false;
      this.topProgress.getChildByName('progress').active = true;
      this.topProgress.getChildByPath('progress/Bar').active = true;
      let progressBar = this.topProgress.getChildByPath('progress').getComponent(ProgressBar);
      progressBar.progress += this.soldierWaves[this.soldierWaves.length - 1].speed * dt;
      return;
    }


    // 循环
    let currentWaves: (excel.IScene_WavesRow & {
      speed?: number;
    })[] = [];

    for (let i = 0; i < this.soldierWaves.length - 1; i++) {
      if (this.WaveIndex >= this.soldierWaves[this.soldierWaves.length - 2].wave) {
        currentWaves = [this.soldierWaves[this.soldierWaves.length - 3], this.soldierWaves[this.soldierWaves.length - 2]];
        break;
      }
      if (this.WaveIndex >= this.soldierWaves[i].wave && this.WaveIndex < this.soldierWaves[i + 1].wave) {
        currentWaves = [this.soldierWaves[i], this.soldierWaves[i + 1]];
        break;
      }
    }

    if (this.WaveIndex == 0) {
      currentWaves = [this.soldierWaves[0], this.soldierWaves[1]];
    }

    currentWaves.forEach((wave, index) => {
      if (wave) {
        this.nodeSibling[index].getChildByPath('wave').getComponent(Label).string = `${wave.wave}`;
        this.nodeSibling[index].getChildByPath('reward/get').active = this.WaveIndex >= wave.wave;
        this.nodeSibling[index].getChildByPath('reward/next').active = this.WaveIndex < wave.wave && originalWaves.includes(wave.wave);
        if (index == 0) {
          // this.LevelProgress.children[index].getChildByPath('reward/on').active = this.WaveIndex == wave.wave && originalWaves.includes(wave.wave);
        } else {
          if (this.WaveIndex !== 0) {
            let progressBar = this.nodeSibling[index].getChildByPath('progress').getComponent(ProgressBar)
            progressBar.progress += wave.speed * dt;
          }
        }
      }

    })
  }

  /**
   * 刷新等级
   * @param level 当前等级
   */
  public updateLevel(level: number) {
    this.NowLv = level;
    this.LvNum.string = `${level}级`;
  }

  /**
   * 刷新经验
   * @param exp 当前经验
   * @param maxExp 最大经验
   */
  public updateExp(exp: number, maxExp: number) {
    this.EXPProgress.progress = exp / maxExp;
    // tween(this.EXPProgress).to(0.5, { progress: exp / maxExp }, { easing: 'linear' }).start();
    if (!this.EXPProgress.node.active) this.EXPProgress.node.active = true;
    this.Exp.children.forEach(one => {
      tween(one).to(0.5, { position: this.EXPProgress.node.position }, { easing: 'quadOut' }).call(() => {
        NodePool.Instance.recycleStateNode(one);
      }).start();
    });

    let maxLenght = this.EXPProgress.totalLength;
    let node = this.EXPProgress.node.getChildByPath('Bar/Mask/node');
    node.setPosition(new Vec3(maxLenght * (exp / maxExp >= 1 ? 1 : exp / maxExp), 0, 0));
  }

  public showLevelUp(exp: number, lv: number, maxExp: number) {
    this.updateExp(1, 1);
    let anim = this.EXPProgress.node.getChildByPath('upLevel').getComponent(sp.Skeleton);
    let animSkillAppear = this.node.getChildByPath('BaseUI/AnimSkillAppear').getComponent(sp.Skeleton);
    anim.node.active = true;
    anim.setAnimation(0, 'animation2', false);
    anim.setCompleteListener((entry: sp.spine.TrackEntry) => {
      if (entry.animation.name == 'animation2') {
        anim.setAnimation(0, 'animation3', true);

        animSkillAppear.node.active = true;
        animSkillAppear.setAnimation(0, 'animation', false);
      }
    })
    animSkillAppear.setCompleteListener((entry: sp.spine.TrackEntry) => {
      animSkillAppear.node.active = false;
      FightPlayerMgr.Instance.showSkillSelect();
      this.updateExp(exp, maxExp);
      anim.node.active = false;
    })
  }

  public updateHudun(immunity: number) {
    this.huDunText.string = `${immunity}`;
  }

  public updateJianShang(relief: number) {
    this.jianShangText.string = `${relief}`;
  }

  public updateSkill(skills: {
    [key: number]: {
      lv: number,
      cdProgress: number,
      stayProgress: number,
    }
  }) {
    Object.keys(skills).forEach((key) => {
      let coreConfig = excel.Core_Core[key];
      if (coreConfig && coreConfig.IsCore !== 2) {
        let info = skills[key];
        let slot: SkillSlots = this.Skills[key];
        if (parseInt(key) === this.BulletSkillId) {
          if (!slot) {
            slot = this.BulletSkill.getComponent(SkillSlots);
            slot.Init(parseInt(key));
            this.Skills[key] = slot;
          }
        } else {
          if (!slot) {
            let slotNode = this.SkillsNode.children[Object.keys(this.Skills).length - 1];
            if (!slotNode) {
              slotNode = instantiate(this.SkillsNode.children[0]);
              this.SkillsNode.addChild(slotNode);
            }
            slot = slotNode.getComponent(SkillSlots);
            slot.Init(parseInt(key));
            this.Skills[key] = slot;
          }
        }
        slot.UpdateLv(info.lv);
        slot.UpdateCDMask(info.cdProgress);
        slot.UpdateStayProgress(info.stayProgress);
      }
    });
  }

  public bgUpdate(dt: number) {
    const height = this.Bg.getComponent(UITransform).contentSize.height;
    if (Fighting.Instance.bgMove > 0) {
      let y = this.Bg.position.y;
      const span = (height - FightConfig.height) / 2;
      y += dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove;
      if (y > span) {
        y -= height / 2;
      }
      this.Bg.setPosition(this.Bg.position.x, y, this.Bg.position.z);
    }
    if (Fighting.Instance.bgMove < 0) {
      let y = this.Bg.position.y;
      const span = (height - FightConfig.height) / 2;
      y += dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove;
      if (y < -span) {
        y += height / 2;
      }
      this.Bg.setPosition(this.Bg.position.x, y, this.Bg.position.z);
    }

    this.Exp.children.forEach((item: Node) => {
      item.setPosition(item.position.x, item.position.y + dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove, item.position.z);
    });
  }

  public updateTeam1Pos(y: number) {
    this.Team1.setPosition(this.Team1.position.x, y, this.Team1.position.z);
  }

  public updateTeam2Pos(y: number) {
    this.Team2.setPosition(this.Team2.position.x, y, this.Team2.position.z);
  }

  public updateTeam3Pos(y: number) {
    this.Team3.setPosition(this.Team3.position.x, y, this.Team3.position.z);
  }

  public gameOver(result: boolean, jump: boolean = false) {
    let player1: PlayerInfo = {
      info: GM.player.playerInfo,
      skill: null
    }
    console.log('战斗结束:' + result ? '胜利' : '失败');
    if (!FightConfig.isTest) {
      if (this.arg.fightParams.levelType == LevelType.Abyss) {
        let value = 1;
        if (result) {
          AbyssDataManager.Instance.addPassNum();//胜利累计次数加一
        } else {
          value = 0;
          AbyssDataManager.Instance.setNextFight(false);//失败后不继续战斗

        }
        GM.Network.SendMsg(11740, {
          function: 101,
          op: 1,
          value: value,
        }, (proto, data: any) => {
          if (data.code == 0) {
            AbyssDataManager.Instance.addReward(data.player.reward)
            if (!result) {
              GM.UIMgr.Open(UIEnum.UIFightResult, { deadSoldiers: SolidierMgr.Instance.deadSoliers, progress: 1, result: result, reward: AbyssDataManager.Instance.getReward(), players: [player1], stageId: this.arg.level.Scene_id, levelType: LevelType.Abyss, totalDamage: Fighting.Instance.getTotalDamage() } as any);
            }
            this.onClose();
          }
        }, this)
      } else if (this.arg.fightParams.levelType == LevelType.GuildBoss) {
        let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
        let damage: { damage: number, skillId: number }[] = []
        let allDamage: number = 0;
        Object.entries(map).forEach(([key, value]) => {
          damage.push({ damage: value, skillId: Number(key) });
          allDamage += value;
        })
        GM.Network.SendMsg(11224, { damage: allDamage }, (proto: number, data: any) => {
          if (data.code === 0) {
            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
            this.onClose();
          }
        }, this);
      } else {
        let lv = jump ? excel.Scene_Scene[this.arg.level.Scene_id].GameExp.length - 1 : this.NowLv;
        GM.Network.SendMsg(11720, { stageId: this.arg.level.Scene_id, progress: result ? Math.floor(this.HpProgress.progress * 10000) : 0, lv: lv, useTime: this.UseTime, deadSoldiers: SolidierMgr.Instance.deadSoliers, killMonsterNum: Fighting.Instance.killCount }, (proto: number, data: any) => {
          if (data.code === 0) {
            GM.UIMgr.Open(UIEnum.UIFightResult, { deadSoldiers: SolidierMgr.Instance.deadSoliers, progress: result ? this.HpProgress.progress : 0, result: result, reward: data.player.reward, players: [player1], stageId: this.arg.level.Scene_id, totalDamage: Fighting.Instance.getTotalDamage() } as any);
            this.onClose();
          }
        }, this);
      }

    } else {
      this.onClose();
    }
  }

  public openSkillChoose() {
    this.isSkillPageOpen = true;
    if (this.isPageOpen) {
      this.pageQueue.push(this.openSkillChoose);
      return;
    }
    let sceneInfo: PB_t_CheckPointInfo;
    if (this.arg.level.Scene_type == 1) {
      sceneInfo = GM.player.checkPoint.ordinary.Get(this.arg.level.Scene_id);
    } else {
      sceneInfo = GM.player.checkPoint.elite.Get(this.arg.level.Scene_id);
    }
    GM.UIMgr.Open(UIEnum.UIChooseOneOfThree, { skills: this.Skills, choseCards: this.ChoseCards, TypeID: this.ACDropGroup, sceneType: this.arg.level.Scene_type } as any, () => {
      this.isPageOpen = false;//页面关闭
      this.openpageQueue();
    }, () => {
      this.isPageOpen = true;//页面打开
      this.isSkillPageOpen = true;
    });
  }

  public openUnitChoose(isTransLate: boolean = false) {
    if (this.isPageOpen) {
      this.pageQueue.push(() => this.openUnitChoose(isTransLate));
      return;
    }
    this.isUnitPageOpen = true;
    GM.UIMgr.Open(UIEnum.UIUnitChooseOneOfThree, { skills: this.Skills, levelId: this.arg.level.Scene_id, choseCards: this.ChoseCards, isTransLate } as any, () => {
      if (Fighting.Instance.playerId) {
        this.isPageOpen = false;
        this.openpageQueue();
        this.showUintInfo()
      }
    }, () => {
      this.isPageOpen = true;
    });
  }


  public openpageQueue() {
    const next = this.pageQueue.shift(); // 从队列头部取出第一个任务
    if (Fighting.Instance.fightType === FightType.Local && !next) {
      Fighting.Instance.resume();
      this.isSkillPageOpen = false;
      this.isUnitPageOpen = false;
    }
    if (next) next.bind(this)();
  }

  public updateFireLine(y: number, state: boolean) {
    this.FireLine.setPosition(this.FireLine.position.x, y, this.FireLine.position.z);
    // this.FireLine.active = state;
  }
  update(dt: number) {
    if (excel.Scene_Scene[this.arg.level.Scene_id].Scene_type == 5) {
      let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
      let allDamage: number = 0;
      Object.entries(map).forEach(([key, value]) => {
        allDamage += value;
      })
      this.node.getChildByPath('BaseUI/BossLJSH/HitNum').getComponent(Label).string = `${allDamage}`;
    }
    dt = dt * FightConfig.speed;
    if (Fighting.Instance.fightType === FightType.Local) {
      Fighting.Instance.updateFrame(dt);
    } else {
      FightController.Instance.update(dt);
    }
    if (this.timerState) {
      this.elapsedTime += dt;
    }
    this.timerBox.getComponent(EditBox).string = this.elapsedTime.toFixed(2).toString();

    this.updaetLevelProgress(dt);

    if (Fighting.Instance.isFighting()) {
      //加上加速时间
      this.UseTime += dt;
      if (this.UseTime >= 2) {
        if (!GM.GuideMgr.guideMap[10101].state && !GM.GuideMgr.guideMap[10101].boot) {
          Fighting.Instance.pause();
          GM.GuideMgr.setBoot([10101]);
          GM.EventMgr.Listen(["player.guideSystem.guideMap.10101.guideState"], () => {
            if (GM.player.guideSystem.guideMap[10101].guideState == 1) {
              //引导完成
              Fighting.Instance.resume();
            }
          }, this)
        }
      }
      if (this.UseTime >= 46) {
        if (!GM.GuideMgr.guideMap[10102].state && !GM.GuideMgr.guideMap[10102].boot) {
          Fighting.Instance.pause();
          GM.GuideMgr.setBoot([10102]);
          GM.EventMgr.Listen(["player.guideSystem.guideMap.10104.guideState"], () => {
            if (GM.player.guideSystem.guideMap[10102].guideState == 1) {
              //引导完成
              let page: Node = this.node.getChildByPath("BaseUI/Guideskill");
              let sprite: Sprite = page.getComponent(Sprite);
              let desc: Node = page.getChildByName("desc");
              page.on(Button.EventType.CLICK, () => {
                sprite.enabled = false;
                desc.active = false;
              })
              page.active = true;
              this.scheduleOnce(() => {
                sprite.enabled = false;
                desc.active = false;
                let effects: GeInfo[] = [];
                let cardInfo = excel.ActionCard_Build[1090001];
                effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
                this.scheduleOnce(() => {
                  page.active = false;
                  Fighting.Instance.chooseSkill(effects);
                }, 0.66);
                //  Fighting.Instance.chooseSkill(effects);
                //  GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, [1090001]);
                this.GuideAnim(1090001)
                Fighting.Instance.resume();
              }, 0.5);
            }
          }, this)
        }
      }
      this.UseTimelabel.string = Utils.formatSecondsToTime(this.UseTime);
    }

    // 更新怪物层级
    const monsters = [...MonsterMgr.Instance.monsterList].sort((a, b) => a.position.y === b.position.y ? a.wave - b.wave : b.position.y - a.position.y);
    monsters.forEach((monster, index) => {
      monster.renderComponent.node.setSiblingIndex(index);
    });

    // 更新小兵层级
    const team1 = SolidierMgr.Instance.team1.filter(one => one && one.active).sort((a, b) => {
      return b.position.y - a.position.y;
    });
    for (let index = 0; index < team1.length; index++) {
      const node = team1[index].renderComponent.node;
      node.setSiblingIndex(index);
    }
    const team2 = SolidierMgr.Instance.team2.filter(one => one && one.active).sort((a, b) => {
      return b.position.y - a.position.y;
    });
    for (let index = 0; index < team2.length; index++) {
      const node = team2[index].renderComponent.node;
      node.setSiblingIndex(index);
    }
    const team3 = SolidierMgr.Instance.team3.filter(one => one && one.active).sort((a, b) => {
      return b.position.y - a.position.y;
    });
    for (let index = 0; index < team3.length; index++) {
      const node = team3[index].renderComponent.node;
      node.setSiblingIndex(index);
    }
  }
  GuideAnim(skillID: number): void {
    let excelConfig = excel.ActionCard_Build[skillID];
    if (excelConfig.UnlockType >= 3) return;
    let anim: Node = this.node.getChildByPath("BaseUI/Guideskill/skillicon");

    let pos = new Vec3(0, 0, 0);



    let find = false;
    this.SkillsNode.children.forEach((item: Node) => {
      let slot = item.getComponent(SkillSlots);
      if (!find && slot == this.Skills[excelConfig.MainBuild]) {
        let worldPos = this.SkillsNode.getComponent(UITransform).convertToWorldSpaceAR(item.position);
        pos = this.node.getChildByPath('BaseUI').getComponent(UITransform).convertToNodeSpaceAR(worldPos);
        find = true;
      }
    })
    //新技能
    if (!find) {
      this.SkillsNode.children.forEach((item: Node) => {
        let slot = item.getComponent(SkillSlots);
        if (!find && !slot.lv) {
          let worldPos = this.SkillsNode.getComponent(UITransform).convertToWorldSpaceAR(item.position);
          pos = this.node.getChildByPath('BaseUI').getComponent(UITransform).convertToNodeSpaceAR(worldPos);
          find = true;
        }
      })
    }


    tween(anim)
      .to(0.66, { position: pos })
      .call(() => {
        anim.parent.active = false;
      })
      .start()
    tween(anim)
      .to(0.66, { scale: new Vec3(0, 0, 0) })
      .start()
  }
  playAudio(name: string) {
    GM.AudioMgr.playOneShot(`music/${name}`);
  }

  onClose(): void {
    Fighting.Instance.destroy();
    GM.AudioMgr.play(GM.AudioMgr.AudioData.BGM);
    GM.UIMgr.FindByClass(UIUnitChooseOneOfThree) && GM.UIMgr.Close(GM.UIMgr.FindByClass(UIUnitChooseOneOfThree));
    GM.UIMgr.FindByClass(UIChooseOneOfThree) && GM.UIMgr.Close(GM.UIMgr.FindByClass(UIChooseOneOfThree));
    GM.UIMgr.Close(this.node);
  }

  showSelectedSkillAnim(skillID: number) {
    let excelConfig = excel.ActionCard_Build[skillID];
    if (excelConfig.UnlockType >= 3) return;
    let anim = this.node.getChildByPath('BaseUI/AnimSkillSelected').getComponent(sp.Skeleton);
    anim.node.active = true;
    anim.setAnimation(0, 'animation', true);

    let pos = new Vec3(0, 0, 0);
    anim.node.setPosition(pos);

    if (excelConfig.MainBuild == 99999) {
      pos = this.node.getChildByPath('BaseUI/BulletSkill').getPosition();
    } else {
      let find = false;
      this.SkillsNode.children.forEach((item: Node) => {
        let slot = item.getComponent(SkillSlots);
        if (!find && slot == this.Skills[excelConfig.MainBuild]) {
          let worldPos = this.SkillsNode.getComponent(UITransform).convertToWorldSpaceAR(item.position);
          pos = this.node.getChildByPath('BaseUI').getComponent(UITransform).convertToNodeSpaceAR(worldPos);
          find = true;
        }
      })
      //新技能
      if (!find) {
        this.SkillsNode.children.forEach((item: Node) => {
          let slot = item.getComponent(SkillSlots);
          if (!find && !slot.lv) {
            let worldPos = this.SkillsNode.getComponent(UITransform).convertToWorldSpaceAR(item.position);
            pos = this.node.getChildByPath('BaseUI').getComponent(UITransform).convertToNodeSpaceAR(worldPos);
            find = true;
          }
        })
      }
    }

    tween(anim.node)
      .to(0.2, { position: pos })
      .call(() => {
        anim.node.active = false;
      })
      .start()
  }

  /* 播放受击抖动动画
  * @param targetNode 要播放抖动动画的节点
  * @param duration 动画持续时间，单位：秒
  * @param intensity 抖动强度，值越大抖动越剧烈
  */
  public playHitShakeAnimation(duration: number = 0.1, intensity: number = 1) {
    let targetNode = this.node.getChildByPath('FightContainer/GuangMu');
    const originalPos = targetNode.position.clone();
    const tweenCount = Math.floor(duration / 0.05); // 每 0.05 秒更新一次位置
    targetNode.setPosition(originalPos); // 动画结束后恢复原始位置
    Tween.stopAllByTarget(targetNode);
    tween(targetNode)
      .repeat(tweenCount,
        tween()
          .call(() => {
            const randomX = (Math.random() - 0.5) * 2 * intensity;
            const randomY = (Math.random() - 0.5) * 2 * intensity;
            targetNode.setPosition(originalPos.x + randomX, originalPos.y + randomY, originalPos.z);
          })
          .delay(0.05)
      )
      .call(() => {
        targetNode.setPosition(originalPos); // 动画结束后恢复原始位置
      })
      .start();
  }

  randomMonsterIdList(): number[] {//随机三个怪物id
    let normalMonsterTemplate = excel.Constant_constant[62].Value3;
    let newList = normalMonsterTemplate.flat();
    for (let i = newList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newList[i], newList[j]] = [newList[j], newList[i]];
    }
    return newList.slice(0, 3);
  }

  randomEssenceMonsterIdList(): number {//随机精英怪id
    let normalMonsterTemplate = excel.Constant_constant[63].Value3;
    let newList = normalMonsterTemplate.flat();
    const randomIndex = Math.floor(Math.random() * newList.length);
    return newList[randomIndex];
  }

  randomBossMonsterIdList(): number {//随机BOSS怪id
    let normalMonsterTemplate = excel.Constant_constant[64].Value3;
    let newList = normalMonsterTemplate.flat();
    const randomIndex = Math.floor(Math.random() * newList.length);
    return newList[randomIndex];
  }

  randomattIdList(): number[] {//随机三条属性id
    let newlist: number[] = [];
    let list1: number[] = [];
    let list2: number[] = [];
    let list3: number[] = [];
    Object.values(excel.Experience_AbyssLevelGE).forEach(it => {
      switch (it.type) {
        case 1:
          list1.push(it.ID);
          break;
        case 2:
          list2.push(it.ID);
          break;
        case 3:
          list3.push(it.ID);
          break;
      }
    })
    const random1 = list1[Math.floor(Math.random() * list1.length)];
    const random2 = list2[Math.floor(Math.random() * list2.length)];
    const random3 = list3[Math.floor(Math.random() * list3.length)];

    return [random1, random2, random3];
  }


  public openAbyssLevelDetail() {//打开深渊挑战怪物预览页面
    let monsteridList = this.randomMonsterIdList();
    let attidList = this.randomattIdList();
    let a = () => {
      Fighting.Instance.start();
      MonsterMgr.Instance.setAbyssMonsterData(monsteridList, this.randomEssenceMonsterIdList(), this.randomBossMonsterIdList());
      if (AbyssDataManager.Instance.getShenYuanChooseSkillLimit() < excel.Constant_constant[75].Value1) {
        this.openUIAbyssChooseOneOfThree(monsteridList, attidList);
      } else {
        let historyChoseCards = AbyssDataManager.Instance.getHistoryChoseCards();
        let effects: GeInfo[] = [];
        historyChoseCards.forEach((id) => {
          let cardInfo = excel.ActionCard_Build[id];
          effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
        });
        Fighting.Instance.chooseSkill(effects);
        GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, historyChoseCards);
      }
    }

    if (this.arg.level.Scene_id == excel.Constant_constant[67].Value3[0][0]) {
      a();
      return;
    }
    GM.UIMgr.Open(UIEnum.UIAbyssLevelDetail, {
      monsteridList: monsteridList,
      attidList: attidList
    } as any, a);
  }

  public whetheropenUITurntable(monsterID: number) {//打开技能转盘 
    if (this.arg.fightParams.levelType == LevelType.Abyss || this.arg.fightParams.levelType == LevelType.GuildBoss) {
      return;//深渊和公会boss不触发转盘
    }
    let monsterType = excel.Monster_Monster[monsterID].MonsterType;
    if (monsterType == 2 || monsterType == 3) {
      this.openUITurntable();
    }
  }

  public openUITurntable() {
    if (this.isPageOpen) {
      this.pageQueue.push(this.openUITurntable);
      return;
    }
    GM.UIMgr.Open(UIEnum.UITurntable, {
      fightType: this.arg.fightParams.fightType,
      choseCards: this.ChoseCards,
      skills: this.Skills
    } as any, () => {
      this.isPageOpen = false;
      Fighting.Instance.resume();
      this.openpageQueue();
    }, () => {
      this.isPageOpen = true;
      Fighting.Instance.pause();
    });
  }

  public openUIAbyssChooseOneOfThree(monsteridList: number[], attidList: number[]) {//打开深渊挑战技能选择页面
    let sceneInfo: PB_t_CheckPointInfo;
    if (this.arg.level.Scene_type == 1) {
      sceneInfo = GM.player.checkPoint.ordinary.Get(this.arg.level.Scene_id);
    } else {
      sceneInfo = GM.player.checkPoint.elite.Get(this.arg.level.Scene_id);
    }

    let ChoseCards2 = [...this.ChoseCards];

    GM.UIMgr.Open(UIEnum.UIAbyssChooseOneOfThree,
      { skills: this.Skills, choseCards: ChoseCards2, TypeID: this.ACDropGroup, monsteridList: monsteridList, level: this.arg.level, attidList: attidList } as any,
      () => {
        Fighting.Instance.resume();
      }, () => {
        Fighting.Instance.pause();
      });
  }

  public openUIAbyssChooseOneOfThreeGuildBoss() {//打开工会Boss挑技能选择页面
    let sceneInfo: PB_t_CheckPointInfo;
    if (this.arg.level.Scene_type == 1) {
      sceneInfo = GM.player.checkPoint.ordinary.Get(this.arg.level.Scene_id);
    } else {
      sceneInfo = GM.player.checkPoint.elite.Get(this.arg.level.Scene_id);
    }
    AbyssDataManager.Instance.removeHistoryChoseCards();
    AbyssDataManager.Instance.setShenYuanChooseSkillLimit(0);
    Fighting.Instance.start();
    GM.UIMgr.Open(UIEnum.UIAbyssChooseOneOfThree,
      { skills: this.Skills, choseCards: this.ChoseCards, TypeID: this.ACDropGroup, level: this.arg.level } as any,
      () => {
        Fighting.Instance.resume();
      }, () => {
        Fighting.Instance.pause();
      });
  }

}
