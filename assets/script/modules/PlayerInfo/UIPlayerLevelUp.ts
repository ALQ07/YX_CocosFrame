import { _decorator, Button, Color, color, Component, instantiate, Label, Node, RichText, Sprite, Tween, tween, UIOpacity, UITransform, Vec2, Vec3 } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UISkillDetail } from '../Core/UIcoreDetail';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;
export interface UIPlayerLevelUpUIArg extends UIArg {
    beforeLv: number;
    afterLv: number;
    onclose: () => void;
}

export interface SkillInfo {
    skillDes: string;
    skillImagePath: string;
    skillLock: boolean;
    isDouBing: boolean;
}

@ccclass('UIPlayerLevelUp')
export class UIPlayerLevelUp extends Component {
    @property(Node)
    private beforeLevelNum: Node;
    @property(Node)
    private afterLevelNum: Node;
    @property(Node)
    private rewardSet: Node;
    @property(Node)
    private skillRewward: Node;
    @property(Node)
    private skillNode: Node;
    @property(Node)
    private skillTitle: Node;
    private onclose: () => void;
    private befroeLv: number;
    private afterLv: number;
    protected onLoad(): void {
        this.onclose = this.node.getComponent(UIComponent).arg.onclose;
        this.befroeLv = this.node.getComponent(UIComponent).arg.beforeLv;
        this.afterLv = this.node.getComponent(UIComponent).arg.afterLv;
        GM.AudioMgr.playOneShot(`SoundRes/UI/主角升级`);
    }
    start() {
        this.InitAllReward();
        this.InitSkill();
        this.InitLevelLabel();
    }
    InitLevelLabel(): void {
        let beforeLevelNumLabel = this.beforeLevelNum.getComponent(Label);
        let afterLevelNumLabel = this.afterLevelNum.getComponent(Label);
        beforeLevelNumLabel.string = this.befroeLv.toString();
        afterLevelNumLabel.string = this.afterLv.toString();
        let beforeLevelOpacity = this.beforeLevelNum.getComponent(UIOpacity);
        let afterLevelOpacity = this.afterLevelNum.getComponent(UIOpacity);
        //隐藏之前的等级
        let showBefore: Tween<UIOpacity> = tween(beforeLevelOpacity).to(0.3, { opacity: 0 }).call(() => {
            scaleDwon.start()
            showAfter2.start();
        });
        //变大变小
        let scaleUp: Tween<Node> = tween(this.afterLevelNum).to(0.3, { scale: new Vec3(4, 4, 1) });
        let scaleDwon: Tween<Node> = tween(this.afterLevelNum).to(0.3, { scale: new Vec3(1, 1, 1) });
        //显示之后的等级
        let showafter1: Tween<UIOpacity> = tween(afterLevelOpacity).to(0.3, { opacity: 100 })
        let showAfter2: Tween<UIOpacity> = tween(afterLevelOpacity).to(0.3, { opacity: 255 })
        //延迟后执行
        tween(beforeLevelOpacity).to(0.3, { opacity: 255 }).call(() => {
            showafter1.start();
            scaleUp.start();
        }).sequence(scaleUp, showBefore).start();
    }
    InitAllReward(): void {
        let levelExpRow: excel.ILevelExp_levelExpRow[] = Object.values(excel.LevelExp_levelExp);
        let reward: Map<number, number> = new Map();
        for (let i = this.befroeLv + 1; i <= this.afterLv; ++i) {
            let curReward: number[][] = levelExpRow[i].reward;
            for (let j = 0; j < curReward.length; ++j) {
                let num = reward.get(curReward[j][0]);
                if (num) {
                    reward.set(curReward[j][0], num + curReward[j][1])
                    continue;
                }
                reward.set(curReward[j][0], curReward[j][1]);
            }
        }
        let count = 0;
        let good: Node = instantiate(this.rewardSet.children[0]);
        let hasGood = false;
        let hasDaoJin = false
        let hasTiLi = false
        reward.forEach((value, key) => {
            let curGood: Node = this.rewardSet.children[count];
            if (!curGood) {
                curGood = instantiate(good)
                curGood.setParent(this.rewardSet);
            }
            if (key == 1002) {
                hasGood = true
            }
            if (key == 1001) {
                hasDaoJin = true
            }
            if (key == 1003) {
                hasTiLi = true
            }
            curGood.getComponent(Goods).init(key, {
                num: value, onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIItemtip, {
                        id: key,
                        num: value,
                    } as any);
                }
            })
            ++count;
        })
        let itemId = [1001, 1002, 1003]
        let itemPar = this.node.getChildByPath('image/CoinBox')
        for (let n = 0; n < itemPar.children.length; n++) {
            itemPar.children[n].getChildByPath('num').getComponent(Label).string = GM.player.bagMap.Get(itemId[n]).itemNum.toString();
            let icon = itemPar.children[n].getChildByPath('icon')
            Utils.setSpriteFrame(icon, excel.Item_item[itemId[n]].Icon, SpriteType.icon)
        }
        // if (hasDaoJin) {
        //     this.scheduleOnce(() => {
        //         this.flyItem(this.node.getChildByPath('image/lyNode1'), 0)
        //     }, 0.7)
        // }
        // if (hasGood) {
        //     this.scheduleOnce(() => {
        //         this.flyItem(this.node.getChildByPath('image/flyNode'), 1)
        //     }, 0.7)
        // }
        // if (hasTiLi) {
        //     this.scheduleOnce(() => {
        //         this.flyItem(this.node.getChildByPath('image/flyNode2'), 2)
        //     }, 0.7)
        // }
    }

    private flyItem(flyParent: Node, itemIndex: number) {
        let itemId = [1001, 1002, 1003]
        let itemPar = this.node.getChildByPath('image/CoinBox')
        let starPos = null
        let child = null
        for (let k = 0; k < this.rewardSet.children.length; k++) {
            if (this.rewardSet.children[k].getComponent(Goods).getIiemId() == itemId[itemIndex]) {
                child = this.rewardSet.children[k]
                starPos = flyParent.getComponent(UITransform).convertToNodeSpaceAR(child.getWorldPosition())
            }
        }
        let iconNode = itemPar.children[itemIndex].getChildByPath('icon')
        let temp = null;
        let endWordPos = iconNode.getWorldPosition()
        let endNodePos = flyParent.getComponent(UITransform).convertToNodeSpaceAR(endWordPos)
        let deleteTime = 0.2
        let baseX = 0
        let paseY = 0
        for (let i = 0; i < 9; i++) {
            temp = instantiate(iconNode);
            temp.active = true
            temp.parent = flyParent
            Utils.setSpriteFrame(temp, excel.Item_item[itemId[itemIndex]].Icon, SpriteType.icon)
            baseX = Math.random() * (50 + 50 + 1) - 50
            paseY = Math.random() * (50 + 50 + 1) - 50
            temp.setPosition(starPos.x + baseX, starPos.y + paseY)
            temp.scale = new Vec3(1, 1, 1)
        }
        for (let j = 0; j < flyParent.children.length; j++) {
            deleteTime += 0.2
            this.scheduleOnce(() => {
                tween(flyParent.children[j])
                    .to(0.2, { position: endNodePos })
                    .call(() => {
                        flyParent.children[j].active = false
                        flyParent.children[j].destroy()
                        Tween.stopAllByTarget(iconNode)
                        tween(iconNode)
                            .to(0.1, { scale: new Vec3(1.2, 1.2, 1.2) })
                            .to(0.1, { scale: new Vec3(1, 1, 1) })
                            .start()
                    })
                    .start()
            }, deleteTime)
        }
    }

    InitSkill(): void {
        let count = 0;
        let skillSeed: Node = instantiate(this.skillRewward.children[0]);
        let icon = null;
        let upLevelCfg = excel.LevelExp_levelExp[this.afterLv];
        let hasNewSkill = upLevelCfg.UnlockRes && upLevelCfg.UnlockRes.length > 0;  //是否有新技能
        let itemData: SkillInfo[] = []
        if (hasNewSkill) {
            count++
            let objData: SkillInfo = {
                skillDes: upLevelCfg.UnlockRewardDesc,
                skillImagePath: upLevelCfg.UnlockRes,
                skillLock: true,
                isDouBing: upLevelCfg.iconType[0][0] == 2
            }
            itemData.push(objData)
        }
        if (upLevelCfg.PreviewRewardIcon1 && upLevelCfg.PreviewRewardIcon1.length > 0) {
            count++
            let objData: SkillInfo = {
                skillDes: upLevelCfg.PreviewRewardDesc1,
                skillImagePath: upLevelCfg.PreviewRewardIcon1,
                skillLock: false,
                isDouBing: upLevelCfg.iconType[0][1] == 2
            }
            itemData.push(objData)
        }
        if (upLevelCfg.PreviewRewardIcon2 && upLevelCfg.PreviewRewardIcon2.length > 0) {
            count++
            let objData: SkillInfo = {
                skillDes: upLevelCfg.PreviewRewardDesc2,
                skillImagePath: upLevelCfg.PreviewRewardIcon2,
                skillLock: false,
                isDouBing: upLevelCfg.iconType[0][2] == 2
            }
            itemData.push(objData)
        }
        this.skillRewward.children.forEach((value) => { value.active = false })
        for (let index = 0; index < itemData.length; index++) {
            this.skillNode.active = true;
            this.skillTitle.active = true;
            let skill: Node = this.skillRewward.children[index];
            if (!skill) {
                skill = instantiate(skillSeed);
                skill.setParent(this.skillRewward);
            }
            skill.active = true;
            this.setInfo(skill, itemData[index])
        }
        // Object.values(excel.Core_Core).forEach(item => {
        //     this.skillNode.active = true;
        //     this.skillTitle.active = true;
        //     if (item.NeedLevel > this.befroeLv && item.NeedLevel <= this.afterLv) {
        //         let skill: Node = this.skillRewward.children[count];
        //         if (!skill) {
        //             skill = instantiate(skillSeed);
        //             skill.setParent(this.skillRewward);
        //         }
        //         skill.getChildByPath('name').getComponent(Label).string = item.Name
        //         skill.getChildByPath('desc').getComponent(Label).string = item.Detail
        //         icon = skill.getChildByPath('iconbg/icon').getComponent(Sprite)
        //         Utils.setSpriteFrame(icon, item.Res, SpriteType.skill);
        //         // skill.on(Button.EventType.CLICK, () => {
        //         //     GM.UIMgr.Open(UIEnum.UICoreDetail, {
        //         //         skillName: item.Name,
        //         //         skillIcon: null,
        //         //         skillDetail: item.Detail
        //         //     } as UISkillDetail)
        //         // })
        //         ++count;
        //     } else {
        //         this.skillNode.active = false;
        //         this.skillTitle.active = false;
        //     }
        // })
        // this.skillRewward.active = hasNewSkill;
        this.skillTitle.active = itemData.length > 0;
        if (hasNewSkill) {
        }
    }

    setInfo(item: Node, data: SkillInfo) {
        let itemName = item.getChildByPath('name').getComponent(RichText);
        let itemDes = item.getChildByPath('desc').getComponent(RichText);
        let itemLockName = item.getChildByPath('new/Tips/Name').getComponent(RichText);
        let itemLockDes = item.getChildByPath('new/Tips/Des').getComponent(RichText);
        let itemIcon = item.getChildByPath('icon').getComponent(Sprite);
        let itemLock = item.getChildByPath('wenhao');
        let douBingItem = item.getChildByPath('Minionicon');
        douBingItem.active = data.isDouBing;
        itemIcon.node.active = !douBingItem.active;
        item.getChildByPath('iconbg').active = data.skillLock;
        item.getComponent(Sprite).grayscale = !data.skillLock;
        itemLock.active = !data.skillLock;
        // itemIcon.grayscale = !data.skillLock;
        // itemIcon.color = data.skillLock ? color('#FFFFFF') : color('#000000')
        Utils.setSpriteFrame(douBingItem, data.skillImagePath)
        Utils.setSpriteFrame(itemIcon, data.skillImagePath)
        // itemName.string = data.skillName;
        itemDes.string = data.skillDes;
        // itemLockName.string = data.skillName;
        itemLockDes.string = data.skillDes;
        itemName.node.active = false
        itemDes.node.active = data.skillLock
        itemLockName.node.active = false
        itemLockDes.node.active = !data.skillLock

    }

    protected onDestroy(): void {
        this.onclose();
    }
}


