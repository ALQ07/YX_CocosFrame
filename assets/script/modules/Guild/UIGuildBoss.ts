import { _decorator, Button, Component, instantiate, Label, Node, Prefab, RichText, sp, Sprite } from 'cc';
import { FightType } from 'db://assets/plugin/FightUtils';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { PlayerCultivateInfo } from '../Core/PlayerCultivateInfo';
import { UIRankUIArg } from '../Rank/UIRank';
const { ccclass, property } = _decorator;

@ccclass('UIGuildBoss')
export class UIGuildBoss extends Component {
    private CloseBtn: Node;
    private BackBtn: Node;

    private RemainderNode: RichText;
    private Stop: RichText;
    private TodayRankBtn: Node;
    private RewardsRankBtn: Node;
    private RewardLayout: Node;
    private BossModel: sp.Skeleton;
    private BossName: Label;

    private Formation: Node;
    private FormationTips: Node;

    private Attr: Label;
    private Layers: Label;
    private FormationEndTime: Label;
    private TodayDamage: Label;
    private TodayAllDamage: Label;
    private ChallengeTimes: Label;
    private ChallengeBtn: Node;
    // private RedDot: Node;
    // private BoxNum: Label;
    // private BoxTips: Label;

    private remainder_format: string;
    private name_format: string;
    private progress_format: string;
    private formation_times_format: string;
    private attr_format: string;
    private layers_format: string;
    private challenge_times_format: string;
    //private box_num_format: string;
    private stop_format: string;
    //private box_tips_format: string;
    private formation_end_time_format: string;
    private remainder: number = 0;


    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.BackBtn = this.node.getChildByPath('bg/btn_esc');

        this.RemainderNode = this.node.getChildByPath('bg/Challenge/Count_top/rd_img_award/rd_txt_time').getComponent(RichText);
        this.Stop = this.node.getChildByPath('bg/Challenge/Count_top/rd_img_award/rd_txt_time1').getComponent(RichText);
        this.TodayRankBtn = this.node.getChildByPath('bg/Challenge/Count_top/btn_rank');
        this.RewardsRankBtn = this.node.getChildByPath('bg/Challenge/Count_top/btn_award');

        this.RewardLayout = this.node.getChildByPath('bg/Challenge/Formation/todayReward/Layout');
        this.BossModel = this.node.getChildByPath('bg/Challenge/Count_top/Model').getComponent(sp.Skeleton);
        this.BossName = this.node.getChildByPath('bg/Challenge/Count_top/rd_img_name/boss_name').getComponent(Label);

        this.Formation = this.node.getChildByPath('bg/Challenge/Formation/base/button');
        this.FormationTips = this.node.getChildByPath('bg/Challenge/Formation/base/title/tips');

        this.Attr = this.node.getChildByPath('bg/Challenge/Formation/Markup/Label').getComponent(Label);
        this.Layers = this.node.getChildByPath('bg/Challenge/Formation/StackingLayers/Label').getComponent(Label);
        this.FormationEndTime = this.node.getChildByPath('bg/Challenge/Formation/Remainder/Label').getComponent(Label);
        this.TodayDamage = this.node.getChildByPath('bg/Challenge/Formation/todayDamage/Label').getComponent(Label);
        this.TodayAllDamage = this.node.getChildByPath('bg/Challenge/Formation/todayAllDamage/Label').getComponent(Label);
        this.ChallengeTimes = this.node.getChildByPath('bg/Challenge/Count_down/rd_times_num').getComponent(Label);
        this.ChallengeBtn = this.node.getChildByPath('bg/Challenge/Count_down/btn_challange');

