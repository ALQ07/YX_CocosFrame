import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite, Tween, tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
import { GeInfo, LevelType } from '../../../plugin/FightUtils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { SkillSlots } from './SkillSlots';
const { ccclass, property } = _decorator;

@ccclass('UITurntable')
export class UITurntable extends Component {

  private closeBtn: Node;//关闭按钮
  private skillsListNode: Node;//技能轮盘
  private bg: Node;
  private skillsInfoListNode: Node;
  private skillsInfoItem: Node;
  private curTween: Tween<Node>;
  private countTime: Label;
  private callBack: Function;
  private stopAnim: boolean = false;
  private countDownTime: number = 10;

  private choseCards: number[] = [];//已经选择过的选项卡数组
  private curFourSkills: number[] = [];//当前随机出的技能数组
  private havaSkillIDs: Map<number, number> = new Map<number, number>();//已经存在的技能id
  private arg: any;
  private Skills: { [key: number]: SkillSlots };//这里是战斗页面传入进来的所有技能信息 和技能等级
  private actionCardCMDropList: excel.IActionCard_ActionCardCMDropRow[] = [];
  private havaNewSkill: boolean = false;//是否是有新技能
  private randomSkillsIndex: number[] = [];//随机出的技能下标
  private randomSkillsIds: number[] = [];//抽中的技能
  protected onLoad(): void {
    this.initNode();
    this.arg = this.node.getComponent(UIComponent).arg;
    this.Skills = this.arg.skills;//所有的技能数据
    this.choseCards = this.arg.choseCards;//当前游戏选择的所有选项卡ID
    this.gethavaSkillIDs();





    this.weightedRandomSelect()
  }



  // selectUniqueNumbers(count: number): number[] {
  //     // 参数校验
  //     if (
  //         typeof count !== "number" ||
  //         !Number.isInteger(count) ||
  //         count < 0 ||
  //         count > 12
  //     ) {
  //         throw new Error("参数必须是 0-12 之间的整数");
  //     }

  //     // 处理边界情况
  //     if (count === 0) return [];
  //     if (count === 12) return this.shuffleArray([...Array(12).keys()]);

  //     // 创建初始数组并洗牌
  //     const allNumbers = this.shuffleArray([...Array(12).keys()]);

  //     // 截取前 count 个元素
  //     return allNumbers.slice(0, count);
  // }

  private CountDown() {
    // let time: number = Number(this.countTime.string);
    this.countTime.string = `${--this.countDownTime}秒后自动关闭`
    if (this.countDownTime <= 0) {
      GM.UIMgr.Close(this.node);
    }

  }

  gethavaSkillIDs() {
    Object.keys(this.Skills).forEach(key => {
      this.havaSkillIDs.set(Number(key), 1);
    });

    Object.values(excel.ActionCard_ActionCardCMDrop).forEach(it => {
      if (it.HaveSkillNum == this.havaSkillIDs.size && it.ACDropGroup == 30001) {
        this.actionCardCMDropList.push(it);
      }
    });

    const shuffledArray = this.shuffleArray(Array.from(this.havaSkillIDs)); // 转换为数组并洗牌
    let num = 3;
    if (this.havaSkillIDs.size == 5) {
      num = 4;
    }
    const topThree = shuffledArray.slice(0, num);                   // 取前三个
    this.havaSkillIDs.clear();                                          // 清空原 Map
    topThree.forEach(([key, value]) => this.havaSkillIDs.set(key, value)); // 重新填充数据
  }

  shuffleArray<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  initNode() {
    this.closeBtn = this.node.getChildByName("Skill1");
    this.skillsListNode = this.node.getChildByName("Layout");
    this.bg = this.node.getChildByName("bg");
    this.skillsInfoListNode = this.node.getChildByName("Skill");
    this.skillsInfoItem = this.node.getChildByPath("Skill/skill");
    this.countTime = this.node.getChildByPath("time").getComponent(Label);
    this.skillsInfoListNode.removeAllChildren();
  }

  start() {
    this.closeBtn.on(Button.EventType.CLICK, () => {
      GM.UIMgr.Close(this.node)
    })


    this.randomFourSills();

  }



