import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { ShowTabView } from '../Common/ShowTab/UIShowTab';
import { Guild5 } from '../RedPointList/Guild5';
import { Guild4 } from '../RedPointList/Guild4';
const { ccclass, property } = _decorator;

@ccclass('UIGuildBossReward')
export class UIGuildBossReward extends Component implements ShowTabView {
    private Content: Node;
    protected onLoad(): void {
        this.Content = this.node.getChildByPath('ScrollView/view/content');
    }
    protected start(): void {
        let content = this.node.parent.parent.getChildByPath('tabScv/view/content');
        let btn1 = content.children[0];
        let btn2 = content.children[1];

        btn1.getChildByPath('red').active = true;
        btn1.getChildByPath('red').addComponent(Guild4);
        btn2.getChildByPath('red').active = true;
        btn2.getChildByPath('red').addComponent(Guild5);
    }
    changeView(tabName: string) {
        if (!tabName) return;

        console.log('tabName：' + tabName);

        switch (tabName) {
            case '仙盟':
                this.updateGuild();
                break;
            case '个人':
                this.updateSelf();
                break;
            default:
                break;
        }
    }

    private updateGuild() {
        let titleHurt = '仙盟今日造成%s伤害'
        let guildSys = GM.player.guildSystem;
        let guildBossBattle = guildSys.guildBossBattle;
        let myGuildBossInfo = guildSys.guildPlayerSelfInfo.myGuildBossInfo;
        let taskArray = Object.values(excel.Alliance_AllianceAchieve);
        taskArray.sort((a, b) => {
            let getA = a.ID <= myGuildBossInfo.totalReward ? 1 : 0;
            let getB = b.ID <= myGuildBossInfo.totalReward ? 1 : 0;
            return getA - getB;
        });

        this.Content.children.forEach(item => item.active = false);
        for (let i = 0; i < taskArray.length; i++) {
            let config = taskArray[i];
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            let state = config.ID <= myGuildBossInfo.totalReward ? 1 : 0;

            let title = temp.getChildByPath('txt').getComponent(Label);
            let rewards = temp.getChildByPath('rewards');
            let have = temp.getChildByPath('have');
            let no = temp.getChildByPath('no');
            let go = have.getChildByPath('btn_Jump');
            let get = have.getChildByPath('btn_get');
            let progress = have.getChildByPath('ProgressBar');
            let num = have.getChildByPath('ProgressBar/num').getComponent(Label);

            title.string = titleHurt.replace('%s', Utils.GetBigNumTxt(config.GuildHitNum));

            rewards.children.forEach(item => item.active = false);
            for (let k = 0; k < config.GuildHitReward.length; k++) {
                let good = rewards.children[k];
                if (!good) {
                    good = instantiate(rewards.children[0]);
                    good.parent = rewards;
                }
                good.active = true;

                good.getComponent(Goods).init(config.GuildHitReward[k][0], { num: config.GuildHitReward[k][1] });
            }

            if (state == 1) {//已领取
                have.active = false;
                no.active = true;
            } else {
                have.active = true;
                no.active = false;
                if ((guildBossBattle?.totalDamage as number || 0) >= config.GuildHitNum) {//可领取
                    go.active = false;
                    get.active = true;
                    progress.active = false
                    get.off(Button.EventType.CLICK);
                    get.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(11216, { RewardType: 4, value: config.ID }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                this.openRewards(data);
                                this.updateGuild();
                            }
                        }, this);
                    }, this);
                } else {
                    go.active = true;
                    get.active = false;
                    progress.active = true;
                    progress.getComponent(ProgressBar).progress = (guildBossBattle?.totalDamage as number || 0) / config.GuildHitNum;
                    num.string = `${guildBossBattle?.totalDamage as number || 0}/${config.GuildHitNum}`
                }
            }
        }
    }

    private updateSelf() {
        let titleHurt = '个人今日造成%s伤害'
        let guildSys = GM.player.guildSystem;
        let guildBossBattle = guildSys.guildBossBattle;
        let myGuildBossInfo = guildSys.guildPlayerSelfInfo.myGuildBossInfo;
        let taskArray = Object.values(excel.Alliance_AllianceAchieve);
        taskArray.sort((a, b) => {
            let getA = a.ID <= myGuildBossInfo.individualReward ? 1 : 0;
            let getB = b.ID <= myGuildBossInfo.individualReward ? 1 : 0;
            return getA - getB;
        });

        this.Content.children.forEach(item => item.active = false);
        for (let i = 0; i < taskArray.length; i++) {
            let config = taskArray[i];
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;

            let state = config.ID <= myGuildBossInfo.individualReward ? 1 : 0;

            let title = temp.getChildByPath('txt').getComponent(Label);
            let rewards = temp.getChildByPath('rewards');
            let have = temp.getChildByPath('have');
            let no = temp.getChildByPath('no');
            let go = have.getChildByPath('btn_Jump');
            let get = have.getChildByPath('btn_get');
            let progress = have.getChildByPath('ProgressBar');
            let num = have.getChildByPath('ProgressBar/num').getComponent(Label);

            title.string = titleHurt.replace('%s', Utils.GetBigNumTxt(config.GuildHitNum));

            rewards.children.forEach(item => item.active = false);
            for (let k = 0; k < config.AchieveRward.length; k++) {
                let good = rewards.children[k];
                if (!good) {
                    good = instantiate(rewards.children[0]);
                    good.parent = rewards;
                }
                good.active = true;

                good.getComponent(Goods).init(config.AchieveRward[k][0], { num: config.AchieveRward[k][1] });
            }

            if (state == 1) {//已领取
                have.active = false;
                no.active = true;
            } else {
                have.active = true;
                no.active = false;
                if ((myGuildBossInfo?.damage as number || 0) >= config.HelpNums) {//可领取
                    go.active = false;
                    get.active = true;
                    progress.active = false;
                    get.off(Button.EventType.CLICK);
                    get.on(Button.EventType.CLICK, () => {
                        GM.Network.SendMsg(11216, { RewardType: 3, value: config.ID }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                this.openRewards(data);
                                this.updateSelf();
                            }
                        }, this);
                    }, this);
                } else {
                    go.active = true;
                    get.active = false;
                    progress.active = true;
                    progress.getComponent(ProgressBar).progress = (myGuildBossInfo?.damage as number || 0) / config.HelpNums;
                    num.string = `${myGuildBossInfo.damage as number || 0}/${config.HelpNums}`
                }
            }
        }
    }
    private openRewards(data: any) {
        const rewards: { [key: number]: number } = {};
        for (let i = 0; i < data.lootInfoList.length; i++) {
            if (rewards[data.lootInfoList[i].itemId]) {
                rewards[data.lootInfoList[i].itemId] += data.lootInfoList[i].itemNum as number;
            } else {
                rewards[data.lootInfoList[i].itemId] = data.lootInfoList[i].itemNum as number;
            }
        }
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
    }



}


