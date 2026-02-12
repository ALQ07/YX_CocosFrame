import { _decorator, Animation, Button, Color, color, Component, EditBox, EventKeyboard, EventTouch, Input, input, instantiate, KeyCode, Label, MotionStreak, Node, ProgressBar, sp, Sprite, Tween, tween, UIOpacity, UITransform, v3, Vec3, Widget } from 'cc';
import { DEBUG } from 'cc/env';
import { Random } from 'db://assets/plugin/Fighting/Math';
import { ColliderMgr } from 'db://assets/plugin/FightMgr/ColliderMgr/ColliderMgr';
import { FightEventList } from 'db://assets/plugin/FightMgr/FightEventMgr/FightEventList';
import FightEventMgr from 'db://assets/plugin/FightMgr/FightEventMgr/FightEventMgr';
import { SolidierMgr } from 'db://assets/plugin/FightMgr/SoldierMgr/SoldierMgr';
import UnitMgr from 'db://assets/plugin/FightMgr/UnitMgr/UnitMgr';
import { ConstantList } from 'db://assets/plugin/GAS/GASGen/GConstantLib';
import { MonsterList } from 'db://assets/plugin/GAS/GASGen/GMonsterLib';
import { ResetAllOptions } from 'db://assets/plugin/GAS/GASGen/GTriggerGeLib';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_CheckPointInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_CheckPointInfo';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import FightConfig, { SoldierSetting } from '../../../plugin/Fighting/FightConfig';
import FightController from '../../../plugin/Fighting/FightController';
import Fighting from '../../../plugin/Fighting/Fighting';
import UnitBullet from '../../../plugin/Fighting/Units/UnitBullet';
import UnitCore from '../../../plugin/Fighting/Units/UnitCore';
import UnitMonster from '../../../plugin/Fighting/Units/UnitMonster';
import UnitPlayer from '../../../plugin/Fighting/Units/UnitPlayer';
import UnitSoldier from '../../../plugin/Fighting/Units/UnitSoldier';
import { FightPlayerMgr } from '../../../plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { FightState, FightType, GeInfo, Ray, ShowType, UnitType, WaveInfo } from '../../../plugin/FightUtils';
import { UnitLists } from '../../../plugin/GAS/GASGen/GAbilityUnitLib';
import { AbyssDataManager } from '../Experience/AbyssDataManager';
import { UIGlobalRescueMain } from '../Experience/UIGlobalRescueMain';
import { UIRoleInviteGlobal } from '../Experience/UIRoleInviteGlobal';
import { UIMain } from '../Home/UIMain';
import { UIRoleInvite } from '../Home/UIRoleInvite';
import { MonsterMgr } from './../../../plugin/FightMgr/MonsterMgr/MonsterMgr';
import { LevelType } from './../../../plugin/FightUtils';
import { BulletAudio } from './BulletAudio';
import FightHelper from './FightHelper';
import { FightTxt } from './FightTxt';
import { GMTools } from './GMTools';
import NodePool from './NodePool';
import { SkillSlots } from './SkillSlots';
import { UIChooseOneOfThree } from './UIChooseOneOfThree';
import { PlayerInfo, UIFightResult } from './UIFightResult';
import { UITurntable } from './UITurntable';
import { UIUnitChooseOneOfThree } from './UIUnitChooseOneOfThree';
const { ccclass, property } = _decorator;

@ccclass('UIFight')
export class UIFight extends Component {
  @property(Node)
  private btnClose: Node = null;
  @property(Node)
  private btnSpeed: Node = null;
  @property(Node)
  private btnStopCreate: Node = null;
  @property(Node)
  private btnTimerStart: Node = null;
  @property(Node)
  private btnTimerClear: Node = null;
  @property(Node)
  private timerBox: Node = null;
  @property(Label)
  private txtSpeed: Label = null;
  @property(Node)
  private Bg: Node = null;
  @property(Sprite)
  private BgImg1: Sprite = null;
  @property(Sprite)
  private BgImg2: Sprite = null;
  @property(Node)
  private Exp: Node = null;
  @property(Node)
  private Monsters: Node = null;
  @property(Node)
  private BulletsUp: Node = null;
  @property(Node)
  private BulletsDown: Node = null;
  @property(Node)
  private FireLine: Node = null;
  @property(Node)
  private Team1: Node = null;
  @property(Node)
  private Team2: Node = null;
  @property(Node)
  private Team3: Node = null;
  @property(Node)
  private State: Node = null;
  @property(Node)
  private Texts: Node = null;
  @property(Node)
  private Wall: Node = null;
  @property(Node)
  private player1: Node = null;
  @property(Node)
  private player2: Node = null;
  @property(Node)
  private core1: Node = null;
  @property(Node)
  private core2: Node = null;
  @property(Label)
  private huDunText: Label = null;
  @property(Label)
  private jianShangText: Label = null;
  @property(Node)
  private TestTool: Node = null;
  @property(Node)
  private GMTools: Node = null;
  @property(Label)
  private lblPing: Label = null;

  // 位面探索独立ui(场景介绍)
  @property(Node)
  private skillIcon: Node = null;

  @property(Node)
  private skillTxt: Node = null;

  @property(Node)
  private skillBg: Node = null;

  //--------------------------BaseUI节点分割线----------------------
  @property(ProgressBar)
  private HpProgress: ProgressBar;
  @property(Label)
  private HPNum: Label;
  @property(ProgressBar)
  private EXPProgress: ProgressBar;
  @property(Label)
  private LvNum: Label;
  @property(Label)
  private TotalDamage: Label;
  @property(Label)
  private LevelName: Label;
  @property(Node)
  private StopBtn: Node;
  @property(Label)
  private UseTimelabel: Label;
  @property(Node)
  private LevelProgress: Node;
  @property(Node)
  private topProgress: Node;
  @property(Node)
  private SlideNode: Node;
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
  @property(Node)
  private AbyssNode: Node;
  @property(Node)
  private AbyssSkill: Node;

  private barColors: Color[] = null;
  private arg: {
    levelId: number,
    levelType: LevelType,
    expConfig: number[],
    playerId: number,
    ownerId: number,
    seed: number,
    fightType: FightType,
    startEffects: GeInfo[],
    staticEffects: GeInfo[],
    startMonsters: number[][],
    waves: WaveInfo[],
    allAttrs: { playerAttrs: { [key: number]: number }, soldierAttrs: { [key: number]: { [key: number]: number } } },
    onlineParams: { ownerId: number, roomId: string, ip: string, fightServer: string }
  };//战斗初始信息
  private WaveIndex: number = 0; //当前波数
  private Skills: { [key: number]: SkillSlots } = {};//当前玩家选择的技能  key:Skill表技能Id,
  private ChoseCards: number[] = []; //当前选择的选项数组
  private BulletSkillId: number = 0; //子弹技能Id
  private LastLv: number = 0; //暂停时上一个等级 
  private NowLv: number = 1; //当前等级 默认初始化1级
  private GetReward: any = null;//当前获得的奖励
  private originalPos: Vec3;
  //----------------------------------------------------------------

