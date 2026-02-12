import { _decorator, Animation, Button, Component, Label, Node, RichText, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventList } from '../../../GM/EventMgr/EventList';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import Utils from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import UnitSoldier from '../../../plugin/Fighting/Units/UnitSoldier';
import { SolidierMgr } from '../../../plugin/FightMgr/SoldierMgr/SoldierMgr';
import NodePool from './NodePool';
import { SkillSlots } from './SkillSlots';
const { ccclass, property } = _decorator;

@ccclass('UIUnitChooseOneOfThree')
export class UIUnitChooseOneOfThree extends Component {
    @property(Node)
    private cardLayout: Node

    private chosedCards: number[] = []

    private drops: excel.IActionCard_ActionCardDropRow[]

    private FightData: any;

    private Skills: { [key: number]: SkillSlots };//这里是战斗页面传入进来的所有技能信息

    private curLV: string;
    private nextLV: string;
    private RefreshBtn: Node;
    private teamContent: Node;
    private team1: Node;
    private team2: Node;
    private team3: Node;
    private unitSkill: Node;
    private maxRefreshTimes = 1;

    private adTitle_format: string;



    protected onLoad(): void {
        this.FightData = this.node.getComponent(UIComponent).arg;
        this.Skills = this.node.getComponent(UIComponent).arg.skills;//所有的技能数据
        this.chosedCards = this.FightData.choseCards;
        this.RefreshBtn = this.node.getChildByPath("refreshBtn");
        this.teamContent = this.node.getChildByPath('unitShow');
        this.team1 = this.node.getChildByPath('unitShow/Team1');
        this.team2 = this.node.getChildByPath('unitShow/Team2');
        this.team3 = this.node.getChildByPath('unitShow/Team3');
        this.unitSkill = this.node.getChildByPath('unitSkill');
        const config = excel.Scene_Scene[this.FightData.levelId]
        const tempID = config.ActionCardTemplate
        this.drops = Object.values(excel.ActionCard_ActionCardDrop).filter(c => c.ActionCardTemplate === tempID)
        this.adTitle_format = this.RefreshBtn.getChildByPath('Label-001').getComponent(Label).string
        this.updateReflushBtn();
        this.RefreshBtn.on(Button.EventType.CLICK, () => {
            Fighting.Instance.soldierCardReflushNum--;
            this.updateReflushBtn();
            let drops = this.drops.filter(c => {
                return this.checkIsUnlock(c)
            }, this)

            if (drops.length > 3) {
                const temp = []
                for (let index = 0; index < 3; index++) {
                    let item = Utils.RandomByWeight(drops)
                    temp.push(item)
                    drops = drops.filter(c => c != item)
                }
                drops = temp
            }

            this.cardLayout.children.forEach((node, i) => {
                this.DrawItem(node, drops[i])
            }, this)
            console.log('小兵技能卡Drop选项ID：' + drops.map(c => c.ID));
            console.log('小兵技能卡Build选项ID：' + drops.map(c => c.ActionCardID));
        }, this)

    }


    protected start(): void {
        //this.playOpenAnimation();
        this.showUintInfo();
    }

    updateReflushBtn() {
        this.RefreshBtn.active = Fighting.Instance.soldierCardReflushNum > 0;
        this.RefreshBtn.getChildByPath('Label-001').getComponent(Label).string = this.adTitle_format.replace('%d', Fighting.Instance.soldierCardReflushNum.toString()).replace('%d', this.maxRefreshTimes.toString());
    }

