import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import GM from '../../../GM/GM';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { eMessageType } from '../Chat/UIChatParticulars';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
const { ccclass, property } = _decorator;

@ccclass('UIShare')
export class UIShare extends Component {
    private ModelQuality: Node;
    private ModelIcon: Node;
    private ModelStar: Node;
    private ModelContent: Node;
    private CoreQuality: Node;
    private CoreIcon: Node;
    private CoreStar: Node;
    private CoreContent: Node;
    private GemEquipContent: Node;
    private GemContent: Node;
    private PlayerIcon: Node;
    private Lv: Label;
    private Name: Label;
    private PowerNum: Label;
    private Gender: Node;
    private CloseBtn: Node;
    private ShareBtn: Node;
    private ShareType: Node;
    private Mask: Node;
    private WorldBtn: Node;
    private GuildBtn: Node;

    private PlayerInfo: pb.chatPlayerShare = null;
    private ShowBtn: boolean = false;

    private NowPos: number = 2;  //默认装备选择部位头盔是2

    protected onLoad(): void {
        this.ModelQuality = this.node.getChildByPath('Content/Player/Infobg/skincardbg');
        this.ModelIcon = this.node.getChildByPath('Content/Player/Infobg/skincardbg/mod');
        this.ModelStar = this.node.getChildByPath('Content/Player/Infobg/skincardbg/star');
        this.ModelContent = this.node.getChildByPath('Content/Player/Infobg/ScrollView/view/content');
        this.CoreQuality = this.node.getChildByPath('Content/Core/Infobg/skincardbg');
        this.CoreIcon = this.node.getChildByPath('Content/Core/Infobg/skincardbg/mod');
        this.CoreStar = this.node.getChildByPath('Content/Core/Infobg/skincardbg/star');
        this.CoreContent = this.node.getChildByPath('Content/Core/Infobg/ScrollView/view/content');
        this.GemEquipContent = this.node.getChildByPath('Content/gem/Infobg/Equip/view/content');
        this.GemContent = this.node.getChildByPath('Content/gem/Infobg/effectdesc/view/content');
        this.PlayerIcon = this.node.getChildByPath('Content/PlayerInfo/Avatar');
        this.Lv = this.node.getChildByPath('Content/PlayerInfo/level/num').getComponent(Label);
        this.Name = this.node.getChildByPath('Content/PlayerInfo/Name').getComponent(Label);
        this.PowerNum = this.node.getChildByPath('Content/PlayerInfo/PowerBg/Label').getComponent(Label);
        this.Gender = this.node.getChildByPath('Content/PlayerInfo/gender');
        this.CloseBtn = this.node.getChildByPath('Botton/close');
        this.ShareBtn = this.node.getChildByPath('Botton/btn_shareFriend');
        this.ShareType = this.node.getChildByPath('Botton/btn_shareType');
        this.Mask = this.node.getChildByPath('mask');
        this.WorldBtn = this.node.getChildByPath('mask/ScrollView/view/content/world');
        this.GuildBtn = this.node.getChildByPath('mask/ScrollView/view/content/guild');

        this.PlayerInfo = this.node.getComponent(UIComponent).arg.PlayerInfo;
        this.ShowBtn = this.node.getComponent(UIComponent).arg.ShowBtn;

        this.ShareBtn.on(Button.EventType.CLICK, this.shareBtnClick, this);
        this.ShareType.on(Button.EventType.CLICK, this.shareTypeBtnClick, this);
        this.Mask.on(Button.EventType.CLICK, this.maskBtnClick, this);
        this.WorldBtn.on(Button.EventType.CLICK, this.worldBtnClick, this);
        this.GuildBtn.on(Button.EventType.CLICK, this.guildBtnClick, this);
    }

    shareBtnClick() {
        GM.UIMgr.Open(UIEnum.UIFriendShare);
    }

    maskBtnClick() {
        this.Mask.active = false;
    }

    shareTypeBtnClick() {
        this.Mask.active = true;
    }

    protected start(): void {
        this.updateUI();
    }

