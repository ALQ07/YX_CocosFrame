import { _decorator, Button, Component, instantiate, Label, Layout, Node, ProgressBar, ScrollView, UITransform, v2 } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIMain } from './UIMain';
const { ccclass, property } = _decorator;

@ccclass('UILevelList')
export class UILevelList extends Component {
    private Content: Node;
    private LastLevel: Label;
    private LookBtn: Node;
    private CloseBtn: Node;
    private SelectBtn: Node;

    private SelectId: number = 0;
    private LastId: number = 0;
    private last_format: string;
    private hp_format: string;

    protected onLoad(): void {
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.LastLevel = this.node.getChildByPath('bg/bottom/greatYet/tips').getComponent(Label);
        this.LookBtn = this.node.getChildByPath('bg/bottom/greatYet/btn_go');
        this.CloseBtn = this.node.getChildByPath('bg/bottom/btn_close');
        this.SelectBtn = this.node.getChildByPath('bg/bottom/btn_go');

        this.SelectId = this.node.getComponent(UIComponent).arg;
        this.last_format = this.LastLevel.string;
        this.hp_format = this.Content.children[0].getChildByPath('text1').getComponent(Label).string;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.LookBtn.on(Button.EventType.CLICK, this.lookBtnClick, this);
        this.SelectBtn.on(Button.EventType.CLICK, this.selectBtnClick, this);

        this.LastId = GM.player.checkPoint.nowLv;
        GM.player.checkPoint.ordinary.ForEach((key, value) => {
            if (value.progress > 0 && value.progress / 10000 < 1) {
                this.LastId = value.id;
                return false;
            }
            return true;
        })
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    lookBtnClick() {
        let index = excel.Scene_Scene[this.LastId].scene_order - 1;
        let itemHight = this.Content.children[0].getComponent(UITransform).height;
        let spacingY = this.Content.getComponent(Layout).spacingY;
        const scrollOffset = index * (itemHight + spacingY); // 计算滚动偏移量
        this.Content.parent.parent.getComponent(ScrollView).scrollToOffset(v2(0, scrollOffset), 0.2);
    }

    selectBtnClick() {
        GM.UIMgr.FindByClass(UIMain).getComponent(UIMain).selectLv(this.SelectId);
        GM.UIMgr.Close(this.node);
    }


    protected start(): void {
        this.updateContent();
        this.updateLast();
    }

    private updateContent() {
        let nowLevel = GM.player.checkPoint.nowLv;
        let nowLvConfig = excel.Scene_Scene[nowLevel];
        let maxLevel = nowLevel;
        for (let i = 0; i < 2; i++) {
            if (excel.Scene_Scene[maxLevel + 1]) {
                maxLevel += 1;
            }
        }

        Object.values(excel.Scene_Scene).slice(0, excel.Scene_Scene[maxLevel].scene_order).forEach((item, index) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }

            let lvInfo = GM.player.checkPoint.ordinary.Get(item.Scene_id);

            let lvName = temp.getChildByPath('name').getComponent(Label);
            let icon = temp.getChildByPath('icon');
            let hpNum = temp.getChildByPath('text1').getComponent(Label);
            let allHp = temp.getChildByPath('text2');
            let tip = temp.getChildByPath('detail');
            let progress = temp.getChildByPath('reward/ProgressBar').getComponent(ProgressBar);
            let rewads = temp.getChildByPath('reward/items');
            let lock = temp.getChildByPath('lock');
            let select = temp.getChildByPath('select');

            lock.active = item.scene_order > nowLvConfig.scene_order;

            lvName.string = `${item.scene_order}.${item.Scene_name}`;
            Utils.setSpriteFrame(icon, item.scene_no);

            hpNum.node.active = allHp.active = false;
            // if (lvInfo.progress > 0) {
            //     if (lvInfo.progress / 10000 >= 1) {
            //         allHp.active = true;
            //     } else {
            //         hpNum.node.active = true;
            //         hpNum.string = this.hp_format.replace('%d', `${Math.floor(lvInfo.progress / 100)}%`);
            //     }
            // }

            tip.off(Button.EventType.CLICK);
            tip.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UILevelDetail, { id: item.Scene_id, type: 1 } as any);
            }, this);

            //  progress.progress = lvInfo.progress / 10000;
            let maxCanClaimIndex = -1;

            rewads.children.forEach((reward, index) => {
                reward.getChildByPath('normalBox').active = false;
                reward.getChildByPath('challengeBox').active = false;
                let box = item.is_challenge == 1 ? reward.getChildByPath('challengeBox') : reward.getChildByPath('normalBox');
                box.active = true;

                let lock = box.getChildByPath('box')
                lock.active = false;
                let canOpenBox = box.getChildByPath('canOpen');
                let openBox = box.getChildByPath('open');
                let boxAni = box.getChildByPath('canOpen/Box_Glow')
                const progressRequired = index === 0 ? 0.01 : index === 1 ? 1.0 : 1.0;
                const isProgressEnough = (lvInfo ? lvInfo.progress / 10000 : 0) >= progressRequired;

                const isCasualtyValid = index !== 2 || (lvInfo?.deadSoldiers < 5);
                console.log(lvInfo?.deadSoldiers);


                // 判断宝箱状态
                const isValidData = lvInfo && lvInfo.reward !== undefined;
                const isClaimed = isValidData && index < lvInfo.reward;
                const canClaim = isValidData && isProgressEnough && isCasualtyValid && !isClaimed;


                // 控制宝箱状态
                openBox.active = isClaimed;
                canOpenBox.active = !isClaimed;
                boxAni.active = canClaim;
                // if (canClaim) {
                //     tween(canOpenBox)
                //         .to(0.1, { angle: 5 })
                //         .to(0.1, { angle: 0 })
                //         .to(0.1, { angle: -5 })
                //         .to(0.1, { angle: 0 })
                //         .union()
                //         .repeatForever()
                //         .start()
                // } else {
                //     Tween.stopAllByTarget(canOpenBox)
                // }

                // 文字状态
                //  OpenTitle.active = isClaimed || canClaim;     // 已领取/可领取显示"已达成"
                //    canOpenTitle.active = !isClaimed && !canClaim;// 不可领取显示"未达成"
                // let box = item.getChildByPath('normalBox');
                // box.active = true;

                let reward1;
                switch (index) {
                    case 0:
                        reward1 = item.prize1;
                        break;
                    case 1:
                        reward1 = item.prize2;
                        break;
                    case 2:
                        reward1 = item.prize3;
                        break;
                }

                let pos = reward.worldPosition;
                // item.off(Button.EventType.CLICK);
                // item.on(Button.EventType.CLICK, () => {
                //     GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: reward, pos: pos } as any);
                // }, this);
                canOpenBox.off(Button.EventType.CLICK);
                canOpenBox.on(Button.EventType.CLICK, () => {
                    if (canClaim) {
                        GM.Network.SendMsg(11700, { function: 7, id: item.Scene_id }, (proto, data) => {
                            if (data.code == 0) {
                                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                                this.updateContent();
                            }
                        }, this);
                    } else {
                        GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: reward1, pos: pos } as any);
                    }
                })
                // lock.active = true;
                // openBtn.active = false;
                // open.active = false;
                // if (progress.progress > 0 && progress.progress >= index2 * 0.5) {
                //     if (lvInfo.reward < index2 + 1) {
                //         openBtn.active = true;
                //         openBtn.off(Button.EventType.CLICK);
                //         openBtn.on(Button.EventType.CLICK, () => {
                //             GM.Network.SendMsg(11700, { function: 7, id: item.Scene_id }, (proto, data) => {
                //                 if (data.code == 0) {
                //                     GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                //                     this.updateContent();
                //                 }
                //             }, this);
                //         }, this);
                //     } else {
                //         lock.active = false;
                //         open.active = true;
                //     }
                // }

                // let rewards;
                // switch (index2) {
                //     case 0:
                //         rewards = item.prize1;
                //         break;
                //     case 1:
                //         rewards = item.prize2;
                //         break;
                //     case 2:
                //         rewards = item.prize3;
                //         break;
                // }

                // let pos = reward.worldPosition;

                // reward.off(Button.EventType.CLICK);
                // reward.on(Button.EventType.CLICK, () => {
                //     GM.UIMgr.Open(UIEnum.UILevelRewardShow, { reward: rewards, pos: pos } as any);
                // }, this);
                if (canClaim && index > maxCanClaimIndex) {
                    maxCanClaimIndex = index;
                }
            });
            if (maxCanClaimIndex !== -1) {
                progress.progress = maxCanClaimIndex === 2 ? 1.0 : maxCanClaimIndex === 1 ? 0.5 : 0;
            } else {
                // 没有可领取时根据已领取状态显示
                const rewardCount = lvInfo ? lvInfo.reward : 0;
                progress.progress = rewardCount >= 3 ? 1.0 : rewardCount >= 1 ? 0.5 : 0;
            }

            if (progress.progress >= 1) {
                allHp.active = true;
            } else {
                hpNum.node.active = true;
                hpNum.string = this.hp_format.replace('%d', `${Math.floor(lvInfo.progress / 100)}%`);
            }

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                this.Content.children.forEach(item => {
                    item.getChildByPath('select').active = false;
                })
                select.active = true;
                this.SelectId = item.Scene_id;
            }, this);
        })
    }

    updateLast() {
        let lastConfig = excel.Scene_Scene[this.LastId];
        this.LastLevel.string = this.last_format.replace('%d', lastConfig.scene_order.toString()).replace('%s', lastConfig.Scene_name);
    }
}