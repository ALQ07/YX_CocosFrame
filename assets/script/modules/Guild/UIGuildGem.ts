import { _decorator, Button, Component, error, instantiate, Label, Node, Sprite, SpriteFrame } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_GuildPlayerInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GuildPlayerInfo';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UIGuildGem')
export class UIGuildGem extends Component {
    // private CloseBtn: Node;
    private ItemLayout: Node;
    private No: Node;
    private Have: Node;
    private Icon: SpriteFrame;
    private BuyBtn: Node;
    private BargainBtn: Node;
    private BuyIcon: Node;
    private Tips: Node;
    private TitleLayout: Node;
    private Content: Node;
    private Time: Label;

    private nowNumber: number;
    private time_format: string;

    protected onLoad(): void {
        // this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.ItemLayout = this.node.getChildByPath('bg/Layout');
        this.No = this.node.getChildByPath('bg/numBg/no');
        this.Have = this.node.getChildByPath('bg/numBg/have');
        this.BuyBtn = this.node.getChildByPath('bg/buyBtn');
        this.BargainBtn = this.node.getChildByPath('bg/bargainBtn');
        this.BuyIcon = this.node.getChildByPath('bg/buy');
        this.Tips = this.node.getChildByPath('bg/Title/Tips');
        this.TitleLayout = this.node.getChildByPath('bg/Title/Layout');
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.Time = this.node.getChildByPath('bg/time').getComponent(Label);

        this.time_format = this.Time.string;

        // this.CloseBtn.on(Button.EventType.CLICK, () => {
        //     GM.UIMgr.Close(this.node);
        // }, this);

        this.BuyBtn.on(Button.EventType.CLICK, () => {
            const diamond = GM.player.bagMap[excel.Alliance_constant[1].Value2[0][0]]?.itemNum as number || 0;
            if (diamond < (GM.player.guildSystem.guildGemInfo.nowPrice as number)) {
                // GM.UIMgr.Open(UIEnum.UILackOfProps, {
                //     itemId: excel.Alliance_constant[1].Value2[0],
                //     needNum: (GM.player.guildSystem.guildGemInfo.nowPrice as number) - diamond
                // });
                Utils.ShowTip(Utils.getText(100001));
                return;
            } else {
                // if (this.nowNumber < GM.player.guildSystem.guildBaseInfo.memberNum) {
                //     GM.UIMgr.Open(UIEnum.UIGuildBuyGemTips);
                //     return;
                // }
                GM.Network.SendMsg(11225, { uid: GM.player.guildSystem.guildBaseInfo.guildId }, (proto: number, data: any) => {
                    if (data.code == 0) {
                        // const rewards: { [key: number]: number } = {};
                        // let reward = excel.Alliance_AllianceBargainGoods[GM.player.guildSystem.guildGemInfo.goodsID];
                        // for (let i = 0; i < reward.GoodType.length; i++) {
                        //     if (rewards[reward.GoodType[i]]) {
                        //         rewards[reward.GoodType[i]] += reward.GoodNums[i];
                        //     } else {
                        //         rewards[reward.GoodType[i]] = reward.GoodNums[i];
                        //     }
                        // }

                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                    }
                }, this);
            }
        }, this);

        this.BargainBtn.on(Button.EventType.CLICK, () => {
            Utils.ShowTip('砍价成功');
            GM.Network.SendMsg(11225, { n: GM.player.guildSystem.guildBaseInfo.guildId }, (proto: number, data: any) => {
            }, this);
        }, this);

        GM.EventMgr.Listen([11225, 11219, 103], () => {
            this.updateUI();
        }, this);
    }

    protected start(): void {
        const goods = excel.Item_item[excel.Alliance_constant[1].Value2[0][0]];
        if (goods.Icon) {
            Utils.setSpriteFrame(this.No.getChildByPath('icon'), goods.Icon, SpriteType.icon);
            Utils.setSpriteFrame(this.Have.getChildByPath('bg/cost/icon'), goods.Icon, SpriteType.icon);
            Utils.setSpriteFrame(this.TitleLayout.getChildByPath('icon'), goods.Icon, SpriteType.icon);
            Utils.setSpriteFrame(this.Content.children[0].getChildByPath('icon'), goods.Icon, SpriteType.icon);
            Utils.setSpriteFrame(this.BuyBtn.getChildByPath('Layout/icon'), goods.Icon, SpriteType.icon);

        }
        this.updateUI();
        this.updateTime();
        this.schedule(() => {
            this.updateTime();
        }, 1);
    }

