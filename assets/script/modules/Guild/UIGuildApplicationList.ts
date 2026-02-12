import { _decorator, Button, Component, instantiate, Label, Node, Sprite, Toggle, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { PB_t_PlayerBaseInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_PlayerBaseInfo';
const { ccclass, property } = _decorator;

@ccclass('UIGuildApplicationList')
export class UIGuildApplicationList extends Component {
    //private Bg: Node;
    private CloseBtn: Node;
    private Content: Node;
    private MinimumRestrictionToggle: Toggle;
    private CanRandJoinToggle: Toggle;
    private PowerSortToggle: Toggle;
    private Title: Node;
    private TitleContent: Node;
    private TitleMask: Node;
    private NowNumber: Label;
    private RejectionBtn: Node;
    private RejevtionNum: Label;
    private titleID: number;
    private Config: pb.ICSUpdateGuildConfig;

    protected onLoad(): void {
        //this.Bg = this.node.getChildByPath("bg");
        this.CloseBtn = this.node.getChildByPath("bg/btn_close");
        this.Content = this.node.getChildByPath("bg/ScrollView/view/content");
        this.MinimumRestrictionToggle = this.node.getChildByPath("bg/minimumRestrictionToggle").getComponent(Toggle);
        this.CanRandJoinToggle = this.node.getChildByPath("bg/canRandJoinToggle").getComponent(Toggle);
        this.PowerSortToggle = this.node.getChildByPath("bg/powerSortToggle").getComponent(Toggle);
        this.Title = this.node.getChildByPath("bg/title");
        this.TitleContent = this.node.getChildByPath("bg/title/List/view/Layout");
        this.TitleMask = this.node.getChildByPath("bg/title/mask");
        this.NowNumber = this.node.getChildByPath("bg/tips/num").getComponent(Label);
        this.RejectionBtn = this.node.getChildByPath("bg/rejectionBtn");
        this.RejevtionNum = this.node.getChildByPath("bg/rejectionBtn/num").getComponent(Label);
        const { canRandJoin, minTitleId, isPowerRank } = GM.player.guildSystem.guildBaseInfo;
        this.Config = { canRangJoin: canRandJoin, minTitleId, isPowerRank };
        GM.EventMgr.Listen([11204, 11219], () => this.updateUI(), this);
        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);

        this.RejectionBtn.on(Button.EventType.CLICK, this.allReject, this);
    }

    protected start(): void {
        this.InitToggle();
        this.updateUI();
        //this.updateTitleContent();
    }

    private updateUI() {
        this.updateContent();
        //this.updateTitle(false);
    }

    private updateContent() {
        this.Content.children.forEach(item => item.active = false);
        let guildSys = GM.player.guildSystem;
        const guildApplyMap = guildSys?.applyMap?.guildApplyMap;
        const updateItem = (itemnode: Node, item: PB_t_PlayerBaseInfo) => {
            const icon = itemnode.getChildByPath('head/rd_head').getComponent(Sprite);
            const lv = itemnode.getChildByPath('head/rd_lv/Label').getComponent(Label);
            const name = itemnode.getChildByPath('rd_txt_name').getComponent(Label);
            // const core = itemnode.getChildByPath('rd_txt_core').getComponent(Label);
            const title = itemnode.getChildByPath('rd_txt_title').getComponent(Label);
            // const titlebg = itemnode.getChildByPath('rd_pic_title').getComponent(Sprite);
            const power = itemnode.getChildByPath('head/Sprite-001/rd_txt_power').getComponent(Label);
            const agreeBtn = itemnode.getChildByPath('agreeBtn');
            const rejectionBtn = itemnode.getChildByPath('rejectionBtn');
            //const lvtitle = excel.attrlv_lvtitle[item.titleId];
            lv.string = `${item.lv}`;
            name.string = item.name;
            // core.string = item.arenaScore.toString();
            //title.string = `${lvtitle.Name}${lvtitle.Title}`;
            power.string = Utils.GetBigNumTxt(item.power as number);
            // if (lvtitle.break_txt_bg) {
            //   GM.ResMgr.Res.load(`${lvtitle.break_txt_bg}/spriteFrame`, SpriteFrame, (err, spriteframe) => {
            //     if (err) {
            //       error(err);
            //       return;
            //     }
            //     if (this.isValid) {
            //       titlebg.spriteFrame = spriteframe;
            //     }
            //   });
            // }
            // const path = item.icon ? item.icon : excel.constant_constant[47].Value5;
            // Utils.setProfile(icon, path);
            // icon.node.off(Node.EventType.TOUCH_END);
            // icon.node.on(Node.EventType.TOUCH_END, () => {
            //     GM.Network.SendMsg(10001, { uid: item.uid }, (proto: number, data: pb.SCSearchPlayer) => {
            //         if (data.code === 0) {
            //             GM.UIMgr.Open(UIEnum.UIPVPEnemyInfo, data.otherPlayer);
            //         } else {
            //             Utils.ErrorTip(data.code);
            //         }
            //     }, this);
            // }, this);
            agreeBtn.off(Button.EventType.CLICK);
            agreeBtn.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(11204, { uidList: [item.uid], isAgree: 1 }, (proto: number, data: any) => {
                    if (data.code == 1003) {
                        Utils.ShowTip('已加入其它仙盟')
                    }
                }, this);
            }, this);
            rejectionBtn.off(Button.EventType.CLICK);
            rejectionBtn.on(Button.EventType.CLICK, () => {
                GM.Network.SendMsg(11204, { uidList: [item.uid], isAgree: 0 }, () => { }, this);
            }, this);
        }
        const List = Object.values(guildApplyMap);
        if (GM.player.guildSystem.guildBaseInfo.isPowerRank) {
            //需要按照战力排序
            List.sort((a, b) => b.power - a.power);
        }
        let index = 0;
        for (let i = 0; i < List.length; i++) {
            let temp = this.Content.children[index++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            temp.active = true;
            updateItem(temp, List[i]);
            continue;
        }
        // List.ForEach((key, value) => {
        //     let temp = this.Content.children[index++];
        //     if (!temp) {
        //         temp = instantiate(this.Content.children[0]);
        //         temp.parent = this.Content;
        //     }
        //     temp.active = true;
        //     updateItem(temp, value);
        //     return true;
        // })
        this.NowNumber.string = this.RejevtionNum.string = `${guildSys.guildBaseInfo.todayJoinNum}/${excel.Alliance_constant[31].Value1}`;
    }

    // private updateTitleContent() {
    //     Object.values(excel.attrlv_lvtitle).forEach((value, index) => {
    //         let temp = this.TitleContent.children[index];
    //         if (!temp) {
    //             temp = instantiate(this.TitleContent.children[0]);
    //             temp.parent = this.TitleContent;
    //         }
    //         temp.active = true;
    //         temp.getChildByPath('Label').getComponent(Label).string = `${value.Name}${value.Title}`;
    //         temp.on(Button.EventType.CLICK, () => {
    //             GM.PlayClick();
    //             this.titleID = value.ID;
    //             this.updateTitle(false);
    //             this.sendConfig();
    //         }, this)
    //     });
    // }

    // private updateTitle(isOpen: boolean) {
    //     let configInfo = excel.attrlv_lvtitle[this.titleID];
    //     this.Title.getChildByPath('Label').getComponent(Label).string = `${configInfo.Name}${configInfo.Title}`;
    //     if (isOpen) {
    //         this.TitleMask.active = true;
    //         this.TitleContent.parent.parent.active = true;
    //         this.Title.getChildByPath('arrows').scale = new Vec3(1, -1, 1);
    //     } else {
    //         this.TitleMask.active = false;
    //         this.TitleContent.parent.parent.active = false;
    //         this.Title.getChildByPath('arrows').scale = new Vec3(1, 1, 1);
    //     }
    // }

    private InitToggle() {
        const { canRangJoin, minTitleId, isPowerRank } = this.Config;
        this.MinimumRestrictionToggle.isChecked = minTitleId != 1;
        this.CanRandJoinToggle.isChecked = canRangJoin == 1;
        this.PowerSortToggle.isChecked = isPowerRank == 1;
        this.titleID = minTitleId ? minTitleId : 1;
        this.MinimumRestrictionToggle.node.on('toggle', this.sendConfig, this);
        this.CanRandJoinToggle.node.on('toggle', this.sendConfig, this);
        this.PowerSortToggle.node.on('toggle', this.sendConfig, this);
    }

    allReject() {
        const guildApplyMap = GM.player.guildSystem?.applyMap?.guildApplyMap;
        const uidList = Object.values(guildApplyMap).map(item => item.uid);
        if (uidList.length) {
            GM.Network.SendMsg(11204, { uidList, isAgree: 0 }, () => { }, this);
        }
    }

    sendConfig() {
        this.Config = {
            minTitleId: this.MinimumRestrictionToggle.isChecked ? this.titleID : 1,
            canRangJoin: this.CanRandJoinToggle.isChecked ? 1 : 0,
            isPowerRank: this.PowerSortToggle.isChecked ? 1 : 0
        }
        GM.Network.SendMsg(11203, this.Config, () => {
            this.updateUI();
        }, this);

    }
}