        //this.BoxNum = this.node.getChildByPath('Damage/box').getComponent(Label);
        //this.BoxTips = this.node.getChildByPath('Damage/Label').getComponent(Label);
        this.remainder_format = this.RemainderNode.string;
        this.stop_format = this.Stop.string;
        this.name_format = this.BossName.string;
        this.attr_format = this.Attr.string;
        this.layers_format = this.Layers.string;
        this.challenge_times_format = this.ChallengeTimes.string;
        //this.box_num_format = this.BoxNum.string;
        //this.box_tips_format = this.BoxTips.string;
        this.formation_end_time_format = this.FormationEndTime.string;
        this.CloseBtn.on(Button.EventType.CLICK, this.Close, this);
        this.BackBtn.on(Button.EventType.CLICK, this.Close, this);
        this.TodayRankBtn.on(Button.EventType.CLICK, this.showTodayRank, this);
        this.RewardsRankBtn.on(Button.EventType.CLICK, this.showRewardsRank, this);
        this.FormationTips.on(Button.EventType.CLICK, this.showFormationList, this);
        this.Formation.on(Button.EventType.CLICK, this.sendFormation, this);
        this.ChallengeBtn.on(Button.EventType.CLICK, this.Challenge, this);
    }

    Close() {
        GM.UIMgr.Close(this.node);
    }

    start() {
        this.updateUI();
        this.updateTime();
        this.schedule(() => {
            this.updateTime();
        }, 1)
        GM.EventMgr.Listen([11222, 11223, 11224, 11219], () => {
            this.updateUI();
        }, this);
        const { guildBossBattle, guildPlayerSelfInfo } = GM.player.guildSystem;
        let myGuildBossInfo = guildPlayerSelfInfo.myGuildBossInfo;

        // this.updateBossImg(bossID);
        let bossInfo = Object.values(excel.Alliance_AllianceBoss).find(cfg => cfg.BossName == guildBossBattle.bossID);
        let monsterData = excel.Monster_Monster[bossInfo.ID];
        let icon = this.node.getChildByPath("bg/Challenge/Count_top/Model");
        GM.ResMgr.Res.load("Monster/" + monsterData.Model, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(bossInfo.Scale / 100, bossInfo.Scale / 100)
            monster.setPosition(0, 0, 0);
            icon.removeAllChildren();
            icon.addChild(monster);
        }
        )
    }

    updateUI() {
        const { guildBossBattle, guildPlayerSelfInfo } = GM.player.guildSystem;
        let myGuildBossInfo = guildPlayerSelfInfo.myGuildBossInfo;

        // this.updateBossImg(bossID);
        let bossInfo = Object.values(excel.Alliance_AllianceBoss).find(cfg => cfg.BossName == guildBossBattle.bossID);
        let sceneCfg = excel.Scene_Scene[bossInfo.BossName].drop_item
        this.RewardLayout.children.forEach((item) => { item.active = false })
        //Utils.setSpineModle(this.BossModel, MonsterModel, 'plugin');
        sceneCfg.forEach((item, index) => {
            let temp = this.RewardLayout.children[index];
            if (!temp) {
                temp = instantiate(this.RewardLayout.children[0]);
                this.RewardLayout.addChild(temp);
            }
            temp.active = true
            temp.getComponent(Goods).init(item[0], { num: item[1] });
        })
        this.BossName.string = excel.Monster_Monster[bossInfo.ID].MonsterName  //bossInfo.BossName.toString();
        this.ChallengeTimes.string = this.challenge_times_format.replace('%d', `${myGuildBossInfo.challengeTimes}`).replace('%d', excel.Alliance_constant[11].Value1.toString());
        this.Attr.string = this.attr_format.replace('%d', `${guildBossBattle.damageAddTimes}%`);
        this.Layers.string = this.layers_format.replace('%d', `${guildBossBattle.damageAddTimes}`).replace('%d', excel.Alliance_constant[19].Value1.toString());
        this.TodayDamage.string = Utils.GetBigNumTxt(guildPlayerSelfInfo.myGuildBossInfo.damage as number);
        this.TodayAllDamage.string = Utils.GetBigNumTxt(guildBossBattle.totalDamage as number);

        if (myGuildBossInfo.addTimes <= 0) {
            this.Formation.getChildByPath('Sprite').getComponent(Sprite).grayscale = true;
            this.Formation.getChildByPath('red').active = false;
        } else {
            this.Formation.getChildByPath('Sprite').getComponent(Sprite).grayscale = false;
            this.Formation.getChildByPath('red').active = true;
        }
    }
    sendFormation() {
        if (GM.player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo.addTimes <= 0) {
            Utils.ShowTip(Utils.getText(150004));
            return;
        }
        GM.Network.SendMsg(11222, { n: 11222 }, (proto: number, data: any) => {
            if (data.code === 0) {

            }
        }, this)
    }
    showFormationList() {
        GM.UIMgr.Open(UIEnum.UIRule, { title: Utils.getText(120003), text: Utils.getText(130003) } as any);
    }
    Challenge() {
        let bossInfo = GM.player.guildSystem.guildBossBattle;
        let myGuildBaseInfo = GM.player.guildSystem.guildPlayerSelfInfo.myGuildBossInfo;
        const uid = bossInfo.bossID;
        if (myGuildBaseInfo.challengeTimes <= 0) {
            Utils.ShowTip(Utils.getText(150023));
        } else {
            // 可挑战
            const { guildBossBattle, guildPlayerSelfInfo } = GM.player.guildSystem;
            let bossInfo = Object.values(excel.Alliance_AllianceBoss).find(cfg => cfg.BossName == guildBossBattle.bossID);
            const level = excel.Scene_Scene[bossInfo.BossName]
            let levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
            if (level.Scene_type == 2) {
                levelData = GM.player.checkPoint.elite.Get(level.Scene_id);
            }
            const fightCount = levelData.count || 0;
            const waves = Utils.getWavesBayLevelId(level.Scene_id, fightCount);
            const allAttrs = GM.player.attrSet;
            const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
            const startEffects = PlayerCultivateInfo.GetStartGeInfo();
            if (level.Scene_type == 5) {
                //攻击加成
                startEffects.push({
                    skillId: 0,
                    count: 0,
                    geIds: [excel.Alliance_constant[49].Value1]
                })
            }
            GM.UIMgr.Open(UIEnum.UIFight, {
                level,
                fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Local, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs }
            } as any);
            //GM.UIMgr.Open(UIEnum.UIGuildBossFight, { fightdata: data, rewards: data.rewards, allDamage: data.allDamage, bossNum: bossNum });
        }

    }
    showTodayRank() {
        // GM.Network.SendMsg(12100, { rankType: 5, beginRank: 1, endRank: GM.player.guildSystem.guildBaseInfo.memberNum }, (proto: number, data: any) => {
        //     if (data.code === 0 || data.code == 2348) {
        GM.UIMgr.Open(UIEnum.UIRank, { index: 2 } as UIRankUIArg);

        //              GM.UIMgr.Open(UIEnum.UIGuildBossRank, data);
        //     }
        // }, this);
    }
    showRewardsRank() {
        let data: ShowTabData = {
            titleNames: '仙盟首领奖励',
            tabNames: ['仙盟', '个人'],
            views: [UIEnum.UIGuildBossReward],
            defaultSelectTabIndex: 0,
            otherData: null
        };
        GM.UIMgr.Open(UIEnum.UIShowTabGuildBossReward, data as any);
    }
    updateTime() {
        const now = Utils.getNow().getTime();
        const bossEnd = Utils.getNow().setHours(excel.Alliance_constant[39].Value1, 0, 0, 0);
        let bossDifference = bossEnd - now;
        this.remainder = bossDifference;
        if (this.remainder <= 0) {
            this.remainder = 0;
        }
        //difference -= 5000 * 60;
        // 可挑战
        if (this.remainder > 0) {
            //this.ChallengeBtn.getComponent(Button).interactable = GM.player.guildSystem.GuildCanBattle();
            this.RemainderNode.node.active = true;
            this.Stop.node.active = false;
            this.RemainderNode.string = this.remainder_format.replace('%d', this.TimeFormat(this.remainder));
        } else {
            //this.ChallengeBtn.getComponent(Button).interactable = GM.player.guildSystem.GuildCanBattle();
            this.RemainderNode.node.active = false;
            this.Stop.node.active = true;
            this.Stop.string = this.stop_format.replace('%d', this.TimeFormat(now));
        }
        const endTime = GM.player.guildSystem.guildBossBattle.addCountDown as number * 1000;
        if (endTime - Utils.getNowTime() < 0) {
            this.FormationEndTime.node.active = false;
            this.Attr.string = this.attr_format.replace('%d', `${0}%`);
            this.Layers.string = this.layers_format.replace('%d', `${0}`).replace('%d', excel.Alliance_constant[19].Value1.toString());
        } else {
            this.FormationEndTime.node.active = true;
            this.FormationEndTime.string = this.formation_end_time_format.replace('%d', this.TimeFormat(endTime - Utils.getNowTime()));
            this.Attr.string = this.attr_format.replace('%d', `${GM.player.guildSystem.guildBossBattle.damageAddTimes}%`);
        }
    }
    TimeFormat(time: number) {
        if (time <= 0) {
            time = 0;
        }
        const hours = Math.floor((time % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((time % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((time % (1000 * 60)) / 1000);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
}