  private soldierWaves: (WaveInfo & { speed?: number })[] = [];
  private lastTriggerWave: number = null;
  // 小兵三选一是否打开
  private isUnitPageOpen: boolean = true;
  private isSkillPageOpen: boolean = false;
  private isPlayTranslation: boolean = false;
  private nodeSibling: Node[] = [];
  private pingResult = [];
  private elapsedTime: number = 0;
  private timerState: boolean = false;
  private figthTextList: { txt: string, showType: ShowType, pos: { x: number, y: number }, data?: any }[] = [];

  // 是否有三选一页面正在打开
  private isPageOpen: boolean = false;
  // 待执行的页面打开队列
  private pageQueue: Array<() => void> = [];
  private ACDropGroup: number = 0;

  //深渊挑战特殊属性id
  private abyssAttrIDS: number[] = [];

  protected onLoad(): void {
    this.arg = this.node.getComponent(UIComponent).arg;
    this.node.active = false;
    if (this.arg.levelType == LevelType.Normal) {
      GM.Network.SendMsg(11726, { stageId: this.arg.levelId }, (proto: number, data: any) => {

      }, this);
    }
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    this.initFightBg();
    this.setACDropGroup();
    this.InitBaseUI();
    GM.AudioMgr.play(GM.AudioMgr.AudioData.FightBGM);
    input.on(Input.EventType.TOUCH_START, () => {
      GM.Network.SendMsg(13600, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {

      }, this);
    }, this);
  }

  setACDropGroup() {
    const levelInfo = excel.Scene_Scene[this.arg.levelId];
    this.ACDropGroup = levelInfo.NormalACDropGroup;
    let checkPointInfo = GM.player.checkPoint.ordinary.Get(levelInfo.Scene_id);
    if (checkPointInfo.count != 0) {
      if (checkPointInfo.progress <= 0 && checkPointInfo.count == (excel.Constant_constant[59].Value1 - 1)) {
        this.ACDropGroup = levelInfo.LuckyACDropGroup;
      }
      if (Math.random() <= excel.Constant_constant[58].Value2) {
        this.ACDropGroup = levelInfo.LuckyACDropGroup;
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
          this.openUnitChoose()
        }
        break;
      case KeyCode.KEY_Q:
        this.openUITurntable();
        break;
      case KeyCode.KEY_L:
        FightConfig.isShoot = !FightConfig.isShoot;
        break;
      case KeyCode.KEY_I:
        if (GM.UIMgr.FindByClass(UIFightResult)) return;
        Fighting.Instance.gameOver(false, 1, false);
        break;
      case KeyCode.KEY_N:
        if (GM.UIMgr.FindByClass(UIFightResult)) return;
        Fighting.Instance.gameOver(true, 1, false);
        break;
    }
  }

