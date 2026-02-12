import { _decorator, Button, Component, instantiate, Label, Node, ProgressBar } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { eMessageType } from '../Chat/UIChatParticulars';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import { UIShowTabChatData } from '../Chat/UIShowTabChat';
import { UIRoleInvite } from '../Home/UIRoleInvite';
const { ccclass, property } = _decorator;

@ccclass('CountDamage')
export class CountDamage extends Component {
    @property(Node)
    damageView: Node = null;
    @property(Node)
    teamDamageView: Node = null;
    private damageContent: Node;
    private teamDamageContent: Node;
    private primNode: Node;
    private teamPrimNode: Node;

    private damageNode: { damage: number, skillId: number }[] = [];
    start() {
        this.damageContent = this.damageView.getChildByPath('view/content');
        this.teamDamageContent = this.teamDamageView.getChildByPath('view/content');

        this.teamPrimNode = instantiate(this.teamDamageContent.children[0])
        this.primNode = instantiate(this.damageContent.children[0]);
        this.damageContent.removeAllChildren();
        this.teamDamageContent.removeAllChildren();
        this.node.on(Button.EventType.CLICK, () => {
            if (Fighting.Instance.getTotalDamage().length >= 2) {
                this.teamDamageView.active = !this.damageView.active;
            }
            this.damageView.active = !this.damageView.active;
        })
        this.node.parent.getChildByName("ChatBtn")?.on(Button.EventType.CLICK, () => {
            // let data: ShowTabData = {
            //     titleNames: ['私聊'],
            //     tabNames: ['私聊'],
            //     views: [UIEnum.UIChatParticulars],
            //     defaultSelectTabIndex: 0,
            //     otherData: { messageType: eMessageType.Share }
            // };
            // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
            let strArr = ['招募', '配置求助', '跨服', '私聊', '仙盟', '赛季', '联盟']
            let guildLock = GM.player.guildSystem.guildBaseInfo.guildId ? true : false
            let lock = [false, false, true, true, guildLock, false, false]
            let newData: UIShowTabChatData = {
                index: 3,//索引，从0开始
                titleNames: strArr,
                isLock: lock,//是否锁定ta
                otherData: null,
            }
            // GM.UIMgr.Open(UIEnum.UIShowTab, data as any);
            GM.UIMgr.Open(UIEnum.UIShowTabChat, newData as any);
        })
    }
    InitShow(allDamage: number, selfDamage: number, index: number, name: string) {
        let damageNode: Node = this.teamDamageContent.children[index];
        if (!damageNode) {
            damageNode = instantiate(this.teamPrimNode);
            this.teamDamageContent.addChild(damageNode);
        }
        damageNode.getChildByName('name').getComponent(Label).string = name;
        damageNode.getChildByName('baifengbi').getComponent(Label).string = ((selfDamage / allDamage) * 100).toFixed(2) + '%';
        damageNode.getChildByName('baifengbi-001').getComponent(Label).string = Utils.formatNumberWithUnitGame(selfDamage);
        damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = selfDamage / allDamage;
    }
    update(deltaTime: number) {
        if (this.damageView.active || this.teamDamageView.active) {
            if (Fighting.Instance.getTotalDamage().length >= 2) {
                //组队状态
                let allDamageArr: number[] = [];
                for (let i = 0; i < Fighting.Instance.getTotalDamage().length; ++i) {
                    let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[i];
                    //let damage: { damage: number, skillId: number }[] = []
                    allDamageArr[i] = 0;
                    Object.entries(map).forEach(([key, value]) => {
                        //    damage.push({ damage: value, skillId: Number(key) });
                        allDamageArr[i] += value;
                    })
                }
                let nowAllDamage: number = allDamageArr[0] + allDamageArr[1];
                if (allDamageArr[0] > allDamageArr[1]) {
                    if (UIRoleInvite._instance.isHourseOwner == true) {
                        //自己是房主
                        this.InitShow(nowAllDamage, allDamageArr[0], 0, GM.player.playerInfo.name);
                        this.InitShow(nowAllDamage, allDamageArr[1], 1, UIRoleInvite._instance.friendInfo.fName);
                    } else {
                        this.InitShow(nowAllDamage, allDamageArr[0], 0, UIRoleInvite._instance.friendInfo.fName);
                        this.InitShow(nowAllDamage, allDamageArr[1], 1, GM.player.playerInfo.name);
                    }

                } else {
                    if (UIRoleInvite._instance.isHourseOwner == true) {
                        //自己是房主
                        this.InitShow(nowAllDamage, allDamageArr[1], 0, UIRoleInvite._instance.friendInfo.fName);
                        this.InitShow(nowAllDamage, allDamageArr[0], 1, GM.player.playerInfo.name);
                    } else {
                        this.InitShow(nowAllDamage, allDamageArr[1], 0, GM.player.playerInfo.name);
                        this.InitShow(nowAllDamage, allDamageArr[0], 1, UIRoleInvite._instance.friendInfo.fName);
                    }
                }
                return;
            }
            //显示才更新
            let map: { [key: number]: number } = Fighting.Instance.getTotalDamage()[0];
            let damage: { damage: number, skillId: number }[] = []
            let allDamage: number = 0;
            Object.entries(map).forEach(([key, value]) => {
                damage.push({ damage: value, skillId: Number(key) });
                allDamage += value;
            })
            damage.sort((a, b) => {
                return b.damage - a.damage;
            })
            for (let i = 0; i < damage.length; i++) {
                let damageNode: Node = this.damageContent.children[i];
                if (!damageNode) {
                    damageNode = instantiate(this.primNode);
                    this.damageContent.addChild(damageNode);
                }
                if (damage[i].skillId == 0) {
                    //其他伤害
                    damageNode.getChildByName('name').getComponent(Label).string = "其他伤害"
                    damageNode.getChildByName('baifengbi').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
                    damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = damage[i].damage / allDamage;
                    continue;
                }
                damageNode.getChildByName('name').getComponent(Label).string = excel.Core_Core[damage[i].skillId].Name;
                damageNode.getChildByName('baifengbi').getComponent(Label).string = Utils.formatNumberWithUnitGame(damage[i].damage);
                damageNode.getChildByName('ProgressBar').getComponent(ProgressBar).progress = damage[i].damage / allDamage;
            }
        }
    }
}