  initCard() {

    this.curFourSkills = this.curFourSkills.slice(0, 12);
    this.randomSkillsIndex = this.selectUniqueIndexes(this.curFourSkills);
    let lenth: number = this.randomSkillsIndex.length;
    switch (lenth) {
      case 1:
        break;
      case 2:
        let index = this.randomSkillsIndex[0];
        let index2 = this.randomSkillsIndex[1];
        let tempIndex = (index + 6) % 12;
        if (tempIndex != index) {
          [this.curFourSkills[index2], this.curFourSkills[tempIndex]] = [this.curFourSkills[tempIndex], this.curFourSkills[index2]];
        }
        this.randomSkillsIndex[1] = tempIndex;
        break;
      case 3:
        let selectSkill1: number[] = [];
        for (let i = 0; i < this.randomSkillsIndex.length; i++) {
          selectSkill1.push(this.curFourSkills[this.randomSkillsIndex[i]]);
        }
        // selectSkillIndex[0] = this.randomSkillsIndex[0];
        // for (let i = 1; i < 4; ++i) {
        //     selectSkillIndex[i] = (selectSkillIndex[i - 1] + 4) % 12;
        // }
        for (let i = 1; i < 3; ++i) {
          let index = this.randomSkillsIndex[i];
          let tempIndex = (this.randomSkillsIndex[i - 1] + 4) % 12;
          //if (tempIndex != index) {
          [this.curFourSkills[index], this.curFourSkills[tempIndex]] = [this.curFourSkills[tempIndex], selectSkill1[i]];
          //}
          this.randomSkillsIndex[i] = tempIndex;
        }
        [this.curFourSkills[this.randomSkillsIndex[0]], this.curFourSkills[this.randomSkillsIndex[1]], this.curFourSkills[this.randomSkillsIndex[2]]] = [selectSkill1[0], selectSkill1[1], selectSkill1[2]];
        break;
      case 4:
        let selectSkill2: number[] = [];
        for (let i = 0; i < this.randomSkillsIndex.length; i++) {
          selectSkill2.push(this.curFourSkills[this.randomSkillsIndex[i]]);
        }
        // selectSkillIndex[0] = this.randomSkillsIndex[0];
        // for (let i = 1; i < 4; ++i) {
        //     selectSkillIndex[i] = (selectSkillIndex[i - 1] + 4) % 12;
        // }
        for (let i = 1; i < 4; ++i) {
          let index = this.randomSkillsIndex[i];
          let tempIndex = (this.randomSkillsIndex[i - 1] + 3) % 12;
          //if (tempIndex != index) {
          [this.curFourSkills[index], this.curFourSkills[tempIndex]] = [this.curFourSkills[tempIndex], selectSkill2[i]];
          //}
          this.randomSkillsIndex[i] = tempIndex;
        }
        [this.curFourSkills[this.randomSkillsIndex[0]], this.curFourSkills[this.randomSkillsIndex[1]], this.curFourSkills[this.randomSkillsIndex[2]], this.curFourSkills[this.randomSkillsIndex[3]]] = [selectSkill2[0], selectSkill2[1], selectSkill2[2], selectSkill2[3]];
        break;
      default:
        break;

    }
    this.skillsListNode.children.forEach((it, index) => {
      let cardInfo = excel.ActionCard_Build[this.curFourSkills[index]];
      let icon = it.getChildByPath("Mask/icon").getComponent(Sprite);
      Utils.setSpriteFrame(icon, `UI/Skill/${cardInfo.SkillRes}`);
    });
    this.bg.on(Button.EventType.CLICK, () => {
      if (!this.stopAnim) {
        this.stopAnimation();
        if (this.arg.LevelType == LevelType.Hard || this.arg.LevelType == LevelType.Global) {      //倒计时
          this.countTime.node.active = true;
          this.countTime.string = `${this.countDownTime}秒后自动关闭`
          this.schedule(this.CountDown, 1, 9, 0);
        }
      } else {
        if (this.randomSkillsIds.length > 0) {
          let effects: GeInfo[] = [];
          this.randomSkillsIds.forEach((id) => {
            let cardInfo = excel.ActionCard_Build[id];
            effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
          });
          Fighting.Instance.chooseSkill(effects, 2);
          GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, this.randomSkillsIds);
          console.log(`选择：` + this.randomSkillsIds.toString());
          GM.UIMgr.Close(this.node);
        }
      }
    })
    this.playAnimation(() => {
      this.randomSkillsIndex.forEach((it, index) => {
        this.skillsListNode.children[it].getChildByPath("Mask/light").active = true;
        this.randomSkillsIds.push(this.curFourSkills[it]);
        let cardInfo = excel.ActionCard_Build[this.curFourSkills[it]];
        let node = this.skillsInfoListNode.children[index];
        if (!node) {
          node = instantiate(this.skillsInfoItem);
        }
        let icon = node.getChildByPath("Mask/icon").getComponent(Sprite);
        Utils.setSpriteFrame(icon, `UI/Skill/${cardInfo.SkillRes}`);

        node.getChildByPath("name").getComponent(Label).string = cardInfo.SkillName;
        node.getChildByName("desc").getComponent(Label).string = cardInfo.SkillDesc1;

        this.skillsInfoListNode.addChild(node);
      });
      if (this.arg.LevelType == LevelType.Hard || this.arg.LevelType == LevelType.Global) {      //倒计时
        this.countTime.node.active = true;
        this.countTime.string = `${this.countDownTime}秒后自动关闭`
        this.schedule(this.CountDown, 1, 9, 0);
      }
    })
  }

  playAnimation(callback?: Function) {
    this.resetNodes(); // 开始前重置状态
    this.callBack = callback;
    const totalDuration = 0.1 * this.skillsListNode.children.length;

    // 创建主Tween
    let currentRepeat = 0;
    const createAnimation = () => {
      let sequenceTween = tween(this.node);

      // 为每个节点添加动画步骤
      let showIndex: number = 0;
      for (let index = 0; index < this.skillsListNode.children.length; index++) {
        let check = this.skillsListNode.children[index].getChildByPath("Mask/light");
        let curindex1 = index - 1;
        if (index == 0) {
          curindex1 = 11;
        }
        let curindex2 = curindex1 - 1;
        if (curindex1 == 0) {
          curindex2 = 11;
        }
        let ShowNode1: Node = this.skillsListNode.children[curindex1];
        let ShowNode2: Node = this.skillsListNode.children[curindex2];
        let check1: Node = ShowNode1.getChildByPath("Mask/light");
        let check2: Node = ShowNode2.getChildByPath("Mask/light");
        if (currentRepeat < 4 || this.randomSkillsIndex.length == 1) {
          sequenceTween = sequenceTween
            .call(() => {
              if (this.stopAnim) {
                return;
              }
              if (showIndex == 1) {
                check1.active = true;
                check1.getComponent(Sprite).color = color(255, 255, 255, 170);
              } else if (showIndex > 1) {
                check1.active = true;
                check1.getComponent(Sprite).color = color(255, 255, 255, 170);
                check2.active = true;
                check2.getComponent(Sprite).color = color(255, 255, 255, 100);
              }
              check.active = true; // 显示节点
            })
            .delay(0.1) // 保持显示状态
            .call(() => {
              if (this.stopAnim) {
                return;
              }
              check1.active = false;
              check1.getComponent(Sprite).color = color(255, 255, 255, 255);
              check2.getComponent(Sprite).color = color(255, 255, 255, 255);
              check.getComponent(Sprite).color = color(255, 255, 255, 255);
              check2.active = false;
              check.active = false; // 隐藏节点

              if (currentRepeat == 4 && this.randomSkillsIndex.length == 1 && showIndex == this.randomSkillsIndex[0]) {
                //到该点就停止
                this.stopAnimation();
              }
              ++showIndex;
            });
        } else {
          if (this.randomSkillsIndex.length == 2) {
            //两个
            let showIndex1 = (index + 6) % 12;
            let addCheck1: Node = this.skillsListNode.children[showIndex1]
            let addCheckLight = addCheck1.getChildByPath("Mask/light")
            sequenceTween = sequenceTween
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                addCheckLight.active = true;
                check.active = true; // 显示节点
              })
              .delay(0.1) // 保持显示状态
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                check.active = false;
                addCheckLight.active = false; // 隐藏节点

                if (currentRepeat == 9 && showIndex == this.randomSkillsIndex[0]) {
                  //到该点就停止
                  this.stopAnimation();
                }
                ++showIndex;
              });
          } else if (this.randomSkillsIndex.length == 3) {
            //三个
            let showIndex1 = (index + 4) % 12;
            let showIndex2: number = (showIndex1 + 4) % 12;
            let addCheck1: Node = this.skillsListNode.children[showIndex1]
            let addCheck2: Node = this.skillsListNode.children[showIndex2]
            let addCheckLight1 = addCheck1.getChildByPath("Mask/light")
            let addCheckLight2 = addCheck2.getChildByPath("Mask/light")
            sequenceTween = sequenceTween
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                addCheckLight1.active = true;
                addCheckLight2.active = true;

                check.active = true; // 显示节点
              })
              .delay(0.1) // 保持显示状态
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                check.active = false;
                addCheckLight1.active = false;
                addCheckLight2.active = false;

                if (currentRepeat == 9 && showIndex == this.randomSkillsIndex[0]) {
                  //到该点就停止
                  this.stopAnimation();
                }
                ++showIndex;
              });
          } else {
            //四个
            let showIndex1 = (index + 3) % 12;
            let showIndex2: number = (showIndex1 + 3) % 12;
            let showIndex3: number = (showIndex2 + 3) % 12;
            let addCheck1: Node = this.skillsListNode.children[showIndex1]
            let addCheck2: Node = this.skillsListNode.children[showIndex2]
            let addCheck3: Node = this.skillsListNode.children[showIndex3]

            let addCheckLight1 = addCheck1.getChildByPath("Mask/light")
            let addCheckLight2 = addCheck2.getChildByPath("Mask/light")
            let addCheckLight3 = addCheck3.getChildByPath("Mask/light")

            sequenceTween = sequenceTween
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                addCheckLight1.active = true;
                addCheckLight2.active = true;
                addCheckLight3.active = true;

                check.active = true; // 显示节点
              })
              .delay(0.1) // 保持显示状态
              .call(() => {
                if (this.stopAnim) {
                  return;
                }
                check.active = false;
                addCheckLight1.active = false;
                addCheckLight2.active = false;
                addCheckLight3.active = false;

                if (currentRepeat == 9 && showIndex == this.randomSkillsIndex[0]) {
                  //到该点就停止
                  this.stopAnimation();
                }
                ++showIndex;
              });
          }
        }
      };
      this.curTween = sequenceTween
        .call(() => this.resetNodes())
        .call(() => {
          if (currentRepeat < 4 && this.randomSkillsIndex.length == 1) {
            ++currentRepeat;
            createAnimation().start();
          } else if (currentRepeat < 10 && this.randomSkillsIndex.length > 1) {
            ++currentRepeat;
            createAnimation().start();
          } else {
            ++currentRepeat;
            this.stopAnimation();

          }
        });;
      return this.curTween;
    }
    // 添加结束回调
    // sequenceTween.call(() => {
    //     sequenceTween.stop();
    //     this.resetNodes(); // 最终确保所有节点隐藏
    //     callback && callback();
    // }).start();
    createAnimation().start();

  }


  stopAnimation() {
    if (this.curTween) {
      this.stopAnim = true;
      this.curTween.stop();
    }
    this.resetNodes();
    if (this.callBack) {
      this.callBack();
    }
  }
  // 重置所有节点状态
  private resetNodes() {
    this.skillsListNode.children.forEach(node => {
      let light = node.getChildByPath("Mask/light")
      light.active = false
      light.getComponent(Sprite).color = color(255, 255, 255, 255)
    });
  }

  selectUniqueIndexes<T>(arr: T[]): number[] {
    let n = this.weightedRandomSelect();
    // ========== 参数校验 ==========
    if (!Array.isArray(arr)) throw new Error("参数必须是数组");
    if (!Number.isInteger(n) || n < 0) throw new Error("n 必须是非负整数");
    if (n > arr.length) throw new Error("选择数量超过数组长度");

    // ========== 特殊情况处理 ==========
    if (n === 0) return [];

    // ========== 核心算法 ==========
    // 创建包含索引和值的临时数组
    const indexedValues = arr.map((value, index) => ({ value, index }));

    // 洗牌数组保证随机性
    this.shuffleArray(indexedValues);

    // 选择唯一值并记录索引
    const selected = new Map<T, number>();
    for (const { value, index } of indexedValues) {
      if (!selected.has(value)) {
        selected.set(value, index);
        if (selected.size === n) break;
      }
    }

    // ========== 验证结果 ==========
    if (selected.size < n) {
      throw new Error(`数组中只有 ${selected.size} 个唯一值，无法选择 ${n} 个`);
    }

    // 提取索引并再次打乱顺序
    return this.shuffleArray(Array.from(selected.values()));
  }

  weightedRandomSelect(): number {
    let items = excel.Constant_constant[61].Value3;
    // 参数校验
    if (!items.length) throw new Error("数组不能为空");

    // 计算总权重
    const totalWeight = items.reduce((sum, item) => {
      if (item.length < 2 || typeof item[1] !== "number") {
        throw new Error("数据格式错误，应为 [[数据, 权重], ...]");
      }
      return sum + item[1];
    }, 0);

    // 生成随机阈值（范围：[0, totalWeight)）
    const random = Math.random() * totalWeight;

    // 遍历累加权重，寻找命中区间
    let accumulated = 0;
    for (const [data, weight] of items) {
      accumulated += weight;
      if (random < accumulated) {
        return data;
      }
    }

    // 处理所有权重为0的极端情况
    return items[0][0];
  }

  getRandomIndexes(arr: any[], n: number): number[] {
    // 参数校验
    if (!Array.isArray(arr)) throw new Error("参数必须是数组");
    if (arr.length < 12) throw new Error("数组必须包含至少12个元素");
    if (!Number.isInteger(n) || n < 0 || n > 12) {
      throw new Error("n必须是0-12之间的整数");
    }

    // 处理边界情况
    if (n === 0) return [];
    if (n === 12) return this.shuffleArray([...Array(12).keys()]);

    // 生成随机下标
    return this.shuffleArray([...Array(12).keys()]).slice(0, n);
  }




  private count = 0;

  randomFourSills() {
    let randomActionCardCMDropRow = this.weightedRandomActionCardCMDropRow(this.actionCardCMDropList);
    this.getSkillsByType(randomActionCardCMDropRow);
    if (this.curFourSkills.length < 12) {
      this.randomFourSills();
      this.count++;
      console.log(`随机次数：${this.count}`);
    } else {
      this.initCard();
    }
  }

  /**
   * 根据类型获得技能组
   * @param randomActionCardCMDropRow 随机出来的ActionCardCMDropRow
   */
  getSkillsByType(randomActionCardCMDropRow: excel.IActionCard_ActionCardCMDropRow) {
    if (this.havaNewSkill && randomActionCardCMDropRow.RandomType <= 4) { //已经有新技能 
      return;
    }
    //获取全部旧选项卡
    let oldActionCardIDs: number[] = [];
    Object.values(excel.ActionCard_ActionCardDrop).forEach(item => {
      if (randomActionCardCMDropRow.OldParam.includes(item.ActionCardTemplate)) {
        oldActionCardIDs.push(item.ActionCardID);
      }
    });
    let oldBuildIds: number[] = [];
    let keys: number[] = [];
    for (const key of this.havaSkillIDs.keys()) {
      keys.push(key);
    }
    oldActionCardIDs.forEach(it2 => {
      let item = excel.ActionCard_Build[it2];
      if (keys.includes(item.MainBuild) && this.checkIsUnlock(item)) {
        oldBuildIds.push(item.BuildID);
      }
    });
    //获取全部新选项卡
    let newActionCardIDs: number[] = [];

    Object.values(excel.ActionCard_ActionCardDrop).forEach(item => {
      if (item.ActionCardTemplate == randomActionCardCMDropRow.NewParam) {
        newActionCardIDs.push(item.ActionCardID);
      }
    });

    let newBuildIds: number[] = [];
    newActionCardIDs.forEach(id => {
      if (this.checkIsUnlock(excel.ActionCard_Build[id])) {
        newBuildIds.push(id);
      }
    });


    switch (randomActionCardCMDropRow.RandomType) {
      case 1://1个新技能+2个旧技能x升级
        // 获取一个新技能
        let new11 = this.getWeightedRandomSkills(1, newBuildIds);
        this.addcurFourSkills(new11);
        //2个旧技能x升级
        let x11 = this.randomOldSkillID(1);//随机出技能x的ID
        let x11oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == x11[0]) {
            x11oldBuilds.push(oldId);
          }
        });
        let old11 = this.getWeightedRandomSkills(2, x11oldBuilds);
        this.addcurFourSkills(old11);
        break;
      case 2://1个新技能+1个旧技能x升级+1个旧技能y升级
        // 获取一个新技能
        let new12 = this.getWeightedRandomSkills(1, newBuildIds);
        this.addcurFourSkills(new12);
        //1个旧技能x升级+1个旧技能y升级
        let xy12 = this.randomOldSkillID(2);//随机出技能x y的ID
        let x12oldBuilds: number[] = [];
        let y12oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == xy12[0]) {
            x12oldBuilds.push(oldId);
          }
          if (excel.ActionCard_Build[oldId].MainBuild == xy12[1]) {
            y12oldBuilds.push(oldId);
          }
        });
        let oldx12 = this.getWeightedRandomSkills(1, x12oldBuilds);
        let oldy12 = this.getWeightedRandomSkills(1, y12oldBuilds);
        this.addcurFourSkills(oldx12);
        this.addcurFourSkills(oldy12);
        break;
      case 3://2个新技能+1个旧技能x升级
        // 获取2个新技能
        let new23 = this.getWeightedRandomSkills(2, newBuildIds);
        this.addcurFourSkills(new23);
        //1个旧技能x升级
        let x13 = this.randomOldSkillID(1);//随机出技能x的ID
        let x13oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == x13[0]) {
            x13oldBuilds.push(oldId);
          }
        });
        let oldx13 = this.getWeightedRandomSkills(1, x13oldBuilds);
        this.addcurFourSkills(oldx13);

        break;
      case 4://3个新技能
        let new34 = this.getWeightedRandomSkills(3, newBuildIds);
        this.addcurFourSkills(new34);
        break;
      case 5://1个旧技能x升级+1个旧技能y升级+1个旧技能z升级

        let xyz5 = this.randomOldSkillID(2);//随机出技能x y z的ID
        let x15oldBuilds: number[] = [];
        let y15oldBuilds: number[] = [];
        let z15oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == xyz5[0]) {
            x15oldBuilds.push(oldId);
          }
          if (excel.ActionCard_Build[oldId].MainBuild == xyz5[1]) {
            y15oldBuilds.push(oldId);
          }
          if (excel.ActionCard_Build[oldId].MainBuild == xyz5[3]) {
            z15oldBuilds.push(oldId);
          }
        });
        let oldx15 = this.getWeightedRandomSkills(1, x15oldBuilds);
        let oldy15 = this.getWeightedRandomSkills(1, y15oldBuilds);
        let oldz15 = this.getWeightedRandomSkills(1, z15oldBuilds);
        this.addcurFourSkills(oldx15);
        this.addcurFourSkills(oldy15);
        this.addcurFourSkills(oldz15);
        break;
      case 6://2个旧技能x升级+1个旧技能y升级

        let xy6 = this.randomOldSkillID(2);//随机出技能x y的ID
        let x26oldBuilds: number[] = [];
        let y16oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == xy6[0]) {
            x26oldBuilds.push(oldId);
          }
          if (excel.ActionCard_Build[oldId].MainBuild == xy6[1]) {
            y16oldBuilds.push(oldId);
          }
        });
        let oldx26 = this.getWeightedRandomSkills(2, x26oldBuilds);
        let oldy16 = this.getWeightedRandomSkills(1, y16oldBuilds);
        this.addcurFourSkills(oldx26);
        this.addcurFourSkills(oldy16);

        break;
      case 7://3个旧技能x升级
        let xy7 = this.randomOldSkillID(1);//随机出技能xID
        let x37oldBuilds: number[] = [];
        oldBuildIds.forEach(oldId => {
          if (excel.ActionCard_Build[oldId].MainBuild == xy7[0]) {
            x37oldBuilds.push(oldId);
          }

        });
        let old37 = this.getWeightedRandomSkills(3, x37oldBuilds);
        this.addcurFourSkills(old37);
        break;
    }
    if (randomActionCardCMDropRow.RandomType <= 4) {
      this.havaNewSkill = true;
      this.removeactionCardCMDropList();
    }
  }

  removeactionCardCMDropList() {
    this.actionCardCMDropList = this.actionCardCMDropList.filter(
      (item: excel.IActionCard_ActionCardCMDropRow) => item.RandomType > 4
    );
  }
  /**
   * 添加数据
   */
  addcurFourSkills(list: number[]) {
    list.forEach(it => {
      this.curFourSkills.push(it);
    });
    // this.curFourSkills = [...new Set(this.curFourSkills)];//去重

  }

  /**
   * 随机技能id
   * @param requiredNum 
   * @returns 
   */
  randomOldSkillID(requiredNum: number): number[] {
    if (requiredNum <= 0) return [];

    let oldBuildIds: number[] = [];

    let keys: number[] = [];

    for (const key of this.havaSkillIDs.keys()) {
      keys.push(key);
    }

    // 创建副本避免修改原数组
    const shuffled = [...keys].sort(() => Math.random() - 0.5);

    // 处理请求数量超过数组长度的情况
    return shuffled.slice(0, Math.min(requiredNum, shuffled.length));
  }


  /**
   * 根据权重随机抽取不重复技能
   * @param requiredNum 需要抽取的数量
   * @param skillIds 技能ID数组
   * @returns 抽取到的技能ID数组
   */
  getWeightedRandomSkills(requiredNum: number, skillIds: number[]): number[] {
    // 第一步：获取有效技能及其权重
    const validSkills = Object.values(excel.ActionCard_ActionCardDrop)
      .filter(item =>
        skillIds.includes(item.ActionCardID) && // 必须存在于输入列表中
        item.Weight > 0 // 过滤无效权重
      )
      .map(item => ({
        id: item.ActionCardID,
        weight: item.Weight
      }));

    // 边界条件处理
    if (requiredNum <= 0 || validSkills.length === 0) return [];

    const result: number[] = [];
    let remainingPool = [...validSkills]; // 创建剩余池副本

    // 核心抽取逻辑
    while (result.length < requiredNum && remainingPool.length > 0) {
      // 计算当前总权重
      const totalWeight = remainingPool.reduce((sum, item) => sum + item.weight, 0);

      // 生成随机数（0 ≤ random < totalWeight）
      const random = Math.random() * totalWeight;

      // 查找对应区间
      let current = 0;
      for (const item of remainingPool) {
        current += item.weight;
        if (random < current) {
          result.push(item.id);
          remainingPool = remainingPool.filter(s => s.id !== item.id);
          break;
        }
      }
    }

    return result;
  }



  private checkIsUnlock(card: excel.IActionCard_BuildRow) {
    // if (this.teamLV < card.UnlockLv) {
    //     return false
    // }

    if (!card || !card.UnlockType) {
      console.log('传入的card：' + card)
      return false;
    }
    if (this.choseCards.includes(card.BuildID)) {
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
        if (this.havaSkillIDs.get(unlock[1]) || this.choseCards.includes(unlock[1])) {
          result = result;
        } else {
          result = false;
        }
        // if (!this.choseCards.includes(unlock[1]) && !this.havaSkillIDs[unlock[1]]) {
        //     result = false;
        // }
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

    let gunLv = GM.player.spearTrainingList[0] || 1;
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
        if (this.havaSkillIDs.get(unlock[1]) || this.choseCards.includes(unlock[1])) {
          result = true;
        } else {
          result = false;
        }
        // if (!this.choseCards.includes(unlock[1]) && !this.havaSkillIDs[unlock[1]]) {
        //     result = false;
        // }
      } else if (unlock[0] == 3) {
        if (this.choseCards.includes(unlock[1])) {
          result = true;
        }
      }
    }

    return result
  }


  /**
   *  根据权重随机选择一组数据
   */
  weightedRandomActionCardCMDropRow(actionCardCMDropList: excel.IActionCard_ActionCardCMDropRow[]): excel.IActionCard_ActionCardCMDropRow {
    //计算总权重
    const totalWeight = actionCardCMDropList.reduce((sum, group) => sum + group.Weight, 0);

    // 生成随机数（范围：1 ~ totalWeight）
    const randomNum = Math.floor(Math.random() * totalWeight) + 1;
    // 遍历寻找目标组
    let currentSum = 0;
    for (const item of actionCardCMDropList) {
      currentSum += item.Weight;
      if (randomNum <= currentSum) {
        return item;
      }
    }

    return null;
  }


  update(deltaTime: number) {

  }
}