  start() {
    //开始战斗
    if (UIRoleInvite._instance) {
      //存在主界面
      if (GM.UIMgr.FindByClass(UIGlobalRescueMain)) {
        GM.Network.SendMsg(11728, { sceneType: this.arg.levelType, isTeamUp: UIRoleInviteGlobal._instance.teamFlag ? 1 : 0 }, (proto: number, data: any) => {

        }, this)
      } else {
        GM.Network.SendMsg(11728, { sceneType: this.arg.levelType, isTeamUp: UIRoleInvite._instance.teamFlag ? 1 : 0 }, (proto: number, data: any) => {

        }, this)
      }
    }
    this.TestTool.active = FightConfig.isTest;
    this.GMTools.active = this.arg.levelType == LevelType.GM;
    Fighting.Instance.init(this, this.arg);
    this.handleSoldierWaves();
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
      Fighting.Instance.pause();
      let player1: PlayerInfo = {
        info: GM.player.playerInfo,
        skill: null
      }
      const levelInfo = excel.Scene_Scene[this.arg.levelId];
      let FightData = {
        levelId: levelInfo.Scene_id,
        lv: this.NowLv,
        progress: this.HpProgress.progress,
        reward: this.GetReward,
        players: [
          player1,
        ],
        fightType: this.arg.fightType,
        levelType: this.arg.levelType
      }
      if (this.LastLv == this.NowLv) {
        GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any, () => Fighting.Instance.resume());
      } else {
        if (this.arg.levelType == LevelType.Abyss) {
          GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any, () => Fighting.Instance.resume());
        } else {
          GM.Network.SendMsg(11722, { stageId: levelInfo.Scene_id, lv: this.NowLv }, (proto: number, data: any) => {
            if (data.errCode === 0) {
              FightData.reward = data.rewards;
              this.GetReward = data.rewards;
              GM.UIMgr.Open(UIEnum.UIFightPause, { FightData } as any, () => Fighting.Instance.resume());
            }
          }, this);
        }
      }
      this.LastLv = this.NowLv;
    })

    this.updateSpeed();
    this.btnSpeed.on(Button.EventType.CLICK, () => {
      if (GM.player.checkPoint.ordinary.Get(this.arg.levelId).progress == 0) {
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
    let emoteBtn = this.node.getChildByPath("BaseUI/LeftBtnGroup/EmoteBtn");
    emoteBtn.active = this.arg.levelType !== LevelType.Global;
    emoteBtn.on(Button.EventType.CLICK, () => {
      const type = 1
      GM.UIMgr.Open(UIEnum.UILevelDetail, { id: this.arg.levelId, type: type } as any, () => Fighting.Instance.resume(), () => Fighting.Instance.pause());
    }, this);
    this.updateTotalTime(0);
    this.SlideNode.on(Node.EventType.TOUCH_END, this.changeGunDir, this);
    // 位面技能展示
    this.GlobalSkill();
  }

  changeGunDir(event: EventTouch) {
    const fightContainer = this.SlideNode.parent;
    const worldLocation = event.getUILocation();
    const asc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(this.arg.playerId);
    const localLocation = fightContainer.getComponent(UITransform).convertToNodeSpaceAR(v3(worldLocation.x, worldLocation.y, 0));
    const origin = { x: asc.unit.position.x + FightConfig.shootPos.x, y: asc.unit.position.y };
    const direction = { x: localLocation.x - origin.x, y: localLocation.y - origin.y };
    const ray: Ray = { origin, direction };
    const target = ColliderMgr.Instance.raycast(ray);
    if (!target) return;
    if (Fighting.Instance.fightType == FightType.Online) {
      FightController.Instance.sendFrameData('focus', { playerId: Fighting.Instance.playerId, ray });
    } else {
      FightEventMgr.Instance.Emit(FightEventList.BULLET_DIRCHANGED, { playerId: Fighting.Instance.playerId, target: target?.collider?.unitBase });
    }
  }

  showAbyssNode() {
    if (this.arg.levelType == LevelType.Abyss) {
      const layer = GM.player.abyss?.nowLv;
      this.node.getChildByPath("BaseUI/ExpProgressBar").active = false;
      this.node.getChildByPath("BaseUI/LeftBtnGroup/EmoteBtn").active = false;
      this.AbyssNode.active = true;
      this.LevelName.string = `第${layer}层`;
      this.abyssAttrIDS = AbyssDataManager.Instance.getRandomattrIds();
      this.abyssAttrIDS.forEach((id, index) => {
        let attData = excel.Experience_AbyssLevelGE[id];
        let node = this.AbyssSkill.children[index];
        let icon = node.getChildByPath("icon").getComponent(Sprite);
        Utils.setSpriteFrame(icon, "UI/BulletFrame/Settlement/" + attData.icon);
        node.on(Button.EventType.CLICK, () => {
          GM.UIMgr.Open(UIEnum.UIAbyssSkillDescTip, id as any);
        });
      })
    }
  }

  showLoading(txt?: string) {
    GM.UIMgr.ShowLoading(txt);
  }

  hideLoading() {
    GM.UIMgr.HideLoading();
  }

  initFightBg() {
    const level = excel.Scene_Scene[this.arg.levelId];
    Utils.setSpriteFrame(this.BgImg1, `UI/FightBg/${level.scene_no}`, SpriteType.default, () => {
      this.node.active = true;
    });
    Utils.setSpriteFrame(this.BgImg2, `UI/FightBg/${level.scene_no}`);
  }

  InitBaseUI() {
    this.updateSpeed();
    this.updatearg();
    this.updateLevel(1);
    this.showUintInfo();
    this.showAbyssNode();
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

    if (this.arg.levelType == LevelType.Abyss) {
      this.node.getChildByPath('BaseUI/UnitProgressBar').active = false;
    }

    if (this.arg.levelType == LevelType.GM) {
      this.node.getChildByPath('BaseUI/UnitProgressBar').active = false;
      this.node.getChildByPath('BaseUI/LeftBtnGroup').active = false;
      this.node.getChildByPath('BaseUI/di').active = false;
      this.node.getChildByPath('BaseUI/LevelName').active = false;
      this.node.getChildByPath('BaseUI/ExpProgressBar').active = false;
      this.TestTool.active = false;
    }
    // this.Wall.getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
    //   if (entry.animation.name == 'guangmu02') {
    //     this.updateWallAnimation();
    //   }
    // })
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
    const level = excel.Scene_Scene[this.arg.levelId];
    this.txtSpeed.string = `x${FightConfig.speed}`;
    this.btnSpeed.getChildByPath('select').active = FightConfig.speed > 1;
    this.btnSpeed.getChildByPath('lock').active = GM.player.checkPoint.ordinary.Get(level.Scene_id).progress == 0;
  }

  public bindNode(unit: UnitType) {
    let obj: Node;
    if (unit instanceof UnitPlayer) {
      obj = this.player1;
      if (unit.id !== this.arg.ownerId) {
        obj = this.player2;
      }
      let spearId = GM.player.spearTrainingList[1] == 0 ? 999999 : GM.player.spearTrainingList[1];
      let spearCfg = excel.Spear_SpearSkin[spearId];
      let spearResCfg = excel.Spear_SkinRes[spearCfg.Skin_id]//武器配置表
      Utils.setSpriteFrame(obj.getChildByPath('Skin/spearImage'), spearResCfg.FightShowRes, SpriteType.spearFightShow);
      const spine = obj.getChildByPath('Skin').getComponent(sp.Skeleton);
      spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        if (entry.animation.name !== 'Idle') {
          spine.setAnimation(0, 'Idle', true);
        }
      });
    }
    if (unit instanceof UnitCore) {
      obj = this.core1;
      if (unit.id !== this.arg.ownerId) {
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
        child.active = child.name == 'Skin' || child.name == 'buff';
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
      spine && spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        if (entry.animation.name !== 'idle' && entry.animation.name !== 'walk') {
          spine.setAnimation(0, 'idle', true);
        }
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
          if (entry.animation.name !== 'idle' && entry.animation.name !== 'walk') {
            spine.setAnimation(0, 'idle', true);
          }
        });
      });
    }
    if (unit instanceof UnitBullet) {
      const bulletAudio = obj.getComponent(BulletAudio);
      if (bulletAudio) {
        bulletAudio.init();
      }
    }
    if (unit instanceof UnitPlayer || unit instanceof UnitMonster || unit instanceof UnitSoldier) {
      obj.off(Node.EventType.TOUCH_END);
      obj.on(Node.EventType.TOUCH_END, () => {
        this.GMTools.getComponent(GMTools).setEditorFromUnit(unit);
        const Attributes: { [key: number]: { value: number, maxValue: number } } = {};
        for (const [key, value] of unit.asc.AttributeAggregators.entries()) {
          Attributes[key] = { value: value.base.CurrentValue, maxValue: value.base.MaxValue };
        };
        const Abilities = unit.asc.AbilityContainer.AbilitySpecs();
        const GameplayEffects = unit.asc.GameplayEffectContainer.GameplayEffects();
        const Tags = unit.asc.GameplayTagAggregator.fixedTags();
        const info = { Abilities, Attributes, GameplayEffects, Tags }
        console.log(info);
        // console.log(JSON.stringify({ id: unit.id, wave: MonsterMgr.Instance.getWaveInfo(unit.waveId), attr, baseAttr }));
      });
    }
  }

  public bossAppear = (id: number) => {
    if (!excel.Monster_Monster[id] || this.arg.levelType == LevelType.ZhongMo) {
      return;
    }
    const isBoss = excel.Monster_Monster[id].MonsterType == 3;
    if (isBoss) {
      this.BossAppear.active = true;
      let spine = this.BossAppear.getChildByPath('anim').getComponent(sp.Skeleton);
      spine.setAnimation(0, 'animation', false);
      spine.setCompleteListener((entry: sp.spine.TrackEntry) => {
        this.BossAppear.active = false;
      })
    }
  }

  // 更新单位位置
  public updateUnitPosition = (unit: UnitType) => {
    const node = (unit.renderComponent.node as Node);
    node.setPosition(unit.position.x, unit.position.y, 0);
  }

  // 更新单位旋转
  public updateUnitRotation = (unit: UnitType) => {
    (unit.renderComponent.node as Node).setRotationFromEuler(0, 0, unit.rotation);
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
    if (!unit.active) return;
    let hpBar: Node;
    let progress = 0;
    hp = Math.max(hp, 0);
    if (unit instanceof UnitSoldier) {
      hpBar = (unit.renderComponent.node as Node).getChildByPath('SoldierHpBar');
      if (hp !== maxHp) {
        hpBar.active = true;
      }
      // hpBar.active = hp !== maxHp;
      progress = hp / maxHp;
    }
    if (unit instanceof UnitMonster) {
      const monsterInfo = MonsterList[unit.id];
      const levelConfig = excel.Scene_Scene[this.arg.levelId];
      // 精英或boss
      if (monsterInfo.type === 2 || monsterInfo.type === 3) {
        if (monsterInfo.type === 2) {
          hpBar = (unit.renderComponent.node as Node).getChildByPath('JingYingHpBar');
          hpBar.active = true;
        } else {
          hpBar = (unit.renderComponent.node as Node).getChildByPath('BossHpBar');
          // 终末危机boss不显示血条
          hpBar.active = this.arg.levelType !== LevelType.ZhongMo;
        }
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
        if (hp !== maxHp) {
          hpBar.active = true;
        }
        progress = hp / maxHp;
      }
    }
    hpBar.getComponent(ProgressBar).progress = progress;
  }

  // 播放单位动画
  public playUnitAnimate = (unit: UnitType, name: string, loop: boolean = false) => {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    const spine = spineNode.getComponent(sp.Skeleton);
    if (!unitNode || !spineNode || !spineNode.active || !spine) return false;
    spine.setAnimation(0, name, loop);
    return true;
  }

  // 暂停所有单位动画
  public pauseAllUnitAnimate = () => {
    UnitMgr.Instance.units.forEach(unit => {
      if (unit instanceof UnitMonster || unit instanceof UnitPlayer || unit instanceof UnitSoldier || unit instanceof UnitBullet) {
        const node = (unit.renderComponent.node as Node);
        node.getComponentsInChildren(sp.Skeleton).forEach(spine => {
          spine.paused = true;
        })
      }
    })
  }

  // 恢复所有单位动画
  public resumeAllUnitAnimate = () => {
    UnitMgr.Instance.units.forEach(unit => {
      if (unit instanceof UnitMonster || unit instanceof UnitPlayer || unit instanceof UnitSoldier || unit instanceof UnitBullet) {
        const node = (unit.renderComponent.node as Node);
        node.getComponentsInChildren(sp.Skeleton).forEach(spine => {
          spine.paused = false;
        })
      }
    })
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

  // 播放治疗动画
  public playCureAnimate = (soldier: UnitSoldier, target: UnitSoldier, time: number) => {
    const cure = (soldier.renderComponent.node as Node).getChildByPath('Cure');
    const start = { x: 30, y: 30 };
    const dtx = target.position.x - soldier.position.x;
    const dty = target.position.y + target.teamPos - soldier.position.y - soldier.teamPos;
    const end = { x: start.x + dtx, y: start.y + dty };
    Tween.stopAllByTarget(cure);
    cure.getComponent(MotionStreak).reset();
    cure.getChildByName('Trail_03').getComponent(MotionStreak).reset();
    cure.active = true;
    let pos = v3(start.x, start.y);
    tween(cure).set({ position: v3(start.x, start.y) })
      .parallel(
        tween(pos).to(time, { x: end.x }, { easing: 'linear', onUpdate: () => { cure.position = pos } }),
        tween(pos).to(time * 0.5, { y: end.y + 120 }, { easing: 'quadOut', onUpdate: () => { cure.position = pos } }).to(time * 0.5, { y: end.y }, { easing: 'quadIn', onUpdate: () => { cure.position = pos } }).call(() => {
          pos = null;
          cure.active = false;
        })
      ).start();
  }

  // 播放增益动画
  public playBuffAnimate = (unit: UnitType) => {
    const buff = (unit.renderComponent.node as Node).getChildByPath('SoldierBuff');
    buff.active = true;
    const anima = buff.getChildByName('huixue').getComponent(Animation);
    anima.play();
  }

  public stopAction(unit: UnitMonster) {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    const spine = spineNode.getComponent(sp.Skeleton);
    if (!unitNode || !spineNode || !spineNode.active || !spine) return;
    spine.paused = true;
  }

  public resumeAction(unit: UnitMonster) {
    const unitNode = (unit.renderComponent.node as Node);
    const spineNode = unitNode.getChildByPath('Skin');
    const spine = spineNode.getComponent(sp.Skeleton);
    if (!unitNode || !spineNode || !spineNode.active || !spine) return;
    spine.paused = false;
  }

  // 添加飘字
  public addText(txt: string, showType: ShowType, pos: { x: number, y: number }, data?: any) {
    this.figthTextList.push({ txt, showType, pos, data });
  }

  private updateText() {
    const len = Math.min(20, this.figthTextList.length);
    for (let i = 0; i < len; i++) {
      const params = this.figthTextList.shift();
      const text = NodePool.Instance.getTextNode();
      if (text) {
        this.Texts.addChild(text);
        text.getComponent(FightTxt).init(params.txt, params.showType, params.pos, params.data);
      }
    }
  }

  // 添加状态特效
  public addState(type: string, pos: { x: number, y: number }) {
    const state = NodePool.Instance.getStateNode(type);
    if (!state) return;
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
    if (!exp) return;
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
    const cure = unitNode.getChildByPath('Cure');
    if (cure) {
      Tween.stopAllByTarget(unitNode.getChildByPath('Cure').position);
    }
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
    const targetNode = (target.renderComponent.node as Node);
    targetNode.getChildByName('buff').addChild(buff);
    if (buff.getComponentInChildren(sp.Skeleton)) {
      const sizeScale = (targetNode.getComponent(UITransform).contentSize.width / buff.getChildByName('body').getComponent(UITransform).contentSize.width);
      buff.scale = { ...targetNode.scale, x: targetNode.scale.x * sizeScale, y: targetNode.scale.y * sizeScale };
    } else {
      buff.scale = v3(1, 1, 1);
    }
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
    maxHp = Math.ceil(maxHp);
    hp = Math.ceil(hp);
    hp = hp <= 0 ? 0 : hp;
    this.HPNum.string = `${hp}/${maxHp}`;
    let oldProgress = this.HpProgress.progress;
    let newProgress = hp / maxHp;
    this.HpProgress.progress = newProgress;
    this.HpProgress.node.active = true;
    if (hp / maxHp > 0.5) {
      this.HpProgress.barSprite.node.children[0].active = true;
      this.HpProgress.barSprite.node.children[1].active = false;
    } else {
      this.HpProgress.barSprite.node.children[0].active = false;
      this.HpProgress.barSprite.node.children[1].active = true;
    }
    this.updateWallAnimation(oldProgress, newProgress);
  }

  updateWallAnimation(oldProgress: number = 1, newProgress: number = 1) {
    let anim = this.Wall.getComponent(sp.Skeleton);
    if (newProgress <= 0.25) {
      if (oldProgress > 0.25) {
        anim.setAnimation(0, 'suilie3', true);
      }
    } else if (newProgress > 0.25 && newProgress <= 0.5) {
      if (oldProgress > 0.5) {
        anim.setAnimation(0, 'suilie02', true);
      }
    } else if (newProgress > 0.5 && newProgress <= 0.75) {
      if (oldProgress > 0.75) {
        anim.setAnimation(0, 'suilie01', true);
      }
    } else {
      if (oldProgress === 1 && newProgress === 1) {
        anim.setAnimation(0, 'guangmu01', true);
      }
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
    const levelConfig = excel.Scene_Scene[this.arg.levelId];
    if (levelConfig.Scene_type == LevelType.Normal || levelConfig.Scene_type == LevelType.Hard) {
      this.LevelName.string = `${levelConfig.scene_order}.${levelConfig.Scene_name}`;
    } else {
      this.LevelName.string = levelConfig.Scene_name;
    }
  }

  /**
   * 刷新波次
   * @param wave 当前波次
   */
  public updateWave(wave: number) {
    this.WaveIndex = wave;
    const levelConfig = excel.Scene_Scene[this.arg.levelId];
    if (levelConfig.UnitChooseWaves.includes(this.WaveIndex)) {
      FightPlayerMgr.Instance.showUnitSelect();
    }
  }

  public playAttackedAnimation(unit: UnitMonster | UnitSoldier) {
    if (!unit.renderComponent.node.isValid) return;
    const skin = (unit.renderComponent.node as Node).getChildByPath('Skin').getComponent(sp.Skeleton);
    Tween.stopAllByTarget(skin);
    tween(skin).set({ color: color(255, 60, 60, 255) }).delay(0.2).set({ color: color(255, 255, 255, 255) }).start();
  }


  handleSoldierWaves() {
    if (this.arg.levelType == LevelType.GM) return;
    if (excel.Scene_Scene[this.arg.levelId].Scene_type == 2) {
      this.LevelProgress.children.forEach(item => {
        Utils.setSpriteFrame(item.getChildByPath('reward/normal'), '进度icon_13', SpriteType.battle);
        Utils.setSpriteFrame(item.getChildByPath('reward/next'), '进度icon_13', SpriteType.battle);
      })
    }
    this.topProgress.getChildByPath('progress/Bar').active = false;
    const originalWaves = excel.Scene_Scene[this.arg.levelId].UnitChooseWaves;
    const maxWave = Math.max(...this.arg.waves.map(item => item.wave));
    const waves = [...originalWaves];
    waves[0] != 1 && waves.unshift(1);
    waves[waves.length - 1] != maxWave && waves.push(maxWave);

    this.soldierWaves = [...this.arg.waves];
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

  // 平移动画
  translateTween() {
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
        const itemPosition = item.position.clone();
        tween(item)
          .parallel(
            tween(item).to(1, { position: v3(itemPosition.x, itemPosition.y - 191, itemPosition.z) }),
            tween(uiOpacity).to(0.8, { opacity: 0 }, { easing: 'sineOut' })
          )
          .call(() => {
            item.getChildByPath('reward/on').active = false;
            // item.getChildByPath('reward/normal').active = false;
            item.active = false;
            item.getChildByPath('reward/get').active = false;
            item.setSiblingIndex((index + 2) % 3);
            item.setPosition(position[(index + 2) % 3]);
            uiOpacity.opacity = 255;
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

  /**
   * 刷新关卡进度条
   * @param dt 帧间隔
   */
  public updaetLevelProgress(dt: number) {
    if (this.arg.levelType == LevelType.GM) return;
    if (this.soldierWaves.length <= 3) return;
    const originalWaves = excel.Scene_Scene[this.arg.levelId].UnitChooseWaves;
    const maxWave = Math.max(...this.arg.waves.map(item => item.wave));
    const isElite = excel.Scene_Scene[this.arg.levelId].Scene_type == 2;
    const isOnline = this.arg.fightType == FightType.Online;

    if ((this.isSkillPageOpen || this.pageQueue.length > 0) && !isOnline) return;

    if (isElite) {
      // 记录上一次触发的波数
      if (!this.lastTriggerWave) {
        this.lastTriggerWave = 0;
      }
      if (originalWaves.includes(this.WaveIndex) &&
        this.WaveIndex < this.soldierWaves[this.soldierWaves.length - 2].wave &&
        this.lastTriggerWave !== this.WaveIndex) {
        this.lastTriggerWave = this.WaveIndex;
        this.translateTween();
      }
    } else {
      if (originalWaves.includes(this.WaveIndex) && this.isUnitPageOpen && this.WaveIndex < this.soldierWaves[this.soldierWaves.length - 2].wave) {
        this.LevelProgress.children[1].getChildByPath('reward/on').active = true;
        const currentScale = this.LevelProgress.children[1].getChildByPath('reward/on').scale;
        const scaleIncrementPerFrame = (1.4 - 1) / 5;
        const newScale = Math.min(currentScale.x + scaleIncrementPerFrame, 1.4);
        this.LevelProgress.children[1].getChildByPath('reward/on').setScale(newScale, newScale, 1);

        this.LevelProgress.children[1].getChildByPath('reward/normal').active = false;
        return this.isPlayTranslation = false;
      }
    }

    if (!isElite && originalWaves.includes(this.WaveIndex) && !this.isPlayTranslation && this.WaveIndex < this.soldierWaves[this.soldierWaves.length - 2].wave) {
      this.isPlayTranslation = true;
      this.translateTween();
    }

    // 顶部
    this.topProgress.getChildByPath('wave').getComponent(Label).string = `${maxWave}`;
    // this.topProgress.getChildByPath('reward/next').active = this.WaveIndex < maxWave && originalWaves.includes(maxWave);
    // this.topProgress.getChildByPath('reward/on').active = this.WaveIndex == maxWave && originalWaves.includes(maxWave);
    this.topProgress.getChildByPath('reward/get').active = this.WaveIndex >= maxWave;
    this.topProgress.getChildByPath('reward/normal').active = this.WaveIndex < maxWave && !originalWaves.includes(maxWave);

    if (this.WaveIndex >= this.soldierWaves[this.soldierWaves.length - 2]?.wave) {
      if (isElite) {

      } else {
        if (this.isSkillPageOpen && this.isUnitPageOpen) return;
      }
      // 顶部进度执行
      this.LevelProgress.children[1].getChildByPath('reward/on').active = false;
      this.LevelProgress.children[1].getChildByPath('reward/get').active = true;
      this.LevelProgress.children[1].getChildByPath('reward/get').active = true;
      this.LevelProgress.children[1].getChildByPath('progress/Bar').active = false;
      this.topProgress.getChildByName('progress').active = true;
      this.topProgress.getChildByPath('progress/Bar').active = true;
      let progressBar = this.topProgress.getChildByPath('progress').getComponent(ProgressBar);
      progressBar.progress += this.soldierWaves[this.soldierWaves.length - 1].speed * dt;
      return;
    }


    // 循环
    let currentWaves: (WaveInfo & {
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
    if (level > this.NowLv) {
      GM.Network.SendMsg(11727, { stageId: this.arg.levelId, lv: level }, (proto: number, data: any) => {
      }, this);
    }
    this.NowLv = level;
    this.LvNum.string = `${level}级`;
  }

  /**
   * 刷新经验
   * @param exp 当前经验
   * @param maxExp 最大经验
   */
  public updateExp(exp: number, maxExp: number) {
    if (FightConfig.isGM) return;
    this.EXPProgress.progress = exp / maxExp;
    this.EXPProgress.node.active = this.arg.levelType !== LevelType.Abyss && this.arg.levelType !== LevelType.ZhongMo && this.arg.levelType !== LevelType.GuildBoss;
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
    if (!this.EXPProgress.node.active) return;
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
      if (Fighting.Instance.state == FightState.Stop) return;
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
            slot.Init(parseInt(key), this.Bg.parent);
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
            slot.Init(parseInt(key), this.Bg.parent);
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
      const span = (height - 2400) / 2;
      y += dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove;
      if (y > span) {
        y -= height / 2;
      }
      this.Bg.setPosition(this.Bg.position.x, y, this.Bg.position.z);
    }
    if (Fighting.Instance.bgMove < 0) {
      let y = this.Bg.position.y;
      const span = (height - 2400) / 2;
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

  public openSkillChoose() {
    if (Fighting.Instance.state == FightState.Stop) { return };
    if (this.isPageOpen) {
      this.pageQueue.push(this.openSkillChoose);
      return;
    }
    this.isSkillPageOpen = true;
    let sceneInfo: PB_t_CheckPointInfo;
    const levelInfo = excel.Scene_Scene[this.arg.levelId];
    if (levelInfo.Scene_type == 1) {
      sceneInfo = GM.player.checkPoint.ordinary.Get(levelInfo.Scene_id);
    } else {
      sceneInfo = GM.player.checkPoint.elite.Get(levelInfo.Scene_id);
    }
    GM.UIMgr.Open(UIEnum.UIChooseOneOfThree, { skills: this.Skills, choseCards: this.ChoseCards, TypeID: this.ACDropGroup, sceneType: levelInfo.Scene_type } as any, () => {
      this.isPageOpen = false;//页面关闭
      Fighting.Instance.resume();
      this.openpageQueue();
    }, () => {
      Fighting.Instance.pause();
      this.isPageOpen = true;//页面打开
      this.isSkillPageOpen = true;
    });
  }

  public openUnitChoose(isTransLate: boolean = false) {
    if (Fighting.Instance.state == FightState.Stop) { return };
    if (FightConfig.soldierSetting !== SoldierSetting.Normal) return;
    let anim = this.node.getChildByPath('BaseUI/AnimBinSkillAppear').getComponent(sp.Skeleton);
    anim.node.active = true;
    anim.setAnimation(0, 'animation', false);
    anim.setCompleteListener((entry: sp.spine.TrackEntry) => {
      anim.node.active = false;
      if (this.isPageOpen) {
        this.pageQueue.push(() => this.openUnitChoose(isTransLate));
        return;
      }
      this.isUnitPageOpen = true;
      if (Fighting.Instance.state == FightState.Stop) return;
      GM.UIMgr.Open(UIEnum.UIUnitChooseOneOfThree, { skills: this.Skills, levelId: this.arg.levelId, choseCards: this.ChoseCards, isTransLate } as any, () => {
        if (this.arg.playerId) {
          this.isPageOpen = false;
          Fighting.Instance.resume();
          this.openpageQueue();
          this.showUintInfo()
        }
      }, () => {
        Fighting.Instance.pause();
        this.isPageOpen = true;
      });
    });
  }

  public openpageQueue() {
    if (Fighting.Instance.state == FightState.Stop) { return };
    const next = this.pageQueue.shift(); // 从队列头部取出第一个任务
    if (!next) {
      this.isSkillPageOpen = false;
      this.isUnitPageOpen = false;
    }
    if (next) next.bind(this)();
  }

  public updateFireLine(y: number, state: boolean) {
    this.FireLine.parent.setPosition(this.FireLine.parent.position.x, y, this.FireLine.parent.position.z);
    this.FireLine.parent.active = state;
    this.Wall.active = !state;
  }

  public updateTotalTime(totalTime: number) {
    if (totalTime >= 95) {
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
              let cardInfo = excel.ActionCard_Build[1050001];
              effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
              this.scheduleOnce(() => {
                page.active = false;
                Fighting.Instance.chooseSkill(effects);

              }, 0.66);
              this.GuideAnim(1050001);
              Fighting.Instance.resume();
            }, 0.5);
          }
        }, this)
      }
    }
    if (this.arg.levelType !== LevelType.ZhongMo) {
      this.UseTimelabel.string = Utils.formatSecondsToTime(totalTime);
    } else {
      this.UseTimelabel.string = Utils.formatSecondsToTime(ConstantList[94].Value1 - totalTime);
    }
  }

  public updateTotalDamage() {
    let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
    let allDamage: number = 0;
    Object.entries(map).forEach(([key, value]) => {
      allDamage += value;
    });
    this.TotalDamage.node.parent.active = this.arg.levelType == LevelType.ZhongMo || this.arg.levelType == LevelType.GuildBoss;
    this.TotalDamage.string = Utils.GetBigNumTxt(allDamage);
  }

  public updateMonstersLayer() {
    // 更新怪物层级
    const monsters = MonsterMgr.Instance.monsterList.slice().sort((a, b) => a.position.y === b.position.y ? a.wave - b.wave : b.position.y - a.position.y);
    monsters.forEach((monster, index) => {
      // 仅在索引变化时才更新，避免频繁修改节点层级
      if (monster.renderComponent.node.getSiblingIndex() !== index) {
        monster.renderComponent.node.setSiblingIndex(index);
      }
    });
  }

  public updateSoldiersLayer() {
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

  update(dt: number) {
    this.updateText();
    this.updateTotalDamage();
    dt = dt * FightConfig.speed;
    if (this.arg.fightType === FightType.Local) {
      Fighting.Instance.updateFrame(dt);
    } else {
      FightController.Instance.update(dt);
    }
    if (this.timerState) {
      this.elapsedTime += dt;
    }
    this.timerBox.getComponent(EditBox).string = this.elapsedTime.toFixed(2).toString();
    this.updaetLevelProgress(dt);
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

  public gameOver(result: boolean, hpProgress: number, isExit: boolean) {
    let player1: PlayerInfo = {
      info: GM.player.playerInfo,
      skill: null
    }
    console.log('战斗结束:' + result ? '胜利' : '失败');
    if (!FightConfig.isTest && !FightConfig.isGM) {
      if (Fighting.Instance.levelType == LevelType.Abyss) {
        let value = 1;
        if (result) {
          AbyssDataManager.Instance.pass();//胜利次数
        } else {
          value = 0;
          AbyssDataManager.Instance.setNextFight(false);//失败后不继续战斗
        }
        if (Fighting.Instance.levelId == excel.Constant_constant[67].Value3[0][0]) {
          if (!result) {
            GM.UIMgr.Open(UIEnum.UIFightResult, {
              deadSoldiers: SolidierMgr.Instance.deadSoliers,
              progress: 1,
              result: result,
              reward: AbyssDataManager.Instance.getReward(),
              players: [player1],
              stageId: Fighting.Instance.levelId,
              levelType: Fighting.Instance.levelType,
              totalDamage: Fighting.Instance.getTotalDamage()
            } as any);
            UIMain.guidePage.set(UIEnum.UIFightResult.name, true);
            this.onClose();
            return;
          }
          //胜利,继续下一关
          AbyssDataManager.Instance.openAbyssUIFight(true);
          this.showAbyssNode();
          MonsterMgr.Instance.setRandomIds();
          let monsteridList = MonsterMgr.Instance.normalRandomIds;
          // 若技能未满且非特殊关卡时需要选择技能
          if (AbyssDataManager.Instance.getShenYuanChooseSkillLimit() < excel.Constant_constant[75].Value1 && Fighting.Instance.levelId != excel.Constant_constant[67].Value3[0][0]) {
            this.openUIChooseTwoOfFour(5, monsteridList, this.abyssAttrIDS);
          }
        } else {
          GM.Network.SendMsg(11740, {
            function: 101,
            op: 1,
            value: value,
          }, (proto, data: any) => {
            if (data.code == 0) {
              AbyssDataManager.Instance.addReward(data.player.reward)
              if (!result) {
                GM.UIMgr.Open(UIEnum.UIFightResult, {
                  deadSoldiers: SolidierMgr.Instance.deadSoliers,
                  progress: 1,
                  result: result,
                  reward: AbyssDataManager.Instance.getReward(),
                  players: [player1],
                  stageId: Fighting.Instance.levelId,
                  levelType: Fighting.Instance.levelType,
                  totalDamage: Fighting.Instance.getTotalDamage()
                } as any);
                UIMain.guidePage.set(UIEnum.UIFightResult.name, true);
                this.onClose();
                return;
              }
              //胜利,继续下一关
              AbyssDataManager.Instance.openAbyssUIFight(true);
              this.showAbyssNode();
              MonsterMgr.Instance.setRandomIds();
              let monsteridList = MonsterMgr.Instance.normalRandomIds;
              // 若技能未满且非特殊关卡时需要选择技能
              if (AbyssDataManager.Instance.getShenYuanChooseSkillLimit() < excel.Constant_constant[75].Value1 && Fighting.Instance.levelId != excel.Constant_constant[67].Value3[0][0]) {
                this.openUIChooseTwoOfFour(5, monsteridList, this.abyssAttrIDS);
              } else {
                let historyChoseCards = [];
                let effects: GeInfo[] = [];
                historyChoseCards.forEach((id) => {
                  let cardInfo = excel.ActionCard_Build[id];
                  effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
                });
                Fighting.Instance.chooseSkill(effects);
                GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, historyChoseCards);
              }
            }
          }, null);
        }
      } else if (Fighting.Instance.levelType == LevelType.Global) {
        let bossId = 0;
        for (const monsterId of Fighting.Instance.deathMonsters) {
          if (excel.Monster_Monster[monsterId].MonsterType == 3) {
            bossId = monsterId;
            break;
          }
        }
        let value = 0;
        if (result) {
          value = 1;
        }
        GM.Network.SendMsg(13700, {
          stageId: Fighting.Instance.levelId,         // 关卡id
          lv: this.WaveIndex,              // 当前波次
          killMonsterNum: Fighting.Instance.killCount,   // 击杀怪物数量
          bossId,         // bossId
          isVictory: value,        // 是否胜利
        }, (proto, data: any) => {
          if (data.code == 0) {
            GM.UIMgr.Open(UIEnum.UIFightResult, {
              deadSoldiers: SolidierMgr.Instance.deadSoliers,
              progress: result ? hpProgress : 0,
              result: result,
              reward: data.player.reward,
              players: [player1],
              stageId: Fighting.Instance.levelId,
              levelType: Fighting.Instance.levelType,
              totalDamage: Fighting.Instance.getTotalDamage()
            } as any);
          } else {
            Utils.showConfirm({
              title: "提示",
              txt: `战斗结算失败，code: ${data.code}`,
            });
          }
          this.onClose();
        }, null);
      } else if (Fighting.Instance.levelType == LevelType.GuildBoss) {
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
          } else {
            Utils.showConfirm({
              title: "提示",
              txt: `战斗结算失败，code: ${data.code}`,
            });
          }
          this.onClose();
        }, null);
      } else if (Fighting.Instance.levelType == LevelType.ZhongMo) {
        let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
        let damage: { damage: number, skillId: number }[] = []
        let allDamage: number = 0;
        Object.entries(map).forEach(([key, value]) => {
          damage.push({ damage: value, skillId: Number(key) });
          allDamage += value;
        })
        GM.Network.SendMsg(13800, { op: 1, harm: allDamage }, (proto: number, data: any) => {
          if (data.code === 0) {
            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
          } else {
            Utils.showConfirm({
              title: "提示",
              txt: `战斗结算失败，code: ${data.code}`,
            });
          }
          this.onClose();
        }, null);
      } else {
        GM.Network.SendMsg(11720, { stageId: Fighting.Instance.levelId, progress: result ? Math.floor(hpProgress * 10000) : 0, lv: this.WaveIndex, useTime: Fighting.Instance.totalTime, deadSoldiers: SolidierMgr.Instance.deadSoliers, killMonsterNum: Fighting.Instance.killCount, isExit }, (proto: number, data: any) => {
          if (data.code === 0) {
            GM.UIMgr.Open(UIEnum.UIFightResult, { deadSoldiers: SolidierMgr.Instance.deadSoliers, progress: result ? hpProgress : 0, result: result, reward: data.player.reward, players: [player1], stageId: Fighting.Instance.levelId, levelType: Fighting.Instance.levelType, totalDamage: Fighting.Instance.getTotalDamage() } as any);
            UIMain.guidePage.set(UIEnum.UIFightResult.name, true);
          } else {
            Utils.showConfirm({
              title: "提示",
              txt: `战斗结算失败，code: ${data.code}`,
            });
          }
          this.onClose();
        }, null);
      }
    } else {
      this.onClose();
    }
  }

  onClose(): void {
    Random.setSeed(0);
    this.pageQueue = [];
    FightHelper.Instance.MonsterDeadSendToNet();
    GM.UIMgr.FindByClass(UIUnitChooseOneOfThree) && GM.UIMgr.Close(GM.UIMgr.FindByClass(UIUnitChooseOneOfThree));
    GM.UIMgr.FindByClass(UIChooseOneOfThree) && GM.UIMgr.Close(GM.UIMgr.FindByClass(UIChooseOneOfThree));
    GM.UIMgr.FindByClass(UITurntable) && GM.UIMgr.Close(GM.UIMgr.FindByClass(UITurntable));
    //不需要打开其他页面了
    this.Exp.children.forEach(one => {
      NodePool.Instance.recycleStateNode(one);
    });
    Fighting.Instance.destroy();
    GM.AudioMgr.play(GM.AudioMgr.AudioData.BGM);
    ResetAllOptions();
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
    //   let anim = this.Wall.getComponent(sp.Skeleton);
    //   anim.setAnimation(0, 'guangmu02', false);
    let targetNode = this.node.getChildByPath('FightContainer/GuangMu');
    if (!this.originalPos) {
      this.originalPos = targetNode.position.clone();
    }
    const tweenCount = Math.floor(duration / 0.05); // 每 0.05 秒更新一次位置
    targetNode.setPosition(this.originalPos); // 动画结束后恢复原始位置
    Tween.stopAllByTarget(targetNode);
    tween(targetNode)
      .repeat(tweenCount,
        tween()
          .call(() => {
            const randomX = (Math.random() - 0.5) * 2 * intensity;
            const randomY = (Math.random() - 0.5) * 2 * intensity;
            targetNode.setPosition(this.originalPos.x + randomX, this.originalPos.y + randomY, this.originalPos.z);
          })
          .delay(0.05)
      )
      .call(() => {
        targetNode.setPosition(this.originalPos); // 动画结束后恢复原始位置
      })
      .start();
  }

  public openAbyssLevelDetail() {//打开深渊挑战怪物预览页面
    MonsterMgr.Instance.setRandomIds();
    let monsteridList = MonsterMgr.Instance.normalRandomIds;
    let startAbyssFight = () => {
      if (AbyssDataManager.Instance.getShenYuanChooseSkillLimit() < excel.Constant_constant[75].Value1 && this.arg.levelId != excel.Constant_constant[67].Value3[0][0]) {
        this.openUIChooseTwoOfFour(5, monsteridList, this.abyssAttrIDS);
      }
    }
    // 若为通关5层后的特殊关卡则不再选技能直接开始战斗
    if (this.arg.levelId == excel.Constant_constant[67].Value3[0][0]) {
      startAbyssFight();
      return;
    }
    GM.UIMgr.Open(UIEnum.UIAbyssLevelDetail, {
      monsteridList: monsteridList,
      attidList: this.abyssAttrIDS
    } as any,
      () => {
        Fighting.Instance.resume();
        startAbyssFight();
      },
      () => {
        Fighting.Instance.pause();
      },
    );
  }

  public openUITurntable() {
    if (Fighting.Instance.state == FightState.Stop) { return };
    if (this.isPageOpen) {
      this.pageQueue.push(this.openUITurntable);
      return;
    }
    GM.UIMgr.Open(UIEnum.UITurntable, {
      fightType: this.arg.fightType,
      LevelType: this.arg.levelType,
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

  public openUIChooseTwoOfFour(times: number, monsteridList?: number[], attidList?: number[]) {
    const levelInfo = excel.Scene_Scene[this.arg.levelId];
    GM.UIMgr.Open(UIEnum.UIChooseTwoOfFour,
      { skills: this.Skills, choseCards: [...this.ChoseCards], TypeID: this.ACDropGroup, level: levelInfo, monsteridList, attidList, times } as any,
      () => {
        Fighting.Instance.resume();
      }, () => {
        Fighting.Instance.pause();
      });
  }

  // 位面探索场景ui介绍
  GlobalSkill() {
    if (this.arg.levelType != LevelType.Global) {
      this.skillIcon.active = false;
      this.skillTxt.active = false;
      return
    }
    this.skillIcon.active = true;
    this.skillTxt.active = false;
    const levelInfo = excel.Scene_Scene[this.arg.levelId];
    const effectInfo = excel.GlobalRescue_GlobalRescueEffect[GM.player.rescueSystem.environment[levelInfo.scene_order]];
    let leftBtn = this.skillIcon.getChildByPath('Effect01');
    let rightBtn = this.skillIcon.getChildByPath('Effect02');
    let leftBtnIcon = this.skillIcon.getChildByPath('Effect01/BgIcon/icon').getComponent(Sprite);
    let rightBtnIcon = this.skillIcon.getChildByPath('Effect02/BgIcon/icon').getComponent(Sprite);
    let skillTitle = this.skillTxt.getChildByPath('Titlebg/Label').getComponent(Label);
    let skillDesc = this.skillTxt.getChildByPath('HitNum').getComponent(Label);
    Utils.setSpriteFrame(leftBtnIcon.getComponent(Sprite), "UI/GlobalIcon/" + effectInfo.res);
    Utils.setSpriteFrame(rightBtnIcon.getComponent(Sprite), "UI/GlobalIcon/" + effectInfo.res);
    leftBtn.off(Button.EventType.CLICK);
    leftBtn.on(Button.EventType.CLICK, () => {
      this.skillTxt.active = true;
      this.skillBg.active = true;
      skillTitle.string = effectInfo.name;
      skillDesc.string = effectInfo.desc1;
    }, this);
    rightBtn.off(Button.EventType.CLICK);
    rightBtn.on(Button.EventType.CLICK, () => {
      this.skillTxt.active = true;
      this.skillBg.active = true;
      skillTitle.string = effectInfo.name;
      skillDesc.string = effectInfo.desc2;
    }, this);
    this.skillBg.on(Button.EventType.CLICK, () => {
      this.skillTxt.active = false;
      this.skillBg.active = false;
    }, this)
  }
}