    private updateUI() {
        this.updateBase();
        this.updateContent();
    }

    private updateBase() {
        let guildSystem = GM.player.guildSystem;
        let gemInfo = guildSystem.guildGemInfo;
        let iconNum = excel.Alliance_constant[24].Value1;
        if (!gemInfo || gemInfo.nowPrice as number >= iconNum) {
            this.No.active = true;
            this.Have.active = false;
            this.No.getChildByPath('num').getComponent(Label).string = iconNum.toString();
        } else {
            this.No.active = false;
            this.Have.active = true;
            this.Have.getChildByPath('/num').getComponent(Label).string = iconNum.toString();
            this.Have.getChildByPath('bg/num').getComponent(Label).string = `${gemInfo.nowPrice}`;
            this.BuyBtn.getChildByPath('Layout/num').getComponent(Label).string = `${gemInfo.nowPrice}`;
        }


        let shopConfig = excel.Alliance_AllianceBargainGoods[gemInfo ? gemInfo.goodsID : 1];
        for (let i = 0; i < shopConfig.GoodType.length; i++) {
            let type = shopConfig.GoodType[i];
            let tmep = this.ItemLayout.children[i];
            if (!tmep) {
                tmep = instantiate(this.ItemLayout.children[0]);
                tmep.parent = this.ItemLayout;
            }
            tmep.getComponent(Goods).init(type, { num: shopConfig.GoodNums[i] });
        }
        let myGemInfo = guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildGemInfo
        if (myGemInfo.bargain == 0) {
            this.BargainBtn.active = true;
            this.BuyBtn.active = false;
            this.BuyIcon.active = false;
        } else if (myGemInfo.isBuyGem == 1) {
            this.BargainBtn.active = false;
            this.BuyBtn.active = false;
            this.BuyIcon.active = true;
        } else {
            this.BargainBtn.active = false;
            this.BuyBtn.active = true;
            this.BuyIcon.active = false;
        }
    }

    private updateContent() {
        let guildSystem = GM.player.guildSystem;
        let have: Array<PB_t_GuildPlayerInfo> = [];
        let notHave: Array<PB_t_GuildPlayerInfo> = [];

        guildSystem.guildMemberMap.guildMemberMap.ForEach((key, value) => {
            if (value.myGuildGemInfo.bargain == 0) {
                notHave.push(value);
            } else {
                have.push(value);
            }
            return true;
        });

        have.sort((a, b) => {
            return b.myGuildGemInfo.bargain - a.myGuildGemInfo.bargain;
        });
        this.nowNumber = have.length;

        this.TitleLayout.getChildByPath('people').getComponent(Label).string = `${have.length}/${have.length + notHave.length}`;
        this.TitleLayout.getChildByPath('number').getComponent(Label).string = `${excel.Alliance_constant[24].Value1 - (guildSystem.guildGemInfo?.nowPrice || 0)}`;

        this.Content.children.forEach(item => item.active = false);
        for (let i = 0; i < have.length; i++) {
            let config = have[i];
            let temp = this.Content.children[i];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;
            temp.getChildByPath('number').getComponent(Label).string = `${i + 1}.`;
            temp.getChildByPath('name').getComponent(Label).string = config.playerBaseInfo.name;
            temp.getChildByPath('num').getComponent(Label).string = config.myGuildGemInfo.bargain.toString();
            // if (config.myGuildGemInfo.isBuyGem == 1) {
            //     temp.getChildByPath('buy').active = true;
            // } else {
            //     temp.getChildByPath('buy').active = false;
            // }
        }
    }

    updateTime() {
        let nowTime = Math.floor(Utils.getNowTime() / 1000);
        let endTime = GM.player?.guildSystem?.guildGemInfo?.gemEndTime as number || 0;

        let dis = endTime - nowTime;
        this.Time.string = this.time_format.replace('%d', Utils.convertToHHMMSS(dis));
    }
}