    worldBtnClick() {
        this.Mask.active = false;
        // let data: ShowTabData = {
        //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     views: [UIEnum.UIChatParticulars],
        //     defaultSelectTabIndex: 1,
        //     otherData: { messageType: eMessageType.Share }
        // };
        // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);

        let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
        let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
        let lock = [false, false, true, true, guildLock, false, false]
        let newData: UIShowTabChatData = {
            index: 2,//索引，从0开始
            titleNames: strArr,
            isLock: lock,//是否锁定ta
            otherData: { messageType: eMessageType.Share }
        }
        GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);

    }

    guildBtnClick() {
        this.Mask.active = false;
        if (!GM.player.guildSystem.JoinInGuild()) {
            Utils.ShowTip('未加入军团不可分享');
            return;
        }
        this.Mask.active = false;
        // let data: ShowTabData = {
        //     titleNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     tabNames: ['招募', '跨服', '私聊', '军团', '组队'],
        //     views: [UIEnum.UIChatParticulars],
        //     defaultSelectTabIndex: 3,
        //     otherData: { messageType: eMessageType.Share }
        // };
        // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
        let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
        let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
        if (!guildLock) {
            Utils.ShowTip('请先加入仙盟');
        }
        let lock = [false, false, true, true, guildLock, false, false]
        let newData: UIShowTabChatData = {
            index: 4,//索引，从0开始
            titleNames: strArr,
            isLock: lock,//是否锁定ta
            otherData: { messageType: eMessageType.Share }
        }
        GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);

    }

    updateUI() {
        this.updatePlayer();
        this.updateCore();
        this.updateGem();
        this.updateGemEquipContent();
        this.updateGem();
        this.updateBase();
        this.updateBtns();
    }

    updatePlayer() {
        let skinInfo = this.PlayerInfo.roleInfo.characterSkin;

        let skinConfig = excel.Skin_Skin[skinInfo.dressId];
        Utils.setSpriteFrame(this.ModelIcon, skinConfig.SkinRes);
        this.ModelStar.children.forEach((item, index) => {
            item.getChildByPath('have').active = (index + 1) <= skinInfo.skin[skinInfo.dressId];
        })

        //三个技能装备数据
        let skill1: number[] = [];
        let skill2: number[] = [];
        let skill3: number[] = [];
        let allSkill: Array<number[]> = [];

        Object.keys(skinInfo.skill).forEach(key => {
            if (parseInt(key) / 100 == skinInfo.skillId) {//筛选当前选择的那一套技能
                switch (Math.floor((parseInt(key) % 100) / 10)) {
                    case 1:
                        skill1.push(skinInfo.skill[key]);
                        break;
                    case 2:
                        skill2.push(skinInfo.skill[key]);
                        break;
                    case 3:
                        skill3.push(skinInfo.skill[key]);
                        break;
                }
            }
        })

        allSkill.push(skill1, skill2, skill3);

        this.ModelContent.children.forEach((item, index) => {
            let skills = allSkill[index];
            let have = item.getChildByPath('have');
            let no = item.getChildByPath('no');

            if (skills.length > 0) {
                have.active = true;
                no.active = false;
                let star = have.getChildByPath('icon/star');
                let skillContent = have.getChildByPath('skilldesc');
                star.children.forEach((item, index) => {
                    item.getChildByPath('have').active = (index + 1) <= skills.length;
                })

                skillContent.children.forEach(item => item.active = false);
                skills.forEach((id, index) => {
                    let skillConfig = excel.Skin_SkinLevel[id];
                    let temp = skillContent.children[index];
                    if (!temp) {
                        temp = instantiate(skillContent.children[0]);
                        temp.parent = skillContent;
                    }
                    temp.active = true;
                    temp.getChildByPath('desc').getComponent(Label).string = skillConfig.SkillDesc;
                })
            } else {
                have.active = false;
                no.active = true;
            }
        })
    }

    updateCore() {
        let coreInfo = this.PlayerInfo.coreInfo;

        let coreConfig = excel.Core_CoreSkin[coreInfo.coreSkin[0]];
        Utils.setSpriteFrame(this.CoreIcon, coreConfig.SkinRes);
        let qualityConfig = excel.Quality_quality[coreConfig.Quality];
        Utils.setSpriteFrame(this.CoreQuality, qualityConfig.QualityBg, SpriteType.quailityIcon);

        this.CoreStar.children.forEach((item, index) => {
            item.getChildByPath('have').active = (index + 1) <= coreInfo.coreSkin[coreInfo.coreSkin[0]];
        })

        //三个技能装备数据
        let skill1: number[] = [];
        let skill2: number[] = [];
        let skill3: number[] = [];
        let allSkill: Array<number[]> = [];

        let type = coreInfo.coreSkill[0];
        Object.keys(coreInfo.coreSkill).forEach(key => {
            if (parseInt(key) / 100 == type) {//筛选当前选择的那一套技能
                switch (Math.floor((parseInt(key) % 100) / 10)) {
                    case 1:
                        skill1.push(coreInfo.coreSkill[key]);
                        break;
                    case 2:
                        skill2.push(coreInfo.coreSkill[key]);
                        break;
                    case 3:
                        skill3.push(coreInfo.coreSkill[key]);
                        break;
                }
            }
        })

        allSkill.push(skill1, skill2, skill3);

        this.CoreContent.children.forEach((item, index) => {
            let skills = allSkill[index];
            let have = item.getChildByPath('have');
            let no = item.getChildByPath('no');

            if (skills.length > 0) {
                have.active = true;
                no.active = false;
                let star = have.getChildByPath('icon/star');
                let skillContent = have.getChildByPath('skilldesc');
                star.children.forEach((item, index) => {
                    item.getChildByPath('have').active = (index + 1) <= skills.length;
                })

                skillContent.children.forEach(item => item.active = false);
                skills.forEach((id, index) => {
                    let skillConfig = excel.Skin_SkinLevel[id];
                    let temp = skillContent.children[index];
                    if (!temp) {
                        temp = instantiate(skillContent.children[0]);
                        temp.parent = skillContent;
                    }
                    temp.active = true;
                    temp.getChildByPath('desc').getComponent(Label).string = skillConfig.SkillDesc;
                })
            } else {
                have.active = false;
                no.active = true;
            }
        })
    }

    updateGemEquipContent() {
        this.GemEquipContent.children.forEach((item, index) => {
            item.getChildByPath('select').active = parseInt(item.name) == this.NowPos;

            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                this.NowPos = parseInt(item.name);
                this.GemEquipContent.children.forEach((item, index) => {
                    item.getChildByPath('select').active = parseInt(item.name) == this.NowPos;
                })
                this.updateGem();
            }, this);
        })
    }

    updateGem() {
        this.GemContent.children.forEach(item => item.active = false);
        let gemInfo = this.PlayerInfo.gemInfoList;
        let curIndex = 0;
        gemInfo.forEach(item => {
            if (item.position == this.NowPos) {
                let temp = this.GemContent.children[curIndex++];
                if (!temp) {
                    temp = instantiate(this.GemContent.children[0]);
                    temp.parent = this.GemContent;
                }
                temp.active = true;

                let good = temp.getChildByPath('Goods');
                let descLabel = temp.getChildByPath('desc').getComponent(Label);

                good.getComponent(Goods).init(item.qualityId, { num: false, onClick: false });
                let cfg: excel.IGem_GemRow = excel.Gem_Gem[item.gemId];
                const attrs = cfg.Gem_Attr;
                let desc = cfg.GemDesc;
                let index = 0;
                desc = desc.replace(/%d/g, () => {
                    let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
                    let replaceValue: string = "";
                    if (attr.IsTime) {
                        replaceValue = (attrs[index][1] / attr.IsTime).toString();
                    } else {
                        replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
                    }
                    index++;
                    return replaceValue;
                })
                descLabel.string = desc;
            }
        })
    }

    updateBase() {
        let baseInfo = this.PlayerInfo.playerBaseInfo;
        Utils.setSpriteFrame(this.PlayerIcon, baseInfo.icon);
        this.Lv.string = baseInfo.lv + '';
        this.Name.string = baseInfo.name;
        this.PowerNum.string = baseInfo.power + '';
        this.Gender.getChildByPath('nan').active = baseInfo.sex == 1;
        this.Gender.getChildByPath('nv').active = baseInfo.sex == 0;

    }

    updateBtns() {
        this.ShareBtn.active = this.ShowBtn;
        this.ShareType.active = this.ShowBtn;
    }
}