    showUintInfo() {
        let skill30001 = 0;
        let skill31001 = 0;
        let skill32001 = 0;
        let skillKey1 = 0;
        let skillKey2 = 0;
        let skillKey3 = 0;

        let actionCardConfig = excel.ActionCard_Build;

        this.chosedCards.forEach(key => {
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

    private playOpenAnimation() {
        //tween(this.cardLayout).set({ scale: v3(0, 0, 0) }).to(0.8, { scale: v3(1, 1, 1) }, { easing: 'elasticOut' }).start();
        this.cardLayout.getComponent(Animation).play();
    }

    protected onEnable(): void {
        this.cardLayout.active = false;
        this.teamContent.active = false;
        let drops = this.drops.filter(c => {
            return this.checkIsUnlock(c)
        }, this)
        if (drops.length > 3) {
            const temp = []
            for (let index = 0; index < 3; index++) {
                let item = Utils.RandomByWeight(drops)
                temp.push(item)
                drops = drops.filter(c => c != item)
            }
            drops = temp
        }

        this.cardLayout.children.forEach((node, i) => {
            this.DrawItem(node, drops[i])
        }, this)

        console.log('小兵技能卡Drop选项ID：' + drops.map(c => c.ID));
        console.log('小兵技能卡Build选项ID：' + drops.map(c => c.ActionCardID));

        this.showTeams();
        this.cardLayout.active = false;
        // tween(this.node)
        //     .delay(0.2)
        //     .call(() => {
        //         this.cardLayout.active = true;
        //         this.teamContent.active = true;
        //         this.playOpenAnimation();
        //     })
        //     .start()
        this.scheduleOnce(() => {
            this.cardLayout.active = true;
            this.teamContent.active = true;
            this.playOpenAnimation();
        }, 0.3);
    }

    private checkIsUnlock(config: excel.IActionCard_ActionCardDropRow) {
        const isRepeat = config.IsRepeat
        const actionCardConfig = excel.ActionCard_Build[config.ActionCardID]
        if (isRepeat == 0 && this.chosedCards.includes(config.ActionCardID)) return false
        for (let unlock of actionCardConfig.MutualAndFront) {
            if (unlock[0] == 2) {
                if (!this.chosedCards.includes(unlock[1])) {
                    return false
                }
            }
        }

        for (let unlock of actionCardConfig.UnlockAndLock) {
            if (unlock[0] == 1) {

                if (!GM.player.coreInfo.coreAttr[unlock[1]] || GM.player.coreInfo.coreAttr[unlock[1]] < unlock[2]) {//|| !GM.player.coreInfo.soldiers[unlock[1]]
                    return false
                }
            }
        }


        return true
    }

    private DrawItem(node: Node, drop: excel.IActionCard_ActionCardDropRow) {
        if (!drop) {
            node.active = false
            return
        }
        node.active = true
        node.active = true;
        let actionCardConfig = excel.ActionCard_Build[drop.ActionCardID];

        let Name = node.getChildByPath('Name').getComponent(Label);
        let Icon = node.getChildByPath('Icon').getComponent(Sprite);
        let Desc = node.getChildByPath('Desc').getComponent(RichText);
        let CurLevel = node.getChildByPath('LvInfo/CurLv').getComponent(Label);
        let NextLevel = node.getChildByPath('LvInfo/NowLv').getComponent(Label);
        let select = node.getChildByPath('select');
        this.curLV = CurLevel.string;
        this.nextLV = NextLevel.string;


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

        node.on(Node.EventType.TOUCH_START, () => {
            select.active = true;
        }, this);
        node.on(Node.EventType.TOUCH_CANCEL, () => {
            select.active = false;
        })
        node.on(Node.EventType.TOUCH_END, () => {
            select.active = false;
        })

        node.off(Button.EventType.CLICK);
        node.on(Button.EventType.CLICK, () => {
            GM.AudioMgr.playOneShot(`SoundRes/UI/点击3选1选项`); //播放音效
            console.log(`选择：${actionCardConfig.BuildID}`);
            if (!Fighting.Instance.playerId) {
                return GM.UIMgr.Close(this.node);
            }
            Fighting.Instance.chooseSoldierSkill([{ skillId: actionCardConfig.MainBuild, count: 1, geIds: actionCardConfig.SkillGe }], this.FightData.isTransLate);
            GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, [actionCardConfig.BuildID]);
            GM.UIMgr.Close(this.node);
        }, this);


        // const config = excel.ActionCard_ActionCard[drop.ActionCardID]
        // node.getChildByName("Name").getComponent(Label).string = config.ActionEasyDesc
        // node.getChildByName("Des").getComponent(RichText).string = config.ActionDesc
        // Game.ResManager.SetSprite(node.getChildByName("Icon").getComponent(Sprite), config.Icon)

        // node.off(Button.EventType.CLICK)
        // node.on(Button.EventType.CLICK, () => {
        //     Game.UIManager.CloseUI(null, {
        //         Pause: false
        //     })

        //     const data: PlayerUseCardData = {
        //         ConfigID: drop.ActionCardID
        //     }

        //     this.chosedCards.push(drop.ActionCardID)


        //     if (config.ActionCardType === ActionCardType.Unit) {
        //         Game.EventManager.Emit(EventList.PLAYER_USE_UNIT_CARD, data)
        //     } else if (config.ActionCardType === ActionCardType.Skill) {
        //         const skill = excel.Skill_Skill[config.ActionCardID]
        //         World.Current.EntityManager.EffectFactory.AddSkill(skill)
        //     } else if (config.ActionCardType === ActionCardType.Skill_Bufff) {
        //         const skill = excel.Skill_Skill[config.ActionCardID]
        //         World.Current.EntityManager.EffectFactory.AddSkill(skill)
        //         Game.EventManager.Emit(EventList.PLAYER_USE_SKILL_CARD, data)

        //         World.Current.EntityManager.Info.GetEntityArrayWithCamp(Camp.Player).forEach((entity) => {
        //             World.Current.EffectManager.Play({
        //                 Prefab: "Prefabs/Effects/buff",
        //                 Parent: entity.node
        //             })
        //         })
        //     }

        //     if (drop.IsRepeat === 0) {
        //         this.drops = this.drops.filter(c => {
        //             return c != drop
        //         })
        //     }
        // }, this)
    }

    showTeams() {
        this.team1.removeAllChildren();
        this.team2.removeAllChildren();
        this.team3.removeAllChildren();
        this.sortArray(SolidierMgr.Instance.team1).forEach((item, index) => {
            const unit = item as UnitSoldier;
            if (unit) {
                let obj = NodePool.Instance.getSoldierNode(unit.id);
                obj.children.forEach(child => {
                    child.active = child.name == 'Skin' || child.name == 'buff';
                });
                obj.getChildByPath('Skin').setScale(unit.originScale, unit.originScale, unit.originScale);
                obj.parent = this.team1;
                obj.setPosition(unit.position.x, unit.position.y, 0)
            }
        })
        this.sortArray(SolidierMgr.Instance.team2).forEach((item, index) => {
            const unit = item as UnitSoldier;
            if (unit) {
                let obj = NodePool.Instance.getSoldierNode(unit.id);
                obj.children.forEach(child => {
                    child.active = child.name == 'Skin' || child.name == 'buff';
                });
                obj.getChildByPath('Skin').setScale(unit.originScale, unit.originScale, unit.originScale);
                obj.parent = this.team2;
                obj.setPosition(unit.position.x, unit.position.y, 0)
            }
        })

        this.sortArray(SolidierMgr.Instance.team3).forEach((item, index) => {
            const unit = item as UnitSoldier;
            if (unit) {
                let obj = NodePool.Instance.getSoldierNode(unit.id);
                obj.children.forEach(child => {
                    child.active = child.name == 'Skin' || child.name == 'buff';
                });
                obj.getChildByPath('Skin').setScale(unit.originScale, unit.originScale, unit.originScale);
                obj.parent = this.team3;
                obj.setPosition(unit.position.x, unit.position.y, 0)
            }
        })
        let team1Pos = SolidierMgr.Instance.team1Pos
        let team2Pos = SolidierMgr.Instance.team2Pos
        let team3Pos = SolidierMgr.Instance.team3Pos
        this.team1.setPosition(this.team1.position.x, team1Pos, this.team1.position.z);
        this.team2.setPosition(this.team2.position.x, team2Pos, this.team2.position.z);
        this.team3.setPosition(this.team3.position.x, team3Pos, this.team3.position.z);
    }

    private sortArray(arr: any[]): any[] {
        const result: any[] = [];
        for (let i = 0; i < arr.length; i++) {
            result.push(arr[i]);
        }
        // return result;
        // if (i % 2 === 0) {
        //     // 偶数索引元素添加到数组头部
        //     result.unshift(arr[i]);
        // } else {
        //     // 奇数索引元素添加到数组尾部
        //     result.push(arr[i]);
        // }
        return result;
    }
